const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');
const GameState = require('./gameState');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const gameState = new GameState();

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const MAP_PATH = path.join(__dirname, '..', 'public', 'assets', 'map.json');

// Middleware
app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

// Admin page
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'admin.html'));
});

// Map API
app.get('/api/map', (req, res) => {
  const pw = req.headers['x-admin-password'];
  if (pw !== ADMIN_PASSWORD) {
    return res.status(401).send('Unauthorized');
  }
  try {
    const data = fs.readFileSync(MAP_PATH, 'utf8');
    res.json(JSON.parse(data));
  } catch (e) {
    res.status(500).send('Failed to read map');
  }
});

app.post('/api/map', (req, res) => {
  const pw = req.headers['x-admin-password'];
  if (pw !== ADMIN_PASSWORD) {
    return res.status(401).send('Unauthorized');
  }
  try {
    fs.writeFileSync(MAP_PATH, JSON.stringify(req.body, null, 2));
    res.send('OK');
  } catch (e) {
    res.status(500).send('Failed to save map');
  }
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`[Connect] ${socket.id}`);

  // Player joins with nickname and appearance
  socket.on('player:join', ({ nickname, appearance }) => {
    const player = gameState.addPlayer(socket.id, nickname, appearance);

    // Send init data to the joining player
    socket.emit('player:init', {
      id: socket.id,
      player: player,
      players: gameState.getAllPlayers()
    });

    // Notify others
    socket.broadcast.emit('player:joined', player);
    socket.broadcast.emit('chat:system', {
      message: `${nickname} joined the space`
    });

    // Update online count for everyone
    io.emit('player:count', gameState.getPlayerCount());

    console.log(`[Join] ${nickname} (${socket.id}) - Total: ${gameState.getPlayerCount()}`);
  });

  // Player moves
  socket.on('player:move', ({ x, y, direction }) => {
    gameState.updatePosition(socket.id, x, y, direction);
    socket.broadcast.emit('player:moved', {
      id: socket.id,
      x, y, direction
    });
  });

  // Chat message
  socket.on('chat:send', ({ message }) => {
    const player = gameState.getPlayer(socket.id);
    if (!player) return;

    const chatData = {
      senderId: socket.id,
      senderNickname: player.nickname,
      message: message,
      timestamp: Date.now()
    };

    // Send to nearby players (proximity chat)
    const nearbyPlayers = gameState.getNearbyPlayers(socket.id, 96);

    // Always send back to sender
    socket.emit('chat:receive', chatData);

    // Send to nearby players
    for (const nearby of nearbyPlayers) {
      io.to(nearby.id).emit('chat:receive', chatData);
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    const player = gameState.removePlayer(socket.id);
    if (player) {
      io.emit('player:left', { id: socket.id, nickname: player.nickname });
      io.emit('chat:system', {
        message: `${player.nickname} left the space`
      });
      io.emit('player:count', gameState.getPlayerCount());
      console.log(`[Leave] ${player.nickname} - Total: ${gameState.getPlayerCount()}`);
    }
  });
});

server.listen(PORT, () => {
  console.log(`2D Metaverse server running on http://localhost:${PORT}`);
  console.log(`Admin Map Maker: http://localhost:${PORT}/admin (password: ${ADMIN_PASSWORD})`);
});

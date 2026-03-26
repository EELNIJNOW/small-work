class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.tileMap = new TileMap();
    this.playerManager = new PlayerManager();
    this.network = new Network();
    this.chat = new Chat();

    this.cameraX = 0;
    this.cameraY = 0;
    this.keys = {};
    this.moveSpeed = 3;
    this.lastMoveSync = 0;
    this.moveSyncInterval = 50; // ms between position syncs
    this.running = false;
  }

  async init(nickname, appearance) {
    this.appearance = appearance;
    // Resize canvas
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    // Load map
    await this.tileMap.load('/assets/map.json');

    // Setup input
    this.setupInput();

    // Connect network
    this.network.connect();
    this.chat.init(this.network, this.playerManager);

    // Setup network events
    this.setupNetworkEvents(nickname);
  }

  resizeCanvas() {
    const container = this.canvas.parentElement;
    const chatPanel = document.getElementById('chat-panel');
    this.canvas.width = container.clientWidth - chatPanel.clientWidth;
    this.canvas.height = container.clientHeight;
  }

  setupInput() {
    window.addEventListener('keydown', (e) => {
      // Don't capture keys when typing in chat
      if (this.chat.isFocused()) {
        if (e.key === 'Escape') {
          this.chat.blur();
        }
        return;
      }

      this.keys[e.key] = true;

      // Enter to focus chat
      if (e.key === 'Enter') {
        this.chat.focus();
        e.preventDefault();
      }

      // Prevent page scroll with arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key] = false;
    });
  }

  setupNetworkEvents(nickname) {
    this.network.onInit((data) => {
      // Set local player
      this.playerManager.setLocalPlayer(data.player);

      // Add existing players
      for (const p of data.players) {
        if (p.id !== data.id) {
          this.playerManager.addRemotePlayer(p);
        }
      }

      // Start game loop
      this.running = true;
      this.gameLoop();
    });

    this.network.onPlayerJoined((data) => {
      this.playerManager.addRemotePlayer(data);
    });

    this.network.onPlayerMoved((data) => {
      this.playerManager.updateRemotePlayer(data.id, data);
    });

    this.network.onPlayerLeft((data) => {
      this.playerManager.removeRemotePlayer(data.id);
    });

    this.network.onPlayerCount((count) => {
      document.getElementById('online-count').textContent = `Online: ${count}`;
    });

    this.network.onChatReceive((data) => {
      this.chat.addMessage(data);
    });

    this.network.onSystemMessage((data) => {
      this.chat.addSystemMessage(data.message);
    });

    // Join the game
    this.network.joinGame(nickname, this.appearance);
  }

  gameLoop() {
    if (!this.running) return;

    this.processInput();
    this.updateCamera();
    this.render();

    requestAnimationFrame(() => this.gameLoop());
  }

  processInput() {
    if (this.chat.isFocused()) return;

    const player = this.playerManager.localPlayer;
    if (!player) return;

    let dx = 0;
    let dy = 0;
    let newDirection = player.direction;

    if (this.keys['ArrowUp']) {
      dy = -this.moveSpeed;
      newDirection = 'up';
    }
    if (this.keys['ArrowDown']) {
      dy = this.moveSpeed;
      newDirection = 'down';
    }
    if (this.keys['ArrowLeft']) {
      dx = -this.moveSpeed;
      newDirection = 'left';
    }
    if (this.keys['ArrowRight']) {
      dx = this.moveSpeed;
      newDirection = 'right';
    }

    if (dx === 0 && dy === 0) return;

    // Try move with collision detection
    const newX = player.x + dx;
    const newY = player.y + dy;
    const halfSize = player.size / 2;

    // Check corners for collision
    const checkPoints = [
      { x: newX - halfSize + 2, y: newY - halfSize + 2 },
      { x: newX + halfSize - 2, y: newY - halfSize + 2 },
      { x: newX - halfSize + 2, y: newY + halfSize - 2 },
      { x: newX + halfSize - 2, y: newY + halfSize - 2 }
    ];

    let canMoveX = true;
    let canMoveY = true;

    // Check X movement
    for (const p of checkPoints) {
      const tile = this.tileMap.worldToTile(player.x + dx + (dx > 0 ? halfSize - 2 : -halfSize + 2), p.y - dy + (p.y - newY));
      if (!this.tileMap.isWalkable(tile.tileX, tile.tileY)) {
        canMoveX = false;
        break;
      }
    }

    // Check Y movement
    for (const p of checkPoints) {
      const tile = this.tileMap.worldToTile(p.x - dx + (p.x - newX), player.y + dy + (dy > 0 ? halfSize - 2 : -halfSize + 2));
      if (!this.tileMap.isWalkable(tile.tileX, tile.tileY)) {
        canMoveY = false;
        break;
      }
    }

    if (canMoveX) player.x += dx;
    if (canMoveY) player.y += dy;
    player.direction = newDirection;

    // Update position info
    const tile = this.tileMap.worldToTile(player.x, player.y);
    document.getElementById('position-info').textContent = `Position: (${tile.tileX}, ${tile.tileY})`;

    // Sync with server (throttled)
    const now = Date.now();
    if (now - this.lastMoveSync > this.moveSyncInterval) {
      this.network.sendMove(player.x, player.y, player.direction);
      this.lastMoveSync = now;
    }
  }

  updateCamera() {
    const player = this.playerManager.localPlayer;
    if (!player) return;

    const targetX = player.x - this.canvas.width / 2;
    const targetY = player.y - this.canvas.height / 2;

    // Smooth camera follow
    this.cameraX += (targetX - this.cameraX) * 0.1;
    this.cameraY += (targetY - this.cameraY) * 0.1;

    // Clamp to map bounds
    const maxX = this.tileMap.width * this.tileMap.tileSize - this.canvas.width;
    const maxY = this.tileMap.height * this.tileMap.tileSize - this.canvas.height;
    this.cameraX = Math.max(0, Math.min(this.cameraX, maxX));
    this.cameraY = Math.max(0, Math.min(this.cameraY, maxY));
  }

  render() {
    const ctx = this.ctx;

    // Clear
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw map
    this.tileMap.render(ctx, this.cameraX, this.cameraY, this.canvas.width, this.canvas.height);

    // Draw proximity indicator for local player
    this.renderProximityZone(ctx);

    // Draw players
    this.playerManager.renderAll(ctx, this.cameraX, this.cameraY);
  }

  renderProximityZone(ctx) {
    const player = this.playerManager.localPlayer;
    if (!player) return;

    const drawX = player.x - this.cameraX;
    const drawY = player.y - this.cameraY;
    const radius = 96; // proximity chat radius

    ctx.strokeStyle = 'rgba(233, 69, 96, 0.15)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(233, 69, 96, 0.03)';
    ctx.beginPath();
    ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

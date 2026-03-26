class Network {
  constructor() {
    this.socket = null;
    this.connected = false;
  }

  connect() {
    this.socket = io();

    this.socket.on('connect', () => {
      this.connected = true;
      console.log('Connected to server');
    });

    this.socket.on('disconnect', () => {
      this.connected = false;
      console.log('Disconnected from server');
    });
  }

  joinGame(nickname, appearance) {
    this.socket.emit('player:join', { nickname, appearance });
  }

  sendMove(x, y, direction) {
    if (this.connected) {
      this.socket.emit('player:move', { x, y, direction });
    }
  }

  sendChat(message) {
    if (this.connected && message.trim()) {
      this.socket.emit('chat:send', { message: message.trim() });
    }
  }

  onInit(callback) {
    this.socket.on('player:init', callback);
  }

  onPlayerJoined(callback) {
    this.socket.on('player:joined', callback);
  }

  onPlayerMoved(callback) {
    this.socket.on('player:moved', callback);
  }

  onPlayerLeft(callback) {
    this.socket.on('player:left', callback);
  }

  onPlayerCount(callback) {
    this.socket.on('player:count', callback);
  }

  onChatReceive(callback) {
    this.socket.on('chat:receive', callback);
  }

  onSystemMessage(callback) {
    this.socket.on('chat:system', callback);
  }
}

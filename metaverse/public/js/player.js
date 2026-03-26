class Player {
  constructor(id, nickname, x, y, appearance, direction = 'down') {
    this.id = id;
    this.nickname = nickname;
    this.x = x;
    this.y = y;
    this.appearance = appearance || getDefaultAppearance();
    this.direction = direction;
    this.size = 24;
    this.chatBubble = null;
  }

  render(ctx, cameraX, cameraY) {
    const drawX = this.x - cameraX;
    const drawY = this.y - cameraY;
    const halfSize = this.size / 2;

    // Render character using character.js
    renderCharacter(ctx, drawX, drawY, this.appearance, this.direction, 1);

    // Nickname
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 2;
    ctx.strokeText(this.nickname, drawX, drawY - 20);
    ctx.fillText(this.nickname, drawX, drawY - 20);

    // Chat bubble
    if (this.chatBubble && Date.now() - this.chatBubble.time < 3000) {
      this.renderChatBubble(ctx, drawX, drawY - 36);
    } else {
      this.chatBubble = null;
    }
  }

  renderChatBubble(ctx, x, y) {
    const text = this.chatBubble.message;
    ctx.font = '11px sans-serif';
    const metrics = ctx.measureText(text);
    const padding = 6;
    const width = Math.min(metrics.width + padding * 2, 160);
    const height = 20;

    const elapsed = Date.now() - this.chatBubble.time;
    const alpha = elapsed > 2000 ? 1 - (elapsed - 2000) / 1000 : 1;

    ctx.globalAlpha = alpha;

    // Bubble background
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.beginPath();
    ctx.roundRect(x - width / 2, y - height, width, height, 6);
    ctx.fill();

    // Bubble text
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(text.substring(0, 20) + (text.length > 20 ? '...' : ''), x, y - 6);

    ctx.globalAlpha = 1;
  }

  showChatBubble(message) {
    this.chatBubble = { message, time: Date.now() };
  }
}

class PlayerManager {
  constructor() {
    this.localPlayer = null;
    this.remotePlayers = new Map();
  }

  setLocalPlayer(data) {
    this.localPlayer = new Player(data.id, data.nickname, data.x, data.y, data.appearance, data.direction);
  }

  addRemotePlayer(data) {
    if (data.id === this.localPlayer?.id) return;
    const player = new Player(data.id, data.nickname, data.x, data.y, data.appearance, data.direction);
    this.remotePlayers.set(data.id, player);
  }

  removeRemotePlayer(id) {
    this.remotePlayers.delete(id);
  }

  updateRemotePlayer(id, data) {
    const player = this.remotePlayers.get(id);
    if (player) {
      player.x = data.x;
      player.y = data.y;
      player.direction = data.direction;
    }
  }

  getPlayer(id) {
    if (this.localPlayer?.id === id) return this.localPlayer;
    return this.remotePlayers.get(id);
  }

  renderAll(ctx, cameraX, cameraY) {
    for (const player of this.remotePlayers.values()) {
      player.render(ctx, cameraX, cameraY);
    }
    if (this.localPlayer) {
      this.localPlayer.render(ctx, cameraX, cameraY);
    }
  }
}

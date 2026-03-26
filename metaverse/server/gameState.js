class GameState {
  constructor() {
    this.players = new Map();
  }

  addPlayer(socketId, nickname, appearance) {
    const player = {
      id: socketId,
      nickname: nickname,
      x: 8 * 32 + 16, // spawn point from map.json (8, 4)
      y: 4 * 32 + 16,
      appearance: appearance || null,
      direction: 'down'
    };

    this.players.set(socketId, player);
    return player;
  }

  removePlayer(socketId) {
    const player = this.players.get(socketId);
    this.players.delete(socketId);
    return player;
  }

  updatePosition(socketId, x, y, direction) {
    const player = this.players.get(socketId);
    if (player) {
      player.x = x;
      player.y = y;
      player.direction = direction;
    }
    return player;
  }

  getPlayer(socketId) {
    return this.players.get(socketId);
  }

  getAllPlayers() {
    return Array.from(this.players.values());
  }

  getPlayerCount() {
    return this.players.size;
  }

  getNearbyPlayers(socketId, radius = 96) {
    const player = this.players.get(socketId);
    if (!player) return [];

    const nearby = [];
    for (const [id, other] of this.players) {
      if (id === socketId) continue;
      const dx = player.x - other.x;
      const dy = player.y - other.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance <= radius) {
        nearby.push(other);
      }
    }
    return nearby;
  }
}

module.exports = GameState;

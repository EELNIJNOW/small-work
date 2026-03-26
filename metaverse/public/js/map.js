class TileMap {
  constructor() {
    this.width = 0;
    this.height = 0;
    this.tileSize = 32;
    this.tiles = [];
    this.tileTypes = {};
    this.spawnPoint = { x: 0, y: 0 };
  }

  async load(url) {
    const response = await fetch(url);
    const data = await response.json();
    this.width = data.width;
    this.height = data.height;
    this.tileSize = data.tileSize;
    this.tiles = data.tiles;
    this.tileTypes = data.tileTypes;
    this.spawnPoint = data.spawnPoint;
  }

  isWalkable(tileX, tileY) {
    if (tileX < 0 || tileX >= this.width) return false;
    if (tileY < 0 || tileY >= this.height) return false;
    const tileId = this.tiles[tileY][tileX];
    const tileType = this.tileTypes[String(tileId)];
    return tileType ? tileType.walkable : false;
  }

  worldToTile(x, y) {
    return {
      tileX: Math.floor(x / this.tileSize),
      tileY: Math.floor(y / this.tileSize)
    };
  }

  tileToWorld(tileX, tileY) {
    return {
      x: tileX * this.tileSize + this.tileSize / 2,
      y: tileY * this.tileSize + this.tileSize / 2
    };
  }

  render(ctx, cameraX, cameraY, canvasWidth, canvasHeight) {
    const startTileX = Math.max(0, Math.floor(cameraX / this.tileSize));
    const startTileY = Math.max(0, Math.floor(cameraY / this.tileSize));
    const endTileX = Math.min(this.width, Math.ceil((cameraX + canvasWidth) / this.tileSize));
    const endTileY = Math.min(this.height, Math.ceil((cameraY + canvasHeight) / this.tileSize));

    for (let y = startTileY; y < endTileY; y++) {
      for (let x = startTileX; x < endTileX; x++) {
        const tileId = this.tiles[y][x];
        const tileType = this.tileTypes[String(tileId)];
        if (!tileType) continue;

        const drawX = x * this.tileSize - cameraX;
        const drawY = y * this.tileSize - cameraY;

        ctx.fillStyle = tileType.color;
        ctx.fillRect(drawX, drawY, this.tileSize, this.tileSize);

        // Grid lines
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(drawX, drawY, this.tileSize, this.tileSize);

        // Decorations
        if (tileType.name === 'water') {
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(drawX + 4, drawY + 12, 12, 2);
          ctx.fillRect(drawX + 16, drawY + 20, 10, 2);
        } else if (tileType.name === 'grass') {
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.fillRect(drawX + 8, drawY + 6, 2, 6);
          ctx.fillRect(drawX + 20, drawY + 18, 2, 6);
        }
      }
    }
  }
}

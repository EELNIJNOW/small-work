const TILE_DEFS = {
  0:  { name: 'Office Floor', walkable: true,  color: '#d4c5a9', category: 'floor' },
  1:  { name: 'Wall',         walkable: false, color: '#4a4a5a', category: 'wall' },
  2:  { name: 'Carpet',       walkable: true,  color: '#7a6480', category: 'floor' },
  3:  { name: 'Desk',         walkable: false, color: '#6b4423', category: 'furniture' },
  4:  { name: 'Wood Floor',   walkable: true,  color: '#b8956a', category: 'floor' },
  5:  { name: 'Hallway',      walkable: true,  color: '#9e9e9e', category: 'floor' },
  6:  { name: 'Kitchen Tile', walkable: true,  color: '#e8e0d0', category: 'floor' },
  7:  { name: 'Plant',        walkable: false, color: '#2d7a4f', category: 'nature' },
  8:  { name: 'Chair',        walkable: false, color: '#8b6508', category: 'furniture' },
  9:  { name: 'Sofa',         walkable: false, color: '#a0522d', category: 'furniture' },
  10: { name: 'Bookshelf',    walkable: false, color: '#5c3317', category: 'furniture' },
  11: { name: 'Table',        walkable: false, color: '#8b7355', category: 'furniture' },
  12: { name: 'Whiteboard',   walkable: false, color: '#e8e8e8', category: 'furniture' },
  13: { name: 'TV/Monitor',   walkable: false, color: '#2c2c2c', category: 'appliances' },
  14: { name: 'Fridge',       walkable: false, color: '#c0c0c0', category: 'appliances' },
  15: { name: 'Coffee Machine', walkable: false, color: '#4a3728', category: 'appliances' },
  16: { name: 'Tree',         walkable: false, color: '#1a5c2a', category: 'nature' },
  17: { name: 'Flower',       walkable: false, color: '#ff69b4', category: 'nature' },
  18: { name: 'Fountain',     walkable: false, color: '#4682b4', category: 'nature' },
  19: { name: 'Grass',        walkable: true,  color: '#4a7c59', category: 'nature' },
  20: { name: 'Portal',       walkable: true,  color: '#9b59b6', category: 'special' },
  21: { name: 'Rug',          walkable: true,  color: '#c19a6b', category: 'special' },
  22: { name: 'Printer',      walkable: false, color: '#808080', category: 'appliances' }
};

class MapMaker {
  constructor() {
    this.mapData = null;
    this.canvas = document.getElementById('map-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.selectedTile = 0;
    this.tool = 'paint';
    this.isDrawing = false;
    this.gridSize = 32;
    this.adminPassword = '';
    this.portalData = {};
    this.pendingPortalPos = null;
  }

  async init() {
    this.setupLogin();
  }

  setupLogin() {
    const loginBtn = document.getElementById('admin-login-btn');
    const pwInput = document.getElementById('admin-password');

    const doLogin = async () => {
      this.adminPassword = pwInput.value;
      try {
        const res = await fetch('/api/map', {
          headers: { 'x-admin-password': this.adminPassword }
        });
        if (res.ok) {
          this.mapData = await res.json();
          if (this.mapData.portals) this.portalData = this.mapData.portals;
          document.getElementById('admin-login').classList.add('hidden');
          document.getElementById('editor').classList.remove('hidden');
          this.setupEditor();
        } else {
          document.getElementById('login-error').textContent = 'Invalid password';
          document.getElementById('login-error').classList.remove('hidden');
        }
      } catch (e) {
        document.getElementById('login-error').textContent = 'Connection error';
        document.getElementById('login-error').classList.remove('hidden');
      }
    };

    loginBtn.addEventListener('click', doLogin);
    pwInput.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  }

  setupEditor() {
    this.buildPalette();
    this.setupTools();
    this.setupCanvas();
    this.setupControls();
    this.setupPortalDialog();
    this.updateSizeInputs();
    this.render();
  }

  buildPalette() {
    const categories = { floor: 'tiles-floor', wall: 'tiles-wall', furniture: 'tiles-furniture',
      appliances: 'tiles-appliances', nature: 'tiles-nature', special: 'tiles-special' };

    for (const [id, def] of Object.entries(TILE_DEFS)) {
      const container = document.getElementById(categories[def.category]);
      if (!container) continue;

      const el = document.createElement('div');
      el.className = 'tile-option' + (parseInt(id) === 0 ? ' active' : '');
      el.style.backgroundColor = def.color;
      el.textContent = def.name.split(' ')[0];
      el.title = `${def.name} (${def.walkable ? 'walkable' : 'solid'})`;
      el.dataset.tileId = id;

      el.addEventListener('click', () => {
        document.querySelectorAll('.tile-option').forEach(t => t.classList.remove('active'));
        el.classList.add('active');
        this.selectedTile = parseInt(id);
        document.getElementById('current-tile').textContent = `Tile: ${def.name}`;
      });

      container.appendChild(el);
    }
  }

  setupTools() {
    document.querySelectorAll('.tool-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.tool = btn.dataset.tool;
        this.canvas.style.cursor = this.tool === 'erase' ? 'not-allowed' : 'crosshair';
      });
    });
  }

  setupCanvas() {
    this.resizeCanvas();

    this.canvas.addEventListener('mousedown', (e) => {
      this.isDrawing = true;
      this.handleCanvasClick(e);
    });

    this.canvas.addEventListener('mousemove', (e) => {
      const pos = this.getGridPos(e);
      document.getElementById('cursor-pos').textContent = `Position: (${pos.x}, ${pos.y})`;
      if (this.isDrawing && this.tool !== 'portal') {
        this.handleCanvasClick(e);
      }
    });

    this.canvas.addEventListener('mouseup', () => { this.isDrawing = false; });
    this.canvas.addEventListener('mouseleave', () => { this.isDrawing = false; });
  }

  setupControls() {
    document.getElementById('resize-btn').addEventListener('click', () => {
      const w = parseInt(document.getElementById('map-width').value);
      const h = parseInt(document.getElementById('map-height').value);
      if (w >= 10 && w <= 100 && h >= 10 && h <= 100) {
        this.resizeMap(w, h);
      }
    });

    document.getElementById('save-btn').addEventListener('click', () => this.saveMap());

    document.getElementById('spawn-x').addEventListener('change', (e) => {
      this.mapData.spawnPoint.x = parseInt(e.target.value) || 0;
    });
    document.getElementById('spawn-y').addEventListener('change', (e) => {
      this.mapData.spawnPoint.y = parseInt(e.target.value) || 0;
    });
  }

  setupPortalDialog() {
    document.getElementById('portal-save').addEventListener('click', () => {
      if (this.pendingPortalPos) {
        const key = `${this.pendingPortalPos.x},${this.pendingPortalPos.y}`;
        this.portalData[key] = {
          targetMap: document.getElementById('portal-target-map').value || 'default',
          targetX: parseInt(document.getElementById('portal-target-x').value) || 0,
          targetY: parseInt(document.getElementById('portal-target-y').value) || 0
        };
        this.mapData.tiles[this.pendingPortalPos.y][this.pendingPortalPos.x] = 20;
        this.render();
      }
      document.getElementById('portal-dialog').classList.add('hidden');
      this.pendingPortalPos = null;
    });

    document.getElementById('portal-cancel').addEventListener('click', () => {
      document.getElementById('portal-dialog').classList.add('hidden');
      this.pendingPortalPos = null;
    });
  }

  getGridPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: Math.floor((e.clientX - rect.left) / this.gridSize),
      y: Math.floor((e.clientY - rect.top) / this.gridSize)
    };
  }

  handleCanvasClick(e) {
    const pos = this.getGridPos(e);
    if (pos.x < 0 || pos.x >= this.mapData.width || pos.y < 0 || pos.y >= this.mapData.height) return;

    if (this.tool === 'portal') {
      this.pendingPortalPos = pos;
      document.getElementById('portal-dialog').classList.remove('hidden');
      return;
    }

    const tileId = this.tool === 'erase' ? 0 : this.selectedTile;
    this.mapData.tiles[pos.y][pos.x] = tileId;

    if (this.tool === 'erase') {
      delete this.portalData[`${pos.x},${pos.y}`];
    }

    this.render();
  }

  resizeCanvas() {
    this.canvas.width = this.mapData.width * this.gridSize;
    this.canvas.height = this.mapData.height * this.gridSize;
    document.getElementById('map-size').textContent =
      `Size: ${this.mapData.width} x ${this.mapData.height}`;
  }

  resizeMap(newW, newH) {
    const oldTiles = this.mapData.tiles;
    const newTiles = [];
    for (let y = 0; y < newH; y++) {
      const row = [];
      for (let x = 0; x < newW; x++) {
        if (y < oldTiles.length && x < oldTiles[0].length) {
          row.push(oldTiles[y][x]);
        } else {
          row.push(y === 0 || y === newH - 1 || x === 0 || x === newW - 1 ? 1 : 0);
        }
      }
      newTiles.push(row);
    }
    this.mapData.width = newW;
    this.mapData.height = newH;
    this.mapData.tiles = newTiles;
    this.resizeCanvas();
    this.updateSizeInputs();
    this.render();
  }

  updateSizeInputs() {
    document.getElementById('map-width').value = this.mapData.width;
    document.getElementById('map-height').value = this.mapData.height;
    document.getElementById('spawn-x').value = this.mapData.spawnPoint.x;
    document.getElementById('spawn-y').value = this.mapData.spawnPoint.y;
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let y = 0; y < this.mapData.height; y++) {
      for (let x = 0; x < this.mapData.width; x++) {
        const tileId = this.mapData.tiles[y][x];
        const def = TILE_DEFS[tileId] || TILE_DEFS[0];
        const dx = x * this.gridSize;
        const dy = y * this.gridSize;

        ctx.fillStyle = def.color;
        ctx.fillRect(dx, dy, this.gridSize, this.gridSize);

        // Grid
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(dx, dy, this.gridSize, this.gridSize);

        // Non-walkable indicator
        if (!def.walkable && tileId !== 1) {
          ctx.fillStyle = 'rgba(255,255,255,0.15)';
          ctx.font = '8px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(def.name.substring(0, 4), dx + 16, dy + 20);
        }

        // Portal indicator
        if (tileId === 20) {
          ctx.fillStyle = 'rgba(155,89,182,0.4)';
          ctx.beginPath();
          ctx.arc(dx + 16, dy + 16, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('P', dx + 16, dy + 20);
        }
      }
    }

    // Spawn point indicator
    const sx = this.mapData.spawnPoint.x * this.gridSize + 16;
    const sy = this.mapData.spawnPoint.y * this.gridSize + 16;
    ctx.strokeStyle = '#2ecc71';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#2ecc71';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPAWN', sx, sy + 3);
  }

  async saveMap() {
    const saveData = {
      ...this.mapData,
      portals: this.portalData,
      tileTypes: {}
    };

    // Build tileTypes from used tiles
    const usedTiles = new Set();
    for (const row of this.mapData.tiles) {
      for (const t of row) usedTiles.add(t);
    }
    for (const id of usedTiles) {
      const def = TILE_DEFS[id];
      if (def) {
        saveData.tileTypes[String(id)] = {
          name: def.name.toLowerCase().replace(/ /g, '-'),
          walkable: def.walkable,
          color: def.color
        };
      }
    }

    try {
      const res = await fetch('/api/map', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': this.adminPassword
        },
        body: JSON.stringify(saveData)
      });

      if (res.ok) {
        alert('Map saved successfully!');
      } else {
        alert('Failed to save map: ' + (await res.text()));
      }
    } catch (e) {
      alert('Error saving map: ' + e.message);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const maker = new MapMaker();
  maker.init();
});

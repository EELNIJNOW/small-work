const SKIN_TONES = ['#fde0c4', '#d4a574', '#a0724a', '#6b4226'];
const HAIR_COLORS = ['#2c1b0e', '#6b3a2a', '#d4a843', '#c0392b', '#2980b9'];
const TOP_COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c'];

const HAIR_STYLES = {
  male: ['short', 'messy', 'slick', 'buzz', 'spiky'],
  female: ['long', 'bob', 'ponytail', 'curly', 'pixie']
};

const TOP_STYLES = {
  male: ['tshirt', 'polo', 'hoodie', 'suit', 'tank'],
  female: ['tshirt', 'blouse', 'hoodie', 'dress', 'tank']
};

function getDefaultAppearance() {
  return {
    gender: 'male',
    skinTone: 0,
    hairStyle: 0,
    hairColor: 0,
    topStyle: 0,
    topColor: 0
  };
}

function renderCharacter(ctx, x, y, appearance, direction, scale) {
  const s = scale || 1;
  const skin = SKIN_TONES[appearance.skinTone] || SKIN_TONES[0];
  const hairColor = HAIR_COLORS[appearance.hairColor] || HAIR_COLORS[0];
  const topColor = TOP_COLORS[appearance.topColor] || TOP_COLORS[0];
  const gender = appearance.gender || 'male';
  const hairStyleName = HAIR_STYLES[gender][appearance.hairStyle] || HAIR_STYLES[gender][0];
  const topStyleName = TOP_STYLES[gender][appearance.topStyle] || TOP_STYLES[gender][0];

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(x, y + 13 * s, 7 * s, 3 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shoes
  ctx.fillStyle = '#333';
  ctx.fillRect(x - 4 * s, y + 9 * s, 3 * s, 3 * s);
  ctx.fillRect(x + 1 * s, y + 9 * s, 3 * s, 3 * s);

  // Legs
  ctx.fillStyle = '#4a5568';
  ctx.fillRect(x - 3 * s, y + 3 * s, 2.5 * s, 7 * s);
  ctx.fillRect(x + 0.5 * s, y + 3 * s, 2.5 * s, 7 * s);

  // Body / Top
  drawTop(ctx, x, y, s, gender, topStyleName, topColor);

  // Arms
  ctx.fillStyle = skin;
  if (topStyleName === 'tank') {
    ctx.fillRect(x - 7 * s, y - 5 * s, 2 * s, 7 * s);
    ctx.fillRect(x + 5 * s, y - 5 * s, 2 * s, 7 * s);
  }

  // Head
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(x, y - 9 * s, 6 * s, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  ctx.beginPath();
  ctx.arc(x - 6 * s, y - 9 * s, 1.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 6 * s, y - 9 * s, 1.5 * s, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  drawHair(ctx, x, y, s, gender, hairStyleName, hairColor);

  // Eyes
  drawEyes(ctx, x, y, s, direction);

  // Mouth
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(x, y - 5 * s, 1 * s, 0, Math.PI);
  ctx.fill();
}

function drawTop(ctx, x, y, s, gender, style, color) {
  ctx.fillStyle = color;
  const bw = gender === 'female' ? 5 : 6;

  switch (style) {
    case 'tshirt':
      ctx.fillRect(x - bw * s, y - 6 * s, bw * 2 * s, 10 * s);
      ctx.fillRect(x - (bw + 2) * s, y - 5 * s, 2 * s, 5 * s);
      ctx.fillRect(x + bw * s, y - 5 * s, 2 * s, 5 * s);
      break;
    case 'polo':
      ctx.fillRect(x - bw * s, y - 6 * s, bw * 2 * s, 10 * s);
      ctx.fillRect(x - (bw + 2) * s, y - 5 * s, 2 * s, 5 * s);
      ctx.fillRect(x + bw * s, y - 5 * s, 2 * s, 5 * s);
      // Collar
      ctx.fillStyle = '#fff';
      ctx.fillRect(x - 2 * s, y - 6 * s, 4 * s, 2 * s);
      break;
    case 'blouse':
      ctx.fillRect(x - bw * s, y - 6 * s, bw * 2 * s, 10 * s);
      ctx.fillRect(x - (bw + 2) * s, y - 5 * s, 2 * s, 4 * s);
      ctx.fillRect(x + bw * s, y - 5 * s, 2 * s, 4 * s);
      ctx.fillStyle = '#fff';
      ctx.fillRect(x - 1 * s, y - 6 * s, 2 * s, 6 * s);
      break;
    case 'hoodie':
      ctx.fillRect(x - bw * s, y - 6 * s, bw * 2 * s, 10 * s);
      ctx.fillRect(x - (bw + 2) * s, y - 5 * s, 3 * s, 8 * s);
      ctx.fillRect(x + (bw - 1) * s, y - 5 * s, 3 * s, 8 * s);
      // Hood outline
      const darkerColor = darkenColor(color, 30);
      ctx.fillStyle = darkerColor;
      ctx.fillRect(x - 3 * s, y - 6 * s, 6 * s, 2 * s);
      // Pocket
      ctx.fillRect(x - 3 * s, y + 1 * s, 6 * s, 2 * s);
      break;
    case 'suit':
      ctx.fillRect(x - bw * s, y - 6 * s, bw * 2 * s, 10 * s);
      ctx.fillRect(x - (bw + 2) * s, y - 5 * s, 3 * s, 8 * s);
      ctx.fillRect(x + (bw - 1) * s, y - 5 * s, 3 * s, 8 * s);
      // Lapel
      ctx.fillStyle = '#fff';
      ctx.fillRect(x - 1 * s, y - 6 * s, 2 * s, 8 * s);
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(x - 0.5 * s, y - 4 * s, 1 * s, 2 * s);
      break;
    case 'dress':
      ctx.fillRect(x - bw * s, y - 6 * s, bw * 2 * s, 12 * s);
      ctx.fillRect(x - (bw + 1) * s, y - 4 * s, 2 * s, 4 * s);
      ctx.fillRect(x + (bw - 1) * s, y - 4 * s, 2 * s, 4 * s);
      // Flare at bottom
      ctx.fillRect(x - (bw + 1) * s, y + 3 * s, (bw + 1) * 2 * s, 3 * s);
      break;
    case 'tank':
      ctx.fillRect(x - (bw - 1) * s, y - 6 * s, (bw - 1) * 2 * s, 10 * s);
      break;
    default:
      ctx.fillRect(x - bw * s, y - 6 * s, bw * 2 * s, 10 * s);
  }
}

function drawHair(ctx, x, y, s, gender, style, color) {
  ctx.fillStyle = color;

  switch (style) {
    case 'short':
      ctx.beginPath();
      ctx.arc(x, y - 10 * s, 6.5 * s, Math.PI, 2 * Math.PI);
      ctx.fill();
      ctx.fillRect(x - 6.5 * s, y - 12 * s, 13 * s, 3 * s);
      break;
    case 'messy':
      ctx.beginPath();
      ctx.arc(x, y - 10 * s, 7 * s, Math.PI, 2 * Math.PI);
      ctx.fill();
      ctx.fillRect(x - 4 * s, y - 17 * s, 3 * s, 3 * s);
      ctx.fillRect(x + 1 * s, y - 16 * s, 3 * s, 2 * s);
      ctx.fillRect(x - 7 * s, y - 13 * s, 2 * s, 3 * s);
      break;
    case 'slick':
      ctx.beginPath();
      ctx.arc(x, y - 10 * s, 6.5 * s, Math.PI, 2 * Math.PI);
      ctx.fill();
      ctx.fillRect(x - 6.5 * s, y - 13 * s, 13 * s, 4 * s);
      break;
    case 'buzz':
      ctx.beginPath();
      ctx.arc(x, y - 9.5 * s, 6.2 * s, Math.PI, 1.9 * Math.PI);
      ctx.fill();
      break;
    case 'spiky':
      ctx.beginPath();
      ctx.arc(x, y - 10 * s, 6.5 * s, Math.PI, 2 * Math.PI);
      ctx.fill();
      for (let i = -3; i <= 3; i++) {
        ctx.fillRect(x + i * 2 * s, y - 16 * s - Math.abs(i) * s, 1.5 * s, 4 * s);
      }
      break;
    case 'long':
      ctx.beginPath();
      ctx.arc(x, y - 10 * s, 7 * s, Math.PI * 0.8, Math.PI * 2.2);
      ctx.fill();
      ctx.fillRect(x - 7 * s, y - 12 * s, 3 * s, 16 * s);
      ctx.fillRect(x + 4 * s, y - 12 * s, 3 * s, 16 * s);
      break;
    case 'bob':
      ctx.beginPath();
      ctx.arc(x, y - 10 * s, 7 * s, Math.PI * 0.7, Math.PI * 2.3);
      ctx.fill();
      ctx.fillRect(x - 7 * s, y - 12 * s, 3 * s, 8 * s);
      ctx.fillRect(x + 4 * s, y - 12 * s, 3 * s, 8 * s);
      break;
    case 'ponytail':
      ctx.beginPath();
      ctx.arc(x, y - 10 * s, 6.5 * s, Math.PI, 2 * Math.PI);
      ctx.fill();
      ctx.fillRect(x + 4 * s, y - 14 * s, 3 * s, 2 * s);
      ctx.beginPath();
      ctx.arc(x + 7 * s, y - 8 * s, 2.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x + 5 * s, y - 12 * s, 2 * s, 8 * s);
      break;
    case 'curly':
      ctx.beginPath();
      ctx.arc(x, y - 10 * s, 7.5 * s, Math.PI * 0.6, Math.PI * 2.4);
      ctx.fill();
      for (let i = 0; i < 5; i++) {
        const angle = Math.PI + (i / 4) * Math.PI;
        const cx = x + Math.cos(angle) * 7.5 * s;
        const cy = y - 10 * s + Math.sin(angle) * 7.5 * s;
        ctx.beginPath();
        ctx.arc(cx, cy, 2 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'pixie':
      ctx.beginPath();
      ctx.arc(x, y - 10 * s, 6.5 * s, Math.PI, 2 * Math.PI);
      ctx.fill();
      ctx.fillRect(x - 7 * s, y - 12 * s, 5 * s, 3 * s);
      break;
  }
}

function drawEyes(ctx, x, y, s, direction) {
  const eyeY = y - 9 * s;
  let lx, ly, rx, ry;

  switch (direction) {
    case 'up':
      lx = x - 3 * s; rx = x + 3 * s;
      ly = ry = eyeY - 1 * s;
      break;
    case 'left':
      lx = x - 4 * s; rx = x + 1 * s;
      ly = ry = eyeY;
      break;
    case 'right':
      lx = x - 1 * s; rx = x + 4 * s;
      ly = ry = eyeY;
      break;
    default: // down
      lx = x - 3 * s; rx = x + 3 * s;
      ly = ry = eyeY + 1 * s;
  }

  // Eye whites
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(lx, ly, 2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(rx, ry, 2 * s, 0, Math.PI * 2);
  ctx.fill();

  // Pupils
  ctx.fillStyle = '#2c3e50';
  ctx.beginPath();
  ctx.arc(lx, ly, 1 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(rx, ry, 1 * s, 0, Math.PI * 2);
  ctx.fill();
}

function darkenColor(hex, amount) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, (num >> 16) - amount);
  const g = Math.max(0, ((num >> 8) & 0x00FF) - amount);
  const b = Math.max(0, (num & 0x0000FF) - amount);
  return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, '0')}`;
}

class CharacterCustomizer {
  constructor() {
    this.appearance = getDefaultAppearance();
    this.previewCanvas = null;
    this.previewCtx = null;
  }

  init() {
    this.previewCanvas = document.getElementById('char-preview');
    this.previewCtx = this.previewCanvas.getContext('2d');
    this.setupControls();
    this.renderPreview();
  }

  setupControls() {
    // Gender
    document.querySelectorAll('.gender-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.gender-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.appearance.gender = btn.dataset.gender;
        this.appearance.hairStyle = 0;
        this.appearance.topStyle = 0;
        this.updateLabels();
        this.renderPreview();
      });
    });

    // Skin tone swatches
    document.querySelectorAll('.skin-swatch').forEach((sw, i) => {
      sw.style.backgroundColor = SKIN_TONES[i];
      sw.addEventListener('click', () => {
        document.querySelectorAll('.skin-swatch').forEach(s => s.classList.remove('active'));
        sw.classList.add('active');
        this.appearance.skinTone = i;
        this.renderPreview();
      });
    });

    // Hair color swatches
    document.querySelectorAll('.hair-color-swatch').forEach((sw, i) => {
      sw.style.backgroundColor = HAIR_COLORS[i];
      sw.addEventListener('click', () => {
        document.querySelectorAll('.hair-color-swatch').forEach(s => s.classList.remove('active'));
        sw.classList.add('active');
        this.appearance.hairColor = i;
        this.renderPreview();
      });
    });

    // Top color swatches
    document.querySelectorAll('.top-color-swatch').forEach((sw, i) => {
      sw.style.backgroundColor = TOP_COLORS[i];
      sw.addEventListener('click', () => {
        document.querySelectorAll('.top-color-swatch').forEach(s => s.classList.remove('active'));
        sw.classList.add('active');
        this.appearance.topColor = i;
        this.renderPreview();
      });
    });

    // Hair style arrows
    document.getElementById('hair-prev').addEventListener('click', () => {
      const max = HAIR_STYLES[this.appearance.gender].length;
      this.appearance.hairStyle = (this.appearance.hairStyle - 1 + max) % max;
      this.updateLabels();
      this.renderPreview();
    });
    document.getElementById('hair-next').addEventListener('click', () => {
      const max = HAIR_STYLES[this.appearance.gender].length;
      this.appearance.hairStyle = (this.appearance.hairStyle + 1) % max;
      this.updateLabels();
      this.renderPreview();
    });

    // Top style arrows
    document.getElementById('top-prev').addEventListener('click', () => {
      const max = TOP_STYLES[this.appearance.gender].length;
      this.appearance.topStyle = (this.appearance.topStyle - 1 + max) % max;
      this.updateLabels();
      this.renderPreview();
    });
    document.getElementById('top-next').addEventListener('click', () => {
      const max = TOP_STYLES[this.appearance.gender].length;
      this.appearance.topStyle = (this.appearance.topStyle + 1) % max;
      this.updateLabels();
      this.renderPreview();
    });

    // Set initial active states
    document.querySelector('.gender-btn[data-gender="male"]').classList.add('active');
    document.querySelector('.skin-swatch:first-child').classList.add('active');
    document.querySelector('.hair-color-swatch:first-child').classList.add('active');
    document.querySelector('.top-color-swatch:first-child').classList.add('active');
    this.updateLabels();
  }

  updateLabels() {
    const g = this.appearance.gender;
    document.getElementById('hair-style-label').textContent =
      HAIR_STYLES[g][this.appearance.hairStyle];
    document.getElementById('top-style-label').textContent =
      TOP_STYLES[g][this.appearance.topStyle];
  }

  renderPreview() {
    const ctx = this.previewCtx;
    const w = this.previewCanvas.width;
    const h = this.previewCanvas.height;

    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, w, h);

    // Render character at 4x scale, centered
    renderCharacter(ctx, w / 2, h / 2 + 20, this.appearance, 'down', 4);
  }

  getAppearance() {
    return { ...this.appearance };
  }
}

/**
 * Generate SVG placeholder logos for universities missing logos
 * and set external logo URLs for known ones
 */
const fs = require('fs');
const path = require('path');
const { sequelize } = require('../src/config/database');
const { University } = require('../src/models');

const SAVE_DIR = path.join(__dirname, '..', 'uploads', 'university-logos');

// Beautiful color palettes for generated logos
const COLORS = [
  ['#1e3a5f', '#4a90d9'], ['#2d1b69', '#8b5cf6'], ['#0d4f4f', '#14b8a6'],
  ['#7c2d12', '#ea580c'], ['#1e40af', '#3b82f6'], ['#166534', '#22c55e'],
  ['#581c87', '#a855f7'], ['#991b1b', '#dc2626'], ['#0e7490', '#06b6d4'],
  ['#854d0e', '#eab308'], ['#1e3a5f', '#60a5fa'], ['#312e81', '#818cf8'],
  ['#064e3b', '#34d399'], ['#78350f', '#f59e0b'], ['#701a75', '#d946ef'],
];

function getInitials(name) {
  // Get meaningful initials
  const skip = ['of', 'and', 'the', 'for', 'in', 'to', 'a'];
  const words = name.split(/\s+/).filter(w => !skip.includes(w.toLowerCase()));
  if (words.length === 1) return words[0].substring(0, 3).toUpperCase();
  if (words.length === 2) return (words[0][0] + words[1][0]).toUpperCase();
  return words.slice(0, 3).map(w => w[0]).join('').toUpperCase();
}

function generateSVG(name, idx) {
  const initials = getInitials(name);
  const [dark, light] = COLORS[idx % COLORS.length];
  const fontSize = initials.length > 2 ? 28 : 36;
  
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${dark}"/>
      <stop offset="100%" stop-color="${light}"/>
    </linearGradient>
  </defs>
  <rect width="400" height="300" fill="white"/>
  <circle cx="200" cy="120" r="70" fill="url(#bg)" opacity="0.12"/>
  <circle cx="200" cy="120" r="55" fill="url(#bg)" opacity="0.9"/>
  <text x="200" y="120" text-anchor="middle" dominant-baseline="central" fill="white" font-family="Arial, Helvetica, sans-serif" font-size="${fontSize}" font-weight="800" letter-spacing="2">${initials}</text>
  <text x="200" y="210" text-anchor="middle" fill="${dark}" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="700">${escapeXml(name.length > 40 ? name.substring(0, 37) + '...' : name)}</text>
  <line x1="170" y1="232" x2="230" y2="232" stroke="${light}" stroke-width="2" opacity="0.5"/>
  <text x="200" y="255" text-anchor="middle" fill="${light}" font-family="Arial, Helvetica, sans-serif" font-size="10" font-weight="500" opacity="0.7">UNIVERSITY</text>
</svg>`;
}

function escapeXml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function main() {
  if (!fs.existsSync(SAVE_DIR)) fs.mkdirSync(SAVE_DIR, { recursive: true });
  await sequelize.authenticate();
  
  const unis = await University.findAll({ where: { logo: null }, order: [['name', 'ASC']] });
  console.log(`Generating logos for ${unis.length} universities...\n`);
  
  for (let i = 0; i < unis.length; i++) {
    const uni = unis[i];
    const svg = generateSVG(uni.name, i);
    const filename = `${uni.id}.svg`;
    const filepath = path.join(SAVE_DIR, filename);
    
    fs.writeFileSync(filepath, svg);
    await uni.update({ logo: `/uploads/university-logos/${filename}` });
    console.log(`✅ ${uni.name} → ${getInitials(uni.name)}`);
  }
  
  console.log(`\nDone! Generated ${unis.length} logos.`);
  
  // Count total with logos now
  const total = await University.count();
  const withLogo = await University.count({ where: { logo: { [require('sequelize').Op.ne]: null } } });
  console.log(`Total: ${total}, With logos: ${withLogo}`);
  
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });

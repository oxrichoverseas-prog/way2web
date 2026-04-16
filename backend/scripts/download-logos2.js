const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { sequelize } = require('../src/config/database');
const { University } = require('../src/models');

const LOGO_BASE = 'https://way2vidyalaya.com/logos/';
const SAVE_DIR = path.join(__dirname, '..', 'uploads', 'university-logos');

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const proto = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(dest);
    proto.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (r) => {
      if (r.statusCode === 301 || r.statusCode === 302) {
        file.close();
        fs.unlinkSync(dest);
        return downloadFile(r.headers.location, dest).then(resolve).catch(reject);
      }
      if (r.statusCode !== 200) { file.close(); fs.unlinkSync(dest); return reject(new Error(`${r.statusCode}`)); }
      r.pipe(file);
      file.on('finish', () => { file.close(); resolve(dest); });
    }).on('error', (e) => { file.close(); if (fs.existsSync(dest)) fs.unlinkSync(dest); reject(e); });
  });
}

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
}

function generateCandidates(name) {
  const slug = slugify(name);
  const words = name.toLowerCase().split(/\s+/);
  
  // Short variations
  const shortNames = [];
  // Try first two words
  if (words.length >= 2) shortNames.push(slugify(words.slice(0, 2).join(' ')));
  if (words.length >= 3) shortNames.push(slugify(words.slice(0, 3).join(' ')));
  
  // Common abbreviation patterns
  const abbrevs = [];
  if (name.includes('Institute of')) abbrevs.push(slugify(name.split('Institute of')[0].trim()));
  if (name.includes('University of')) abbrevs.push(slugify(name.split('University of')[0].trim()));
  if (name.includes('College of')) abbrevs.push(slugify(name.split('College of')[0].trim()));
  if (name.includes('Academy of')) abbrevs.push(slugify(name.split('Academy of')[0].trim()));
  
  const all = new Set();
  const exts = ['.png', '.jpg', '.webp', '.jpeg'];
  const suffixes = ['', '-university', '-institute', '-college', '-updated'];
  const prefixes = ['', 'logo-'];
  
  for (const base of [slug, ...shortNames, ...abbrevs]) {
    if (!base) continue;
    for (const ext of exts) {
      for (const suf of suffixes) {
        for (const pre of prefixes) {
          all.add(`${pre}${base}${suf}${ext}`);
        }
      }
      // URL encoded spaces
      all.add(`${base.replace(/-/g, '%20')}${ext}`);
      all.add(`${base.replace(/-/g, '%20')}%20logo%201${ext}`);
      all.add(`${base.replace(/-/g, '%20')}%20Logo%201${ext}`);
      all.add(`${base}%20logo%201${ext}`);
      all.add(`${base}%20Logo%201${ext}`);
      // Capitalized
      const cap = base.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('%20');
      all.add(`${cap}${ext}`);
      all.add(`${cap}%20Logo%201${ext}`);
      all.add(`${cap}%20logo%201${ext}`);
    }
  }
  
  // Also try exact name with spaces as %20
  const enc = encodeURIComponent(name);
  for (const ext of exts) {
    all.add(`${enc}${ext}`);
  }
  
  return [...all];
}

async function main() {
  if (!fs.existsSync(SAVE_DIR)) fs.mkdirSync(SAVE_DIR, { recursive: true });
  await sequelize.authenticate();
  
  const unis = await University.findAll({ where: { logo: null }, order: [['name', 'ASC']] });
  console.log(`${unis.length} universities missing logos\n`);
  
  let ok = 0, fail = 0;
  
  for (const uni of unis) {
    const candidates = generateCandidates(uni.name);
    let found = false;
    
    for (const c of candidates) {
      const url = `${LOGO_BASE}${c}`;
      const ext = path.extname(decodeURIComponent(c)).split('?')[0] || '.png';
      const dest = path.join(SAVE_DIR, `${uni.id}${ext}`);
      
      try {
        await downloadFile(url, dest);
        // Verify file is > 1KB (not an error page)
        const stats = fs.statSync(dest);
        if (stats.size < 1000) { fs.unlinkSync(dest); continue; }
        
        await uni.update({ logo: `/uploads/university-logos/${uni.id}${ext}` });
        console.log(`✅ ${uni.name} → ${c}`);
        ok++;
        found = true;
        break;
      } catch { /* try next */ }
    }
    
    if (!found) {
      console.log(`❌ ${uni.name}`);
      fail++;
    }
  }
  
  console.log(`\nDone: ✅ ${ok} downloaded, ❌ ${fail} still missing`);
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });

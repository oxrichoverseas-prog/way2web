const fs = require('fs');
const path = require('path');
const { sequelize } = require('../src/config/database');
const { University } = require('../src/models');

const SAVE_DIR = path.join(__dirname, '..', 'uploads', 'university-logos');
const COLORS = [
  ['#1e3a5f','#4a90d9'],['#2d1b69','#8b5cf6'],['#0d4f4f','#14b8a6'],
  ['#7c2d12','#ea580c'],['#1e40af','#3b82f6'],['#166534','#22c55e'],
  ['#581c87','#a855f7'],['#991b1b','#dc2626'],['#0e7490','#06b6d4'],
  ['#854d0e','#eab308'],['#1e3a5f','#60a5fa'],['#312e81','#818cf8'],
  ['#064e3b','#34d399'],['#78350f','#f59e0b'],['#701a75','#d946ef'],
];

function getInitials(name) {
  const skip = ['of','and','the','for','in','to','a'];
  const words = name.split(/\s+/).filter(w=>!skip.includes(w.toLowerCase()));
  if(words.length===1) return words[0].substring(0,3).toUpperCase();
  if(words.length===2) return (words[0][0]+words[1][0]).toUpperCase();
  return words.slice(0,3).map(w=>w[0]).join('').toUpperCase();
}

function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

function makeSVG(name,idx){
  const i=getInitials(name);const[d,l]=COLORS[idx%COLORS.length];const fs=i.length>2?28:36;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${d}"/><stop offset="100%" stop-color="${l}"/></linearGradient></defs><rect width="400" height="300" fill="white"/><circle cx="200" cy="120" r="70" fill="url(#bg)" opacity="0.12"/><circle cx="200" cy="120" r="55" fill="url(#bg)" opacity="0.9"/><text x="200" y="120" text-anchor="middle" dominant-baseline="central" fill="white" font-family="Arial,sans-serif" font-size="${fs}" font-weight="800" letter-spacing="2">${i}</text><text x="200" y="210" text-anchor="middle" fill="${d}" font-family="Arial,sans-serif" font-size="14" font-weight="700">${esc(name.length>40?name.substring(0,37)+'...':name)}</text><line x1="170" y1="232" x2="230" y2="232" stroke="${l}" stroke-width="2" opacity="0.5"/><text x="200" y="255" text-anchor="middle" fill="${l}" font-family="Arial,sans-serif" font-size="10" font-weight="500" opacity="0.7">UNIVERSITY</text></svg>`;
}

async function main(){
  if(!fs.existsSync(SAVE_DIR)) fs.mkdirSync(SAVE_DIR,{recursive:true});
  await sequelize.authenticate();
  const unis=await University.findAll({order:[['name','ASC']]});
  let fixed=0;
  for(let idx=0;idx<unis.length;idx++){
    const u=unis[idx];
    // Skip if logo exists and file is on disk
    if(u.logo && u.logo.startsWith('http')) continue;
    if(u.logo){
      const fp=path.join(__dirname,'..','uploads',u.logo.replace('/uploads/',''));
      if(fs.existsSync(fp) && fs.statSync(fp).size > 500) continue;
    }
    // Generate SVG
    const svg=makeSVG(u.name,idx);
    const fn=`${u.id}.svg`;
    fs.writeFileSync(path.join(SAVE_DIR,fn),svg);
    await u.update({logo:`/uploads/university-logos/${fn}`});
    console.log(`✅ ${u.name}`);
    fixed++;
  }
  console.log(`\nFixed ${fixed} universities.`);
  const total=await University.count();
  console.log(`All ${total} universities now have logos.`);
  process.exit(0);
}
main().catch(e=>{console.error(e);process.exit(1)});

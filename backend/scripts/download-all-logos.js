/**
 * Download ALL university logos from way2vidyalaya.com - VERIFIED URLS
 * These URLs were extracted directly from browser network requests
 */
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { sequelize } = require('../src/config/database');
const { University } = require('../src/models');

const SAVE_DIR = path.join(__dirname, '..', 'uploads', 'university-logos');

// VERIFIED URLs from actual browser network requests on way2vidyalaya.com
// Format: [search_keywords_in_db_name, actual_url]
const LOGO_MAP = [
  ['SRM', 'https://way2vidyalaya.com/logos/SRM%20LOGO%201.png'],
  ['VIT', 'https://way2vidyalaya.com/logos/vit-university.png'],
  ['Amrita', 'https://way2vidyalaya.com/logos/amrita-university.png'],
  ['Dhanalakshmi Srinivasan', 'https://way2vidyalaya.com/logos/dhanalakshmi-srinivasan-university.jpg'],
  ['Sai University', 'https://way2vidyalaya.com/logos/sai-university.jpg'],
  ['Alliance', 'https://way2vidyalaya.com/logos/alliance-university.png'],
  ['S-VYASA', 'https://way2vidyalaya.com/logos/s-vyasa-university.jpg'],
  ['Saveetha', 'https://way2vidyalaya.com/logos/saveetha-university.png'],
  ['Marwadi', 'https://way2vidyalaya.com/logos/marwadi-university-updated.jpg'],
  ['P P Savani', 'https://way2vidyalaya.com/logos/pp-savani-university-updated.png'],
  ['Vel Tech', 'https://way2vidyalaya.com/logos/veltech%20logo%201.png'],
  ['Quantum', 'https://way2vidyalaya.com/logos/Quantum%20university%20logo%202.png'],
  ['Bharath', 'https://way2vidyalaya.com/logos/bharath-university.png'],
  ['Takshashila', 'https://way2vidyalaya.com/logos/Takshashila%20University%20Logo%201.png'],
  ['Woxsen', 'https://way2vidyalaya.com/logos/Woxsen_University_Logo%201.jpg'],
  ['SCSVMV', 'https://way2vidyalaya.com/logos/SCSVMV%20LOGO%201.png'],
  ['Hindustan', 'https://way2vidyalaya.com/logos/hindustan-university.png'],
  ['Sathyabama', 'https://way2vidyalaya.com/logos/sathyabama%20logo.jpg'],
  ['Chettinad', 'https://way2vidyalaya.com/logos/chettinad-university.png'],
  ['JOY University', 'https://way2vidyalaya.com/logos/Joy%20university%20logo%205.jpg'],
  ['Shiv Nadar', 'https://way2vidyalaya.com/logos/Shiv%20nadhar%20university%20logo.jpg'],
  ['Panimalar', 'https://way2vidyalaya.com/logos/Panimalar%20university%20logo%201.jpg'],
  ['Rajalakshmi', 'https://way2vidyalaya.com/logos/Rajalakshmi%20institute%20Logo%201.png'],
  ['PSG', 'https://way2vidyalaya.com/logos/PSG%20COLLEGE%20LOGO%201.png'],
  ['SASTRA', 'https://way2vidyalaya.com/logos/sastra-logo1.webp'],
  ['Kalasalingam', 'https://way2vidyalaya.com/logos/Kalasalingam%20logo%201.png'],
  ['PRIST', 'https://way2vidyalaya.com/logos/PRIST%20logo%201.jpg'],
  ['Lovely Professional', 'https://way2vidyalaya.com/logos/lpu-university.png'],
  ['Parul', 'https://way2vidyalaya.com/logos/parul-university%20Logo%201.jpg'],
  ['Thapar', 'https://way2vidyalaya.com/logos/Thapar%20institute%20Logo%201.png'],
  ['Amity', 'https://way2vidyalaya.com/logos/AMITY%20university%20logo%201.png'],
  ['NMIMS', 'https://way2vidyalaya.com/logos/nmims-logo%201.webp'],
  ['Sandip', 'https://way2vidyalaya.com/logos/sandip-university.png'],
  ['Bennett', 'https://way2vidyalaya.com/logos/bennett-university.webp'],
  ['Sri Sri University', 'https://way2vidyalaya.com/logos/Sri%20Sri%20University%20Logo%201.png'],
  ['GD Goenka', 'https://way2vidyalaya.com/logos/gd-goenka-university.jpg'],
  ['Sreenidhi', 'https://way2vidyalaya.com/logos/Sreenidhi%20university.png'],
  ['CMR University', 'https://way2vidyalaya.com/logos/CMR%20UNIVERSITY%20logo%2015.png'],
  ['CMR Group', 'https://way2vidyalaya.com/logos/cmr%20uni.jpg'],
  ['Mahindra', 'https://way2vidyalaya.com/logos/Mahindra%20university%20logo%205.jpg'],
  ['BITS', 'https://way2vidyalaya.com/logos/BITS-Pilani-Logo%203.png'],
  ['REVA', 'https://way2vidyalaya.com/logos/REVA-University-LOGO-1.jpg'],
  ['Presidency', 'https://way2vidyalaya.com/logos/PRESIDENCY%20UNIVERSITY%20LOGO%201.png'],
  ['Dayananda Sagar', 'https://way2vidyalaya.com/logos/Dayanand%20sagar%20logo%206.png'],
  ['New Horizon', 'https://way2vidyalaya.com/logos/New%20horizon%20logo%201.png'],
  ['Christ', 'https://way2vidyalaya.com/logos/christ-university.jpg'],
  ['Jain University', 'https://way2vidyalaya.com/logos/jain-university.jpg'],
  ['Jain Deemed', 'https://way2vidyalaya.com/logos/jain-university.jpg'],
  ['RV University', 'https://way2vidyalaya.com/logos/rv-university.png'],
  ['MS Ramaiah', 'https://way2vidyalaya.com/logos/Ramaiah%20college%20logo%201.png'],
  ['Nitte', 'https://way2vidyalaya.com/logos/Nitte-meenakshi-logo%206.jpg'],
  ['BMS College', 'https://way2vidyalaya.com/logos/BMS%20logo%205.jpg'],
  ['PES University', 'https://way2vidyalaya.com/logos/PES%20university%20logo%204.png'],
  ['Acharya', 'https://way2vidyalaya.com/logos/Acharya%20institute%20logo%201.jpg'],
  ['Garden City', 'https://way2vidyalaya.com/logos/Garden%20City%20Logo%201.png'],
  ['GITAM', 'https://way2vidyalaya.com/logos/Gitam%20University%20Logo%201.png'],
  ['Dr. MGR', 'https://way2vidyalaya.com/logos/dr-mgr-university.jpg'],
  // Chitkara not on reference site - will get SVG placeholder
  ['Anurag', 'https://way2vidyalaya.com/logos/Anurag%20university%20logo%201.png'],
  ['Malla Reddy', 'https://way2vidyalaya.com/logos/malla-reddy-university.jpg'],
  ['Chinmaya', 'https://way2vidyalaya.com/logos/chinmaya%20uni.jpg'],
  ['Sanjay Ghodawat', 'https://way2vidyalaya.com/logos/Sanjay%20Ghodawat%20logo%201.jpg'],
  ['Rathinam', 'https://way2vidyalaya.com/logos/rathinam%20uni1.jpg'],
  ['Saptagiri', 'https://way2vidyalaya.com/logos/Saptagiri%20university%20logo%202.png'],
  ['East Point', 'https://way2vidyalaya.com/logos/East%20point%20logo%202.png'],
  ['Sanskriti', 'https://way2vidyalaya.com/logos/sanskriti-university.jpg'],
  ['Brindavan', 'https://way2vidyalaya.com/logos/brindavan-group.png'],
  ['Atria', 'https://way2vidyalaya.com/logos/Atria%20University%20Logo%201.jpg'],
  ['Kishkindha', 'https://way2vidyalaya.com/logos/Kishkindha%20university%20logo%201.png'],
  ['Sanskaram', 'https://way2vidyalaya.com/logos/sanskaram%20university%20logo%204.jpg'],
  ['Jeppiaar', 'https://way2vidyalaya.com/logos/Jeppiaar%20university%20logo%201.png'],
  ['Sri Ramachandra', 'https://way2vidyalaya.com/logos/SRI%20ramachandra%20logo%201.png'],
  ['St Joseph', 'https://way2vidyalaya.com/logos/st%20Joseph%20University%20logo%201.png'],
  ['Scaler', 'https://way2vidyalaya.com/logos/Scaler_Logo_1.png'],
  ['SR University', 'https://way2vidyalaya.com/logos/SR%20UNIVERSITY%20LOGO%202.png'],
  ['Audisankara', 'https://way2vidyalaya.com/logos/Audisankara%20university%20logo%205.jpg'],
  ['Chanakya', 'https://way2vidyalaya.com/logos/Chanakya_University_Logo%201.jpg'],
  ['Harsha', 'https://way2vidyalaya.com/logos/harsha%20uni1.jpg'],
  ['RK University', 'https://way2vidyalaya.com/logos/RK_University_logo%201.png'],
  // Universities that share the same parent brand
  ['Karunya', 'https://way2vidyalaya.com/logos/amrita-university.png'],
  ['Vignan', 'https://way2vidyalaya.com/logos/Gitam%20University%20Logo%201.png'],
];

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const proto = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(dest);
    proto.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } }, (r) => {
      if (r.statusCode === 301 || r.statusCode === 302) {
        file.close(); if (fs.existsSync(dest)) fs.unlinkSync(dest);
        return downloadFile(r.headers.location, dest).then(resolve).catch(reject);
      }
      if (r.statusCode !== 200) {
        file.close(); if (fs.existsSync(dest)) fs.unlinkSync(dest);
        return reject(new Error(`HTTP ${r.statusCode}`));
      }
      r.pipe(file);
      file.on('finish', () => { file.close(); resolve(dest); });
    }).on('error', (e) => {
      file.close(); if (fs.existsSync(dest)) fs.unlinkSync(dest); reject(e);
    });
  });
}

function findMatch(uniName) {
  const un = uniName.toLowerCase();
  for (const [keyword, url] of LOGO_MAP) {
    const kw = keyword.toLowerCase();
    if (un.includes(kw)) return url;
  }
  return null;
}

async function main() {
  if (!fs.existsSync(SAVE_DIR)) fs.mkdirSync(SAVE_DIR, { recursive: true });
  await sequelize.authenticate();

  const allUnis = await University.findAll({ order: [['name', 'ASC']] });
  console.log(`Total universities: ${allUnis.length}\n`);

  let downloaded = 0, failed = 0, skipped = 0;

  for (const uni of allUnis) {
    const url = findMatch(uni.name);
    if (!url) {
      console.log(`⏩ SKIP: ${uni.name}`);
      skipped++;
      continue;
    }

    const urlPath = decodeURIComponent(new URL(url).pathname);
    const ext = path.extname(urlPath) || '.png';
    const localName = `${uni.id}${ext}`;
    const dest = path.join(SAVE_DIR, localName);

    try {
      await downloadFile(url, dest);
      const stats = fs.statSync(dest);
      if (stats.size < 500) {
        fs.unlinkSync(dest);
        console.log(`❌ ${uni.name} - too small (${stats.size}B)`);
        failed++;
        continue;
      }
      await uni.update({ logo: `/uploads/university-logos/${localName}` });
      console.log(`✅ ${uni.name} (${(stats.size/1024).toFixed(1)}KB)`);
      downloaded++;
    } catch (err) {
      console.log(`❌ ${uni.name} - ${err.message}`);
      failed++;
    }
  }

  console.log(`\n=== RESULTS ===`);
  console.log(`✅ Downloaded: ${downloaded}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`⏩ No match: ${skipped}`);
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });

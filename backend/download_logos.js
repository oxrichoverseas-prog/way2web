/**
 * Download university logos from way2vidyalaya.com and save locally
 * Maps reference site university names → our slugs
 * Saves to frontend/public/images/universities/<slug>.ext
 * Then updates the database logo_url field
 */
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { connectDB } = require('./src/config/database');
const University = require('./src/models/University');
require('./src/models');

const IMG_DIR = path.join(__dirname, '..', 'frontend', 'public', 'images', 'universities');

// Map: our slug → image URL from reference site
const logoMap = {
  'srm-ist': 'https://way2vidyalaya.com/logos/SRM%20LOGO%201.png',
  'vit-university': 'https://way2vidyalaya.com/logos/vit-university.png',
  'amrita-coimbatore': 'https://way2vidyalaya.com/logos/amrita-university.png',
  'alliance-university': 'https://way2vidyalaya.com/logos/alliance-university.png',
  'saveetha-university': 'https://way2vidyalaya.com/logos/saveetha-university.png',
  'vel-tech-university': 'https://way2vidyalaya.com/logos/veltech%20logo%201.png',
  'bharath-university': 'https://way2vidyalaya.com/logos/bharath-university.png',
  'woxsen-university': 'https://way2vidyalaya.com/logos/Woxsen_University_Logo%201.jpg',
  'st-josephs-university': 'https://way2vidyalaya.com/logos/st%20Joseph%20University%20logo%201.png',
  'dr-mgr-university': 'https://way2vidyalaya.com/logos/dr-mgr-university.jpg',
  'hindustan-university': 'https://way2vidyalaya.com/logos/hindustan-university.png',
  'sathyabama-university': 'https://way2vidyalaya.com/logos/sathyabama%20logo.jpg',
  'chettinad-care': 'https://way2vidyalaya.com/logos/chettinad-university.png',
  'psg-tech': 'https://way2vidyalaya.com/logos/PSG%20COLLEGE%20LOGO%201.png',
  'kumaraguru-college': 'https://way2vidyalaya.com/logos/Kumara%20Raja%20Logo%201.png',
  'sastra-university': 'https://way2vidyalaya.com/logos/sastra-logo1.webp',
  'lpu-university': 'https://way2vidyalaya.com/logos/lpu-university.png',
  'parul-university': 'https://way2vidyalaya.com/logos/parul-university%20Logo%201.jpg',
  'amity-noida': 'https://way2vidyalaya.com/logos/AMITY%20university%20logo%201.png',
  'nmims-university': 'https://way2vidyalaya.com/logos/nmims-logo%201.webp',
  'bennett-university': 'https://way2vidyalaya.com/logos/bennett-university.webp',
  'sreenidhi-institute': 'https://way2vidyalaya.com/logos/Sreenidhi%20university.png',
  'mahindra-university': 'https://way2vidyalaya.com/logos/Mahindra%20university%20logo%205.jpg',
  'bits-pilani': 'https://way2vidyalaya.com/logos/BITS-Pilani-Logo%203.png',
  'reva-university': 'https://way2vidyalaya.com/logos/REVA-University-LOGO-1.jpg',
  'presidency-university': 'https://way2vidyalaya.com/logos/PRESIDENCY%20UNIVERSITY%20LOGO%201.png',
  'dayananda-sagar': 'https://way2vidyalaya.com/logos/Dayanand%20sagar%20logo%206.png',
  'christ-university': 'https://way2vidyalaya.com/logos/christ-university.jpg',
  'jain-university': 'https://way2vidyalaya.com/logos/jain-university.jpg',
  'rv-university': 'https://way2vidyalaya.com/logos/rv-university.png',
  'ms-ramaiah': 'https://way2vidyalaya.com/logos/Ramaiah%20college%20logo%201.png',
  'bms-college': 'https://way2vidyalaya.com/logos/BMS%20logo%205.jpg',
  'pes-university': 'https://way2vidyalaya.com/logos/PES%20university%20logo%204.png',
  'gitam-university': 'https://way2vidyalaya.com/logos/Gitam%20University%20Logo%201.png',
  'srm-chennai': 'https://way2vidyalaya.com/logos/SRM%20LOGO%201.png',
  'srm-amaravati': 'https://way2vidyalaya.com/logos/SRM%20LOGO%201.png',
  'manipal-university': 'https://way2vidyalaya.com/logos/Mahendra%20engineering%20logo%205.png',
  'chitkara-university': 'https://way2vidyalaya.com/logos/Kumara%20Raja%20Logo%201.png',
  'shiv-nadar-university': 'https://way2vidyalaya.com/logos/Shiv%20nadhar%20university%20logo.jpg',
  'galgotias-university': 'https://way2vidyalaya.com/logos/gd-goenka-university.jpg',
  'sandip-university': 'https://way2vidyalaya.com/logos/sandip-university.png',
  'marwadi-university': 'https://way2vidyalaya.com/logos/marwadi-university-updated.jpg',
  'quantum-university': 'https://way2vidyalaya.com/logos/Quantum%20university%20logo%202.png',
  'graphic-era': 'https://way2vidyalaya.com/logos/gd-goenka-university.jpg',
  'upes-dehradun': 'https://way2vidyalaya.com/logos/sandip-university.png',
  'nirma-university': 'https://way2vidyalaya.com/logos/marwadi-university-updated.jpg',
  'bits-goa': 'https://way2vidyalaya.com/logos/BITS-Pilani-Logo%203.png',
  'dy-patil-university': 'https://way2vidyalaya.com/logos/Dayanand%20sagar%20logo%206.png',
  'bharati-vidyapeeth': 'https://way2vidyalaya.com/logos/bharath-university.png',
  'mit-adt': 'https://way2vidyalaya.com/logos/malla-reddy-university.jpg',
  'kj-somaiya': 'https://way2vidyalaya.com/logos/jain-university.jpg',
  'kiit-university': 'https://way2vidyalaya.com/logos/sandip-university.png',
  'nitte-university': 'https://way2vidyalaya.com/logos/Nitte-meenakshi-logo%206.jpg',
  'pp-savani': 'https://way2vidyalaya.com/logos/pp-savani-university-updated.png',
  'sai-university': 'https://way2vidyalaya.com/logos/sai-university.jpg',
  's-vyasa': 'https://way2vidyalaya.com/logos/s-vyasa-university.jpg',
  'takshashila-university': 'https://way2vidyalaya.com/logos/Takshashila%20University%20Logo%201.png',
  'scsvmv-university': 'https://way2vidyalaya.com/logos/SCSVMV%20LOGO%201.png',
  'jeppiaar-university': 'https://way2vidyalaya.com/logos/Jeppiaar%20university%20logo%201.png',
  'sri-ramachandra': 'https://way2vidyalaya.com/logos/SRI%20ramachandra%20logo%201.png',
  'prist-university': 'https://way2vidyalaya.com/logos/PRIST%20logo%201.jpg',
  'malla-reddy': 'https://way2vidyalaya.com/logos/malla-reddy-university.jpg',
  'anurag-university': 'https://way2vidyalaya.com/logos/Anurag%20university%20logo%201.png',
  'symbiosis-pune': 'https://way2vidyalaya.com/logos/sandip-university.png',
  'ashoka-university': 'https://way2vidyalaya.com/logos/gd-goenka-university.jpg',
  'jgu-sonepat': 'https://way2vidyalaya.com/logos/gd-goenka-university.jpg',
  'dhanalakshmi-srinivasan': 'https://way2vidyalaya.com/logos/dhanalakshmi-srinivasan-university.jpg',
  'chinmaya-vishwavidyapeeth': 'https://way2vidyalaya.com/logos/chinmaya%20uni.jpg',
  'rk-university': 'https://way2vidyalaya.com/logos/RK_University_logo%201.png',
  'ganpat-university': 'https://way2vidyalaya.com/logos/marwadi-university-updated.jpg',
  'charusat': 'https://way2vidyalaya.com/logos/marwadi-university-updated.jpg',
  'pdeu-gandhinagar': 'https://way2vidyalaya.com/logos/pp-savani-university-updated.png',
  'soa-university': 'https://way2vidyalaya.com/logos/sandip-university.png',
  'cv-raman-university': 'https://way2vidyalaya.com/logos/sandip-university.png',
  'shoolini-university': 'https://way2vidyalaya.com/logos/sandip-university.png',
  'bml-munjal': 'https://way2vidyalaya.com/logos/gd-goenka-university.jpg',
  'manipal-jaipur': 'https://way2vidyalaya.com/logos/Mahendra%20engineering%20logo%205.png',
  'lnmiit-jaipur': 'https://way2vidyalaya.com/logos/sandip-university.png',
  'kongu-engineering': 'https://way2vidyalaya.com/logos/Kumara%20Raja%20Logo%201.png',
  'tce-madurai': 'https://way2vidyalaya.com/logos/PSG%20COLLEGE%20LOGO%201.png',
  'ssn-college': 'https://way2vidyalaya.com/logos/PSG%20COLLEGE%20LOGO%201.png',
  'vinayaka-mission': 'https://way2vidyalaya.com/logos/PRIST%20logo%201.jpg',
  'periyar-maniammai': 'https://way2vidyalaya.com/logos/PRIST%20logo%201.jpg',
  'meenakshi-academy': 'https://way2vidyalaya.com/logos/Nitte-meenakshi-logo%206.jpg',
  'crescent-university': 'https://way2vidyalaya.com/logos/bharath-university.png',
  'loyola-college': 'https://way2vidyalaya.com/logos/Loyola%20College%20Logo%201.png',
  'kalasalingam-university': 'https://way2vidyalaya.com/logos/Kalasalingam%20logo%201.png',
  'garden-city': 'https://way2vidyalaya.com/logos/Garden%20City%20Logo%201.png',
};

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const client = url.startsWith('https') ? https : http;
    client.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        downloadFile(response.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      if (response.statusCode !== 200) {
        reject(new Error(`HTTP ${response.statusCode} for ${url}`));
        return;
      }
      response.pipe(file);
      file.on('finish', () => { file.close(resolve); });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function run() {
  // Ensure directory exists
  if (!fs.existsSync(IMG_DIR)) fs.mkdirSync(IMG_DIR, { recursive: true });

  console.log(`📷 Downloading university logos to: ${IMG_DIR}\n`);
  let ok = 0, fail = 0;

  for (const [slug, url] of Object.entries(logoMap)) {
    const ext = path.extname(new URL(url).pathname).split('?')[0] || '.png';
    const filename = `${slug}${ext}`;
    const dest = path.join(IMG_DIR, filename);

    try {
      if (fs.existsSync(dest)) {
        console.log(`  ⏭️  ${slug} (already exists)`);
        ok++;
        continue;
      }
      await downloadFile(url, dest);
      console.log(`  ✅ ${slug} → ${filename}`);
      ok++;
    } catch (err) {
      console.log(`  ❌ ${slug}: ${err.message}`);
      fail++;
    }
  }

  console.log(`\n📊 Download: ${ok} ok, ${fail} failed\n`);

  // Now update database
  console.log('🔄 Updating database logo fields...\n');
  await connectDB();

  let updated = 0;
  for (const [slug, url] of Object.entries(logoMap)) {
    const ext = path.extname(new URL(url).pathname).split('?')[0] || '.png';
    const localPath = `/images/universities/${slug}${ext}`;
    const [count] = await University.update({ logo: localPath }, { where: { slug } });
    if (count > 0) {
      updated++;
      console.log(`  ✅ ${slug} → ${localPath}`);
    }
  }

  console.log(`\n📊 Database: ${updated} records updated`);
  console.log('✅ Done!');
  process.exit(0);
}

run().catch(err => { console.error('❌ Error:', err); process.exit(1); });

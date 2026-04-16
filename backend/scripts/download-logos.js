/**
 * Download university logos from way2vidyalaya.com and update the database
 */
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { sequelize } = require('../src/config/database');
const { University } = require('../src/models');

const LOGO_BASE = 'https://way2vidyalaya.com/logos/';
const SAVE_DIR = path.join(__dirname, '..', 'uploads', 'university-logos');

// Known logo filenames from way2vidyalaya.com (manually mapped)
const LOGO_MAP = {
  'Amrita Vishwa Vidyapeetham Coimbatore': 'amrita-university.png',
  'Amrita Vishwa Vidyapeetham': 'amrita-university.png',
  'VIT University': 'vit-university.png',
  'VIT Vellore': 'vit-university.png',
  'SRM Institute of Science and Technology': 'SRM%20LOGO%201.png',
  'SRM University Chennai': 'SRM%20LOGO%201.png',
  'SRM University': 'SRM%20LOGO%201.png',
  'Alliance University': 'alliance-university.png',
  'Saveetha University': 'saveetha-university.png',
  'Vel Tech University': 'veltech%20logo%201.png',
  'Vel Tech Rangarajan Dr. Sagunthala': 'veltech%20logo%201.png',
  'Bharath University': 'bharath-university.png',
  'Bharath Institute of Higher Education and Research': 'bharath-university.png',
  'Lovely Professional University': 'lpu-university.png',
  'LPU': 'lpu-university.png',
  'Amity University': 'AMITY%20university%20logo%201.png',
  'NMIMS': 'nmims-logo%201.webp',
  'BITS Pilani': 'BITS-Pilani-Logo%203.png',
  'Parul University': 'parul-university%20Logo%201.jpg',
  'Quantum University': 'Quantum%20university%20logo%202.png',
  'Woxsen University': 'Woxsen_University_Logo%201.jpg',
  'Marwadi University': 'marwadi-university-updated.jpg',
  'PP Savani University': 'pp-savani-university-updated.png',
  'Dhanalakshmi Srinivasan University': 'dhanalakshmi-srinivasan-university.jpg',
  'Sai University': 'sai-university.jpg',
  'S-Vyasa University': 's-vyasa-university.jpg',
  'Takshashila University': 'Takshashila%20University%20Logo%201.png',
  'REVA University': 'reva-university.png',
  'Presidency University': 'presidency-university.png',
  'Jain University': 'jain-university.png',
  'Jain (Deemed-to-be University)': 'jain-university.png',
  'Christ University': 'christ-university.png',
  'Christ (Deemed to be University)': 'christ-university.png',
  'Manipal Academy of Higher Education': 'manipal-university.png',
  'Manipal University': 'manipal-university.png',
  'KL University': 'kl-university.png',
  'KL Deemed to be University': 'kl-university.png',
  'Kalasalingam University': 'kalasalingam-university.png',
  'Kalasalingam Academy of Research and Education': 'kalasalingam-university.png',
  'Sathayabama University': 'sathyabama-university.png',
  'Sathyabama Institute of Science and Technology': 'sathyabama-university.png',
  'Shanmugha Arts Science Technology and Research Academy': 'sastra-university.png',
  'SASTRA University': 'sastra-university.png',
  'SASTRA Deemed University': 'sastra-university.png',
  'Hindustan Institute of Technology and Science': 'hindustan-university.png',
  'Hindustan University': 'hindustan-university.png',
  'Meenakshi Academy of Higher Education and Research': 'meenakshi-university.png',
  'B.S. Abdur Rahman Crescent Institute of Science and Technology': 'crescent-university.png',
  'Crescent University': 'crescent-university.png',
  'Karunya Institute of Technology and Sciences': 'karunya-university.png',
  'Karunya University': 'karunya-university.png',
  'Vellore Institute of Technology': 'vit-university.png',
  'SRM Institute of Science and Technology Chennai': 'SRM%20LOGO%201.png',
  'Vignan University': 'vignan-university.png',
  "Vignan's Foundation for Science Technology and Research": 'vignan-university.png',
  'CMR University': 'cmr-university.png',
  'PES University': 'pes-university.png',
  'MS Ramaiah University of Applied Sciences': 'ms-ramaiah-university.png',
  'Dayananda Sagar University': 'dayananda-sagar-university.png',
  'Garden City University': 'garden-city-university.png',
  'Chitkara University': 'chitkara-university.png',
  'Chandigarh University': 'chandigarh-university.png',
  'Shoolini University': 'shoolini-university.png',
  'Bennett University': 'bennett-university.png',
  'Galgotias University': 'galgotias-university.png',
  'Graphic Era University': 'graphic-era-university.png',
  'DIT University': 'dit-university.png',
  'Sri Sri University': 'sri-sri-university.png',
  'GITAM University': 'gitam-university.png',
  'GITAM Deemed to be University': 'gitam-university.png',
  'Sandip University': 'sandip-university.png',
  'MIT-WPU': 'mit-wpu-university.png',
  'MIT World Peace University': 'mit-wpu-university.png',
  'Symbiosis International University': 'symbiosis-university.png',
  'Dr. D. Y. Patil University': 'dy-patil-university.png',
  'Nirma University': 'nirma-university.png',
  'Ganpat University': 'ganpat-university.png',
  'Uka Tarsadia University': 'uka-tarsadia-university.png',
  'Charotar University': 'charotar-university.png',
  'CHARUSAT': 'charotar-university.png',
  'Acharya Institutes': 'acharya-university.png',
  'New Horizon College of Engineering': 'new-horizon-university.png',
  'RV University': 'rv-university.png',
  'Ramaiah University': 'ramaiah-university.png',
};

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(dest);
    protocol.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (resp) => {
      if (resp.statusCode === 301 || resp.statusCode === 302) {
        downloadFile(resp.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      if (resp.statusCode !== 200) {
        file.close();
        fs.unlinkSync(dest);
        reject(new Error(`HTTP ${resp.statusCode} for ${url}`));
        return;
      }
      resp.pipe(file);
      file.on('finish', () => { file.close(); resolve(dest); });
    }).on('error', (err) => {
      file.close();
      if (fs.existsSync(dest)) fs.unlinkSync(dest);
      reject(err);
    });
  });
}

// Try to guess logo filename from university name
function guessLogoFilename(name) {
  const slug = name.toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return [
    `${slug}.png`,
    `${slug}.jpg`,
    `${slug}-updated.png`,
    `${slug}-updated.jpg`,
    `${slug}%20logo%201.png`,
  ];
}

async function main() {
  if (!fs.existsSync(SAVE_DIR)) {
    fs.mkdirSync(SAVE_DIR, { recursive: true });
  }

  await sequelize.authenticate();
  const universities = await University.findAll();
  console.log(`Found ${universities.length} universities`);

  let updated = 0;
  let failed = 0;

  for (const uni of universities) {
    const name = uni.name;
    let logoFile = LOGO_MAP[name];

    // Try direct match first
    if (logoFile) {
      const url = `${LOGO_BASE}${logoFile}`;
      const ext = path.extname(decodeURIComponent(logoFile)) || '.png';
      const localName = `${uni.id}${ext}`;
      const dest = path.join(SAVE_DIR, localName);

      try {
        await downloadFile(url, dest);
        const logoPath = `/uploads/university-logos/${localName}`;
        await uni.update({ logo: logoPath });
        console.log(`✅ ${name} → ${logoFile}`);
        updated++;
        continue;
      } catch (err) {
        console.log(`⚠️ ${name}: mapped file failed (${err.message}), trying guesses...`);
      }
    }

    // Try guessed filenames
    const guesses = guessLogoFilename(name);
    let found = false;
    for (const guess of guesses) {
      const url = `${LOGO_BASE}${guess}`;
      const ext = path.extname(decodeURIComponent(guess)) || '.png';
      const localName = `${uni.id}${ext}`;
      const dest = path.join(SAVE_DIR, localName);

      try {
        await downloadFile(url, dest);
        const logoPath = `/uploads/university-logos/${localName}`;
        await uni.update({ logo: logoPath });
        console.log(`✅ ${name} → ${guess} (guessed)`);
        updated++;
        found = true;
        break;
      } catch {
        // Try next guess
      }
    }

    if (!found) {
      // If university already has a logo URL, keep it
      if (uni.logo) {
        console.log(`⏩ ${name}: kept existing logo (${uni.logo})`);
      } else {
        console.log(`❌ ${name}: no logo found`);
        failed++;
      }
    }
  }

  console.log(`\n✅ Updated: ${updated}, ❌ Failed: ${failed}, Total: ${universities.length}`);
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});

/**
 * Improved scraper — extracts the Aa=[] university data array from the bundle
 * Downloads all logos locally and creates seed_all_universities.js
 * 
 * Usage: node extract_bundle_data.js
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

const LOGO_DIR = path.join(__dirname, '..', 'frontend', 'public', 'images', 'universities');

async function downloadImage(url, filename) {
  try {
    const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 });
    fs.writeFileSync(path.join(LOGO_DIR, filename), response.data);
    return `/images/universities/${filename}`;
  } catch (err) {
    console.log(`  ⚠ Failed: ${filename} — ${err.message}`);
    return null;
  }
}

async function main() {
  console.log('📡 Fetching way2vidyalaya.com JS bundle...');
  
  const htmlRes = await axios.get('https://way2vidyalaya.com/', { timeout: 15000 });
  const scriptMatch = htmlRes.data.match(/src="\/assets\/(index-[^"]+\.js)"/);
  if (!scriptMatch) throw new Error('JS bundle not found');
  
  const bundleUrl = `https://way2vidyalaya.com/assets/${scriptMatch[1]}`;
  console.log(`📦 Bundle: ${bundleUrl}`);
  const { data: bundle } = await axios.get(bundleUrl, { timeout: 30000 });
  console.log(`📦 Size: ${(bundle.length / 1024).toFixed(0)}KB\n`);
  
  // Find the start of the data array: "const Aa=[{id:" or similar
  // The array starts with a pattern like: =[{id:"srm-university-chennai",name:"SRM...
  // Let's find it by searching for a known pattern
  
  // Look for the array start pattern  
  const arrayStartPattern = /=\[\{id:"[a-z]+-[a-z]+-[a-z]+[^"]*",name:"/;
  const arrayStartMatch = arrayStartPattern.exec(bundle);
  
  if (!arrayStartMatch) {
    console.log('❌ Could not find data array start');
    return;
  }
  
  const startIdx = arrayStartMatch.index + 1; // skip the '='
  console.log(`🔍 Found data array at position ${startIdx}`);
  
  // Now we need to find the matching closing bracket
  // Count brackets to find the end
  let depth = 0;
  let endIdx = startIdx;
  let inString = false;
  let escapeNext = false;
  
  for (let i = startIdx; i < bundle.length; i++) {
    const ch = bundle[i];
    
    if (escapeNext) {
      escapeNext = false;
      continue;
    }
    
    if (ch === '\\') {
      escapeNext = true;
      continue;
    }
    
    if (ch === '"' && !escapeNext) {
      inString = !inString;
      continue;
    }
    
    if (inString) continue;
    
    if (ch === '[') depth++;
    if (ch === ']') {
      depth--;
      if (depth === 0) {
        endIdx = i + 1;
        break;
      }
    }
  }
  
  const arrayStr = bundle.substring(startIdx, endIdx);
  console.log(`📊 Array string length: ${arrayStr.length} chars\n`);
  
  // The array uses unquoted keys (minified JS), we need to add quotes
  // Convert JS object notation to JSON:
  // {id:"x",name:"y"} -> {"id":"x","name":"y"}
  let jsonStr = arrayStr
    // Add quotes around property keys
    .replace(/([{,])(\w+):/g, '$1"$2":')
    // Handle !0 (true) and !1 (false)
    .replace(/:!0/g, ':true')
    .replace(/:!1/g, ':false')
    // Handle undefined/void 0
    .replace(/:void 0/g, ':null');
  
  let universities;
  try {
    universities = JSON.parse(jsonStr);
  } catch(e) {
    console.log('⚠ JSON parse failed, trying manual extraction...');
    console.log('Error:', e.message);
    
    // Save the raw string for debugging
    fs.writeFileSync(path.join(__dirname, 'raw_array.txt'), arrayStr.substring(0, 5000));
    console.log('Saved first 5000 chars to raw_array.txt');
    
    // Try a different approach: extract individual objects
    universities = [];
    const objPattern = /\{id:"([^"]+)",name:"([^"]+)",location:"([^"]*)",state:"([^"]*)",website:"([^"]*)",universityType:"([^"]*)",naacRating:"([^"]*)",overview:"([^"]*?)(?:",|\\")/g;
    
    let m;
    while ((m = objPattern.exec(arrayStr)) !== null) {
      universities.push({
        id: m[1],
        name: m[2],
        location: m[3],
        state: m[4],
        website: m[5],
        universityType: m[6],
        naacRating: m[7],
        overview: m[8]
      });
    }
    
    if (universities.length === 0) {
      // Even simpler: just get id, name, location, state
      const simplePattern = /id:"([^"]+)",name:"([^"]+)",location:"([^"]*)",state:"([^"]*)"/g;
      while ((m = simplePattern.exec(arrayStr)) !== null) {
        universities.push({
          id: m[1],
          name: m[2],
          location: m[3],
          state: m[4]
        });
      }
    }
    
    console.log(`Extracted ${universities.length} universities via regex fallback`);
  }
  
  console.log(`✅ Parsed ${universities.length} universities!`);
  
  // Show sample
  if (universities.length > 0) {
    console.log('\nSample (first 3):');
    universities.slice(0, 3).forEach(u => {
      console.log(`  ${u.name || u.id} | ${u.location} | ${u.state} | ${u.universityType || ''}`);
    });
  }
  
  // Also extract the logo mapping
  // Logos appear in the data as: logo:"/logos/xxx.png"
  const logoPattern = /id:"([^"]+)"[^}]*?logo:"([^"]+)"/g;
  const logoMap = {};
  let lm;
  while ((lm = logoPattern.exec(arrayStr)) !== null) {
    logoMap[lm[1]] = lm[2];
  }
  console.log(`\n🖼  Found ${Object.keys(logoMap).length} logo mappings`);
  
  // Extract placement data
  const placementPattern = /id:"([^"]+)"[^}]*?highestPackage:"([^"]*)"[^}]*?averagePackage:"([^"]*)"/g;
  const placementMap = {};
  let pm;
  while ((pm = placementPattern.exec(arrayStr)) !== null) {
    placementMap[pm[1]] = { highestPackage: pm[2], averagePackage: pm[3] };
  }
  
  // Extract overview data  
  const overviewPattern = /id:"([^"]+)"[^}]*?overview:"((?:[^"\\]|\\.)*)"/g;
  const overviewMap = {};
  let om;
  while ((om = overviewPattern.exec(arrayStr)) !== null) {
    overviewMap[om[1]] = om[2].replace(/\\"/g, '"').replace(/\\n/g, '\n');
  }
  
  // Extract facilities
  const facilitiesPattern = /id:"([^"]+)"[^}]*?facilities:"((?:[^"\\]|\\.)*)"/g;
  const facilitiesMap = {};
  let fm;
  while ((fm = facilitiesPattern.exec(arrayStr)) !== null) {
    facilitiesMap[fm[1]] = fm[2].replace(/\\"/g, '"');
  }
  
  // Extract website
  const websitePattern = /id:"([^"]+)"[^}]*?website:"([^"]*)"/g;
  const websiteMap = {};
  let wm;
  while ((wm = websitePattern.exec(arrayStr)) !== null) {
    websiteMap[wm[1]] = wm[2];
  }
  
  // Extract universityType
  const typePattern = /id:"([^"]+)"[^}]*?universityType:"([^"]*)"/g;
  const typeMap = {};
  let tm;
  while ((tm = typePattern.exec(arrayStr)) !== null) {
    typeMap[tm[1]] = tm[2];
  }
  
  // Extract NAAC rating
  const naacPattern = /id:"([^"]+)"[^}]*?naacRating:"([^"]*)"/g;
  const naacMap = {};
  let nm;
  while ((nm = naacPattern.exec(arrayStr)) !== null) {
    naacMap[nm[1]] = nm[2];
  }
  
  // Extract placement highlight
  const plHighlightPattern = /id:"([^"]+)"[^}]*?placementHighlight:"((?:[^"\\]|\\.)*)"/g;
  const plHighlightMap = {};
  let ph;
  while ((ph = plHighlightPattern.exec(arrayStr)) !== null) {
    plHighlightMap[ph[1]] = ph[2].replace(/\\"/g, '"');
  }
  
  // Build the final comprehensive data
  const finalData = [];
  const ids = new Set();
  
  // Get all unique IDs
  const idPattern = /id:"([^"]+)"/g;
  let idM;
  while ((idM = idPattern.exec(arrayStr)) !== null) {
    ids.add(idM[1]);
  }
  
  // Also get names for each ID
  const namePattern = /id:"([^"]+)",name:"([^"]+)"/g;
  const nameMap = {};
  while ((idM = namePattern.exec(arrayStr)) !== null) {
    nameMap[idM[1]] = idM[2];
  }
  
  // Location map
  const locPattern = /id:"([^"]+)",name:"[^"]+",location:"([^"]*)"/g;
  const locMap = {};
  while ((idM = locPattern.exec(arrayStr)) !== null) {
    locMap[idM[1]] = idM[2];
  }
  
  // State map  
  const statePattern = /id:"([^"]+)",name:"[^"]+",location:"[^"]*",state:"([^"]*)"/g;
  const stateMap = {};
  while ((idM = statePattern.exec(arrayStr)) !== null) {
    stateMap[idM[1]] = idM[2];
  }
  
  for (const id of ids) {
    finalData.push({
      id,
      name: nameMap[id] || id,
      location: locMap[id] || '',
      state: stateMap[id] || '',
      website: websiteMap[id] || '',
      universityType: typeMap[id] || 'Private',
      naacRating: naacMap[id] || '',
      overview: overviewMap[id] || '',
      facilities: facilitiesMap[id] || '',
      highestPackage: placementMap[id]?.highestPackage || '',
      averagePackage: placementMap[id]?.averagePackage || '',
      placementHighlight: plHighlightMap[id] || '',
      logo: logoMap[id] || ''
    });
  }
  
  console.log(`\n📊 Final dataset: ${finalData.length} universities`);
  
  // Save the complete data
  const outputPath = path.join(__dirname, 'complete_universities.json');
  fs.writeFileSync(outputPath, JSON.stringify(finalData, null, 2));
  console.log(`💾 Saved to: ${outputPath}`);
  
  // Now download all logos
  if (!fs.existsSync(LOGO_DIR)) {
    fs.mkdirSync(LOGO_DIR, { recursive: true });
  }
  
  console.log(`\n🖼  Downloading ${Object.keys(logoMap).length} logos to ${LOGO_DIR}...`);
  
  let downloaded = 0;
  let failed = 0;
  
  for (const [id, logoPath] of Object.entries(logoMap)) {
    const logoUrl = `https://way2vidyalaya.com${logoPath}`;
    const ext = path.extname(logoPath) || '.png';
    const filename = `${id}${ext}`;
    
    const localPath = await downloadImage(logoUrl, filename);
    if (localPath) {
      downloaded++;
      // Update the university record with local path
      const uni = finalData.find(u => u.id === id);
      if (uni) uni.localLogo = localPath;
    } else {
      failed++;
    }
    
    // Small delay to be polite
    await new Promise(r => setTimeout(r, 100));
  }
  
  console.log(`\n✅ Downloaded: ${downloaded} logos`);
  console.log(`⚠ Failed: ${failed} logos`);
  
  // Save updated data with local logo paths
  fs.writeFileSync(outputPath, JSON.stringify(finalData, null, 2));
  console.log(`💾 Updated data saved with local logo paths`);
  
  // Show summary
  console.log('\n==========================================');
  console.log(`Total universities: ${finalData.length}`);
  console.log(`With overview: ${finalData.filter(u => u.overview).length}`);
  console.log(`With NAAC: ${finalData.filter(u => u.naacRating).length}`);
  console.log(`With website: ${finalData.filter(u => u.website).length}`);
  console.log(`With logo: ${finalData.filter(u => u.localLogo).length}`);
  console.log('==========================================');
}

main().catch(err => console.error('❌ Fatal:', err));

/**
 * Scraper + Seeder — Extracts ALL universities from way2vidyalaya.com
 * Downloads logos locally and seeds into database
 * 
 * Usage: node scrape_and_seed.js
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { connectDB } = require('./src/config/database');
const University = require('./src/models/University');
const Course = require('./src/models/Course');
require('./src/models');

// Directory to save logos
const LOGO_DIR = path.join(__dirname, '..', 'frontend', 'public', 'images', 'universities');

async function downloadImage(url, filename) {
  try {
    const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 });
    const filepath = path.join(LOGO_DIR, filename);
    fs.writeFileSync(filepath, response.data);
    return `/images/universities/${filename}`;
  } catch (err) {
    console.log(`    ⚠ Failed to download: ${url} — ${err.message}`);
    return null;
  }
}

async function fetchAndParseBundle() {
  console.log('📡 Fetching way2vidyalaya.com JS bundle...');
  
  // First get the HTML to find the bundle URL
  const htmlRes = await axios.get('https://way2vidyalaya.com/', { timeout: 15000 });
  const html = htmlRes.data;
  
  // Extract the JS bundle URL
  const scriptMatch = html.match(/src="\/assets\/(index-[^"]+\.js)"/);
  if (!scriptMatch) {
    throw new Error('Could not find JS bundle URL in HTML');
  }
  
  const bundleUrl = `https://way2vidyalaya.com/assets/${scriptMatch[1]}`;
  console.log(`📦 Found bundle: ${bundleUrl}`);
  
  // Fetch the bundle
  const bundleRes = await axios.get(bundleUrl, { timeout: 30000 });
  const bundle = bundleRes.data;
  console.log(`📦 Bundle size: ${(bundle.length / 1024).toFixed(0)}KB`);
  
  return bundle;
}

function extractUniversitiesFromBundle(bundle) {
  console.log('🔍 Extracting university data from bundle...\n');
  
  const universities = [];
  
  // The bundle contains university data objects. Let's find patterns.
  // Look for patterns like: name:"SRM Institute", city:"Chennai", state:"Tamil Nadu"
  // Or: {name:"...",location:"...",type:"..."}
  
  // Strategy 1: Find all university name patterns with surrounding context
  // The data in the bundle typically looks like: 
  // {name:"University Name",location:"City, State",type:"Private",...}
  
  // Try to find the data array pattern
  // Look for patterns with known university names
  const knownPatterns = [
    /name:\s*"([^"]+)"[^}]*?(?:location|city|place):\s*"([^"]+)"[^}]*?type:\s*"([^"]+)"/g,
    /title:\s*"([^"]+)"[^}]*?(?:location|city|place):\s*"([^"]+)"[^}]*?type:\s*"([^"]+)"/g,
  ];
  
  // Also try to find image URLs
  const imageUrls = {};
  const imgPattern = /(?:logo|image|img|src):\s*"(\/[^"]*(?:\.png|\.jpg|\.jpeg|\.webp|\.svg)[^"]*)"/g;
  let imgMatch;
  while ((imgMatch = imgPattern.exec(bundle)) !== null) {
    imageUrls[imgMatch[1]] = true;
  }
  
  // Try to find university blocks - look for structured data
  // Common patterns in minified React bundles with university data
  const patterns = [
    // Pattern: {name:"X",city:"Y",state:"Z",...}
    /\{[^{}]*name:\s*"([^"]{5,80})"[^{}]*(?:city|location):\s*"([^"]+)"[^{}]*(?:state):\s*"([^"]+)"[^{}]*\}/g,
    // Pattern with different field names
    /\{[^{}]*universityName:\s*"([^"]{5,80})"[^{}]*(?:city|location):\s*"([^"]+)"[^{}]*\}/g,
  ];
  
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(bundle)) !== null) {
      const name = match[1];
      // Skip if it's not a university name (filter out CSS/code snippets)
      if (name.includes('(') || name.includes('{') || name.includes(':') || name.length < 5) continue;
      universities.push({
        name,
        city: match[2],
        state: match[3] || '',
      });
    }
  }
  
  return { universities, imageUrls: Object.keys(imageUrls), bundle };
}

function extractAllDataManually(bundle) {
  console.log('🔍 Using deep extraction on bundle...\n');
  
  // Find ALL quoted strings that look like university/college names
  const allStrings = [];
  const stringPattern = /"([^"]{10,100})"/g;
  let match;
  while ((match = stringPattern.exec(bundle)) !== null) {
    allStrings.push({ value: match[1], index: match.index });
  }
  
  // Filter for university-like names
  const uniKeywords = ['university', 'institute', 'college', 'academy', 'vidyapeetham', 'deemed', 'school of', 'foundation'];
  const uniNames = allStrings.filter(s => 
    uniKeywords.some(kw => s.value.toLowerCase().includes(kw)) &&
    !s.value.includes('\\') && !s.value.includes('{') && !s.value.includes('<') &&
    !s.value.includes('http') && !s.value.includes('/')
  );
  
  console.log(`Found ${uniNames.length} potential university name strings`);
  
  // For each university name, look at nearby strings for location, type, etc.
  const extracted = [];
  const seen = new Set();
  
  for (const uni of uniNames) {
    if (seen.has(uni.value)) continue;
    seen.add(uni.value);
    
    // Get surrounding context (500 chars on each side)
    const contextStart = Math.max(0, uni.index - 300);
    const contextEnd = Math.min(bundle.length, uni.index + uni.value.length + 500);
    const context = bundle.substring(contextStart, contextEnd);
    
    // Extract nearby strings
    const nearbyStrings = [];
    const nsPattern = /"([^"]{2,80})"/g;
    let nsMatch;
    while ((nsMatch = nsPattern.exec(context)) !== null) {
      nearbyStrings.push(nsMatch[1]);
    }
    
    // Find location-like strings (City, State or just State names)
    const indianStates = ['Tamil Nadu', 'Karnataka', 'Maharashtra', 'Andhra Pradesh', 'Telangana', 
      'Kerala', 'Gujarat', 'Rajasthan', 'Punjab', 'Haryana', 'Uttar Pradesh', 'Madhya Pradesh',
      'West Bengal', 'Odisha', 'Jharkhand', 'Bihar', 'Uttarakhand', 'Himachal Pradesh',
      'Chhattisgarh', 'Assam', 'Goa', 'Meghalaya', 'Delhi', 'Jammu and Kashmir', 'Sikkim'];
    
    const indianCities = ['Chennai', 'Bangalore', 'Bengaluru', 'Mumbai', 'Pune', 'Delhi', 'Hyderabad',
      'Noida', 'Greater Noida', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Bhopal', 'Lucknow',
      'Coimbatore', 'Vellore', 'Manipal', 'Mysore', 'Bhubaneswar', 'Kochi', 'Indore',
      'Pilani', 'Dehradun', 'Patiala', 'Mohali', 'Phagwara', 'Amaravati', 'Vijayawada',
      'Rajkot', 'Vadodara', 'Nashik', 'Gurgaon', 'Gurugram', 'Guntur', 'Hubballi',
      'Warangal', 'Tiruchirappalli', 'Salem', 'Thanjavur', 'Kancheepuram', 'Ranchi',
      'Srivilliputhur', 'Perambalur', 'Rajpura', 'Shimla', 'Chandigarh', 'Santiniketan'];
    
    let city = '', state = '', type = '';
    
    for (const s of nearbyStrings) {
      if (!city && indianCities.some(c => s.includes(c))) city = s;
      if (!state && indianStates.some(st => s.includes(st))) state = s;
      if (!type && (s === 'Private' || s === 'Deemed' || s === 'Deemed-to-be' || s.toLowerCase() === 'private' || s.toLowerCase() === 'deemed')) type = s;
    }
    
    // Find logo URL nearby
    let logoUrl = '';
    const logoPattern = /(\/[^"]*(?:logo|Logo|university|University)[^"]*\.(?:png|jpg|jpeg|webp|svg))/;
    const logoMatch = context.match(logoPattern);
    if (logoMatch) logoUrl = logoMatch[1];
    
    // Find NAAC rating nearby
    let naac = '';
    const naacMatch = context.match(/(?:NAAC|naac)[^"]*"([^"]+)"/);
    if (naacMatch) naac = naacMatch[1];
    
    extracted.push({
      name: uni.value,
      city,
      state: state || (city ? findStateForCity(city) : ''),
      type: type || 'private',
      logoUrl,
      naac,
      context: nearbyStrings.slice(0, 10)
    });
  }
  
  return extracted;
}

function findStateForCity(city) {
  const cityStateMap = {
    'Chennai': 'Tamil Nadu', 'Bengaluru': 'Karnataka', 'Bangalore': 'Karnataka',
    'Mumbai': 'Maharashtra', 'Pune': 'Maharashtra', 'Delhi': 'Delhi', 'New Delhi': 'Delhi',
    'Hyderabad': 'Telangana', 'Noida': 'Uttar Pradesh', 'Greater Noida': 'Uttar Pradesh',
    'Kolkata': 'West Bengal', 'Ahmedabad': 'Gujarat', 'Jaipur': 'Rajasthan',
    'Bhopal': 'Madhya Pradesh', 'Lucknow': 'Uttar Pradesh', 'Coimbatore': 'Tamil Nadu',
    'Vellore': 'Tamil Nadu', 'Manipal': 'Karnataka', 'Mysore': 'Karnataka',
    'Bhubaneswar': 'Odisha', 'Kochi': 'Kerala', 'Indore': 'Madhya Pradesh',
    'Pilani': 'Rajasthan', 'Dehradun': 'Uttarakhand', 'Patiala': 'Punjab',
    'Mohali': 'Punjab', 'Phagwara': 'Punjab', 'Amaravati': 'Andhra Pradesh',
    'Vijayawada': 'Andhra Pradesh', 'Rajkot': 'Gujarat', 'Vadodara': 'Gujarat',
    'Nashik': 'Maharashtra', 'Gurugram': 'Haryana', 'Gurgaon': 'Haryana',
    'Guntur': 'Andhra Pradesh', 'Hubballi': 'Karnataka', 'Rajpura': 'Punjab',
    'Ranchi': 'Jharkhand', 'Srivilliputhur': 'Tamil Nadu', 'Perambalur': 'Tamil Nadu',
    'Thanjavur': 'Tamil Nadu', 'Salem': 'Tamil Nadu', 'Kancheepuram': 'Tamil Nadu',
    'Warangal': 'Telangana', 'Tiruchirappalli': 'Tamil Nadu', 'Shimla': 'Himachal Pradesh',
    'Chandigarh': 'Punjab',
  };
  for (const [c, s] of Object.entries(cityStateMap)) {
    if (city.includes(c)) return s;
  }
  return '';
}

// All logo image paths from the reference site
async function findAllLogoUrls(bundle) {
  // Look for image imports/URLs that are logo-like
  const urls = new Set();
  
  // Pattern for Vite-processed image assets
  const assetPattern = /["'](\/assets\/[^"']+\.(?:png|jpg|jpeg|webp|svg))["']/g;
  let match;
  while ((match = assetPattern.exec(bundle)) !== null) {
    urls.add(match[1]);
  }
  
  // Pattern for public directory images
  const publicPattern = /["'](\/(?:images|logos|img)[^"']+\.(?:png|jpg|jpeg|webp|svg))["']/g;
  while ((match = publicPattern.exec(bundle)) !== null) {
    urls.add(match[1]);
  }
  
  console.log(`Found ${urls.size} image asset URLs in bundle`);
  return [...urls];
}

async function main() {
  try {
    // Step 1: Fetch and parse the bundle
    const bundle = await fetchAndParseBundle();
    
    // Step 2: Find all image URLs
    const imageUrls = await findAllLogoUrls(bundle);
    console.log('Sample image URLs:', imageUrls.slice(0, 10));
    
    // Step 3: Extract university data
    const extracted = extractAllDataManually(bundle);
    console.log(`\nExtracted ${extracted.length} unique universities\n`);
    
    // Show first 5 for debugging
    for (const u of extracted.slice(0, 5)) {
      console.log(`  ${u.name} | ${u.city} | ${u.state} | ${u.type}`);
    }
    
    // Step 4: Save extracted data to a JSON file for review
    const outputPath = path.join(__dirname, 'extracted_universities.json');
    fs.writeFileSync(outputPath, JSON.stringify({ 
      totalFound: extracted.length,
      imageUrls,
      universities: extracted 
    }, null, 2));
    console.log(`\n💾 Saved extracted data to: ${outputPath}`);
    console.log(`   Total universities: ${extracted.length}`);
    console.log(`   Total image URLs: ${imageUrls.length}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

main();

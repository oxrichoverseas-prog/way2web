const fs = require('fs');
const path = require('path');

const dir = __dirname;
const nextDir = path.join(dir, '.next');
const buildIdPath = path.join(nextDir, 'BUILD_ID');

console.log('CWD:', process.cwd());
console.log('Dir:', dir);
console.log('.next exists:', fs.existsSync(nextDir));
if (fs.existsSync(nextDir)) {
  console.log('.next content:', fs.readdirSync(nextDir));
}
console.log('BUILD_ID exists:', fs.existsSync(buildIdPath));
if (fs.existsSync(buildIdPath)) {
  console.log('BUILD_ID content:', fs.readFileSync(buildIdPath, 'utf8'));
}

try {
  const nextConfig = JSON.parse(fs.readFileSync(path.join(dir, 'server.js'), 'utf8').match(/const nextConfig = (\{.*?\})\n/s)[1]);
  console.log('Parsed nextConfig.distDir:', nextConfig.distDir);
} catch (e) {
  console.log('Failed to parse nextConfig from server.js');
}

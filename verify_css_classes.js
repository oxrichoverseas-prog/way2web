const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const cssDir = path.resolve('frontend/.next/static/css');
const files = fs.readdirSync(cssDir).filter(f => f.endsWith('.css'));
if (files.length === 0) {
  console.log('No CSS files found!');
  process.exit(1);
}
const cssFile = path.join(cssDir, files[0]);
const cssContent = fs.readFileSync(cssFile, 'utf8');

console.log('=== CSS hash ===');
console.log(files[0]);
console.log('=== .hidden match ===');
const hiddenMatches = cssContent.match(/\.hidden\s*{[^}]+}/g);
console.log(hiddenMatches ? hiddenMatches.join('\n') : 'NOT FOUND');

console.log('=== lg:flex match ===');
const lgFlexMatches = cssContent.match(/\.lg\\:flex\s*{[^}]+}/g) || cssContent.match(/\.lg:flex\s*{[^}]+}/g);
console.log(lgFlexMatches ? lgFlexMatches.join('\n') : 'NOT FOUND');

console.log('=== flex match ===');
const flexMatches = cssContent.match(/\.flex\s*{[^}]+}/g);
console.log(flexMatches ? flexMatches.join('\n') : 'NOT FOUND');

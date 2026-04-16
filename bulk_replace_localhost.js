const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js')) {
      results.push(file);
    }
  });
  return results;
}

const files = walk('e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/src');
let changed = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let newContent = content.replace(/['\`"]http:\/\/localhost:500[05]\/api['\`"]/g, "'https://way2vidyalaya.in/api'");
  if (content !== newContent) {
    fs.writeFileSync(file, newContent);
    changed++;
  }
}
console.log('Replaced localhost in ' + changed + ' files.');

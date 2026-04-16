const fs = require('fs');
try {
  let content = fs.readFileSync('deploy_output.log', 'utf8');
  if (content.includes('\0')) {
    content = fs.readFileSync('deploy_output.log', 'utf16le');
  }
  const lines = content.replace(/\r/g, '').split('\n');
  const errorIdx = lines.findIndex(l => l.includes('Module not found') || l.includes('Error:'));
  if (errorIdx !== -1) {
    fs.writeFileSync('clean_error.txt', lines.slice(Math.max(0, errorIdx - 5), errorIdx + 15).join('\n'));
  } else {
    fs.writeFileSync('clean_error.txt', content.slice(-1000));
  }
} catch(e) { console.error(e); }

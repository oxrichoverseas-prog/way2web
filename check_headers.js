const { execSync } = require('child_process');

try {
  const result = execSync('curl -I https://way2vidyalaya.in', { encoding: 'utf8' });
  console.log(result);
} catch (e) {
  console.log("Error running curl:", e.message);
}

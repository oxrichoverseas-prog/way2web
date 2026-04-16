const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();

const commands = [
  // Check the access log for API calls - from our browser subagent testing
  'grep "api/universities" /www/wwwlogs/way2vidyalaya.in.log 2>&1 | tail -20',
  
  // Check nginx error log
  'tail -20 /www/wwwlogs/way2vidyalaya.in.error.log 2>&1',
  
  // Most importantly - try to add console.log to understand what's happening
  // Instead of that, let me inject a test - call the detail page and capture the full response including scripts
  // Let's check if the HTML response itself contains the "Not Found" string  
  'curl -s http://127.0.0.1:3000/universities/university-of-oxford 2>&1 | grep -c "University Not Found"',
  
  // The HTML includes the error state in its RSC payload - let's look at the RSC payload
  'curl -s http://127.0.0.1:3000/universities/university-of-oxford 2>&1 | grep -oP "University Not Found" | wc -l',
  
  // Let's try with RSC header to see if the server-side rendering includes the error
  'curl -s http://127.0.0.1:3000/universities/university-of-oxford -H "RSC: 1" -H "Next-Router-State-Tree: 0" 2>&1 | head -50',
  
  // Check: what does the server render for this page? Does useParams work in SSR?
  // In Next.js app router, useParams SHOULD work during SSR as well as CSR
  // Let's check if useParams returns the slug on the server by looking at the rendered HTML
  'curl -s http://127.0.0.1:3000/universities/university-of-oxford 2>&1 | grep -oP "university-of-oxford" | head -5',
];

function runCommand(conn, cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let output = '';
      stream.on('close', () => resolve(output.trim()));
      stream.on('data', (data) => { output += data; });
      stream.stderr.on('data', (data) => { output += data; });
    });
  });
}

conn.on('ready', async () => {
  let results = '';
  for (const cmd of commands) {
    results += `\n>>> ${cmd}\n`;
    const result = await runCommand(conn, cmd);
    results += result + '\n';
  }
  fs.writeFileSync('diagnose_output14.txt', results);
  console.log('Done!');
  conn.end();
});

conn.connect({
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF',
});

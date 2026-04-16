const { Client } = require('ssh2');
const fs = require('fs');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
  // Download the chunk that contains the API URL and check it
  const cmd = `
    curl -s https://way2vidyalaya.in/_next/static/chunks/5f8db81ef9e5ddd7.js 2>/dev/null | grep -o 'http[s]*://[^"]*api[^"]*' | head -5
  `;
  
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('close', () => {
      console.log('API URLs found in served chunk:');
      console.log(out || '(none - checking for pattern...)');
      
      // Also check for the specific env variable substitution
      conn.exec('curl -s https://way2vidyalaya.in/_next/static/chunks/5f8db81ef9e5ddd7.js 2>/dev/null | grep -oP ".{20}NEXT_PUBLIC.{50}" | head -3', (e, s) => {
        let o = '';
        s.on('close', () => {
          console.log('NEXT_PUBLIC patterns:', o || '(none found)');
          
          // Check for the actual URL pattern  
          conn.exec('curl -s https://way2vidyalaya.in/_next/static/chunks/5f8db81ef9e5ddd7.js 2>/dev/null | grep -oP ".{10}way2vidyalaya.{30}" | head -5', (e2, s2) => {
            let o2 = '';
            s2.on('close', () => {
              console.log('way2vidyalaya patterns:', o2 || '(none found)');
              conn.end();
            }).on('data', d => o2 += d);
          });
        }).on('data', d => o += d);
      });
    }).on('data', d => out += d);
  });
}).connect(config);

const { Client } = require('ssh2');
const conn = new Client();

conn.on('ready', () => {
  console.log('SSH Connected');
  
  // First, read current index.php
  conn.exec('cat /home/u615253054/domains/way2vidyalaya.in/public_html/index.php', (err, stream) => {
    if (err) throw err;
    let content = '';
    stream.on('data', d => content += d);
    stream.on('close', () => {
      console.log('Current index.php:');
      console.log(content);
      console.log('\n---');
      conn.end();
    });
  });
}).connect({ host: '193.168.193.175', port: 65002, username: 'u615253054', password: 'Softurecs@123' });

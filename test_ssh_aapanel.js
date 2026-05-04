const { Client } = require('ssh2');
const conn = new Client();
conn.on('ready', () => {
  console.log('✅ Connection Successful with bf8c58p3!');
  conn.end();
}).on('error', (err) => {
  console.error('❌ Connection Failed:', err.message);
}).connect({
  host: '193.203.162.239',
  port: 22,
  username: 'bf8c58p3',
  password: '5467edf7'
});

const { Client } = require('ssh2');
const conn = new Client();
conn.on('ready', () => {
  console.log('✅ Connection Successful with 5467edf7!');
  conn.end();
}).on('error', (err) => {
  console.error('❌ Connection Failed:', err.message);
}).connect({
  host: '193.203.162.239',
  port: 22,
  username: 'root',
  password: '5467edf7'
});

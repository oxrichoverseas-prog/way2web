const { Client } = require('ssh2');
const conn = new Client();
conn.on('ready', () => {
  console.log('✅ Connection Successful with 8c49d86b279f9435!');
  conn.end();
}).on('error', (err) => {
  console.error('❌ Connection Failed:', err.message);
}).connect({
  host: '193.203.162.239',
  port: 22,
  username: 'root',
  password: '8c49d86b279f9435'
});

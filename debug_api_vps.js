const { Client } = require('ssh2');

const conn = new Client();
const cmds = 'curl -s "http://127.0.0.1:5000/api/universities?limit=100&sort=ranking"';

conn.on('ready', () => {
  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    let body = '';
    stream.on('close', (code, signal) => {
      console.log('API Response Length:', body.length);
      try {
        const json = JSON.parse(body);
        console.log('University Count:', json.data?.universities?.length);
        console.log('Total Count:', json.pagination?.total);
      } catch (e) {
        console.log('Failed to parse JSON');
      }
      conn.end();
    }).on('data', (data) => {
      body += data.toString();
    });
  });
}).connect({
  host: '193.203.162.239',
  port: 22,
  username: 'root',
  password: 'Softurecs@123'
});

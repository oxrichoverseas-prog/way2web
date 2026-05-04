const { Client } = require('ssh2');

const conn = new Client();
const cmds = 'curl -s "http://127.0.0.1:5000/api/universities?limit=1"';

conn.on('ready', () => {
  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    let body = '';
    stream.on('close', (code, signal) => {
      try {
        const json = JSON.parse(body);
        console.log('Keys:', Object.keys(json));
        if (json.data) console.log('Data Keys:', Object.keys(json.data));
        console.log('Sample University:', json.data?.universities?.[0]?.name);
      } catch (e) {
        console.log('Raw body start:', body.substring(0, 100));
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

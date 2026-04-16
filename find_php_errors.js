const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

conn.on('ready', () => {
  // Check for error_log in public_html and .logs
  conn.exec('find /home/u615253054/ -name "error_log*" -mtime -1 2>/dev/null | xargs tail -n 10', (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('data', d => out += d.toString());
    stream.on('close', () => {
        console.log(out.trim());
        conn.end();
    });
  });
}).connect(config);

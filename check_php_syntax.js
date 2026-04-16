const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

conn.on('ready', () => {
  // Check index.php for syntax errors
  conn.exec('php -l /home/u615253054/domains/way2vidyalaya.in/public_html/index.php && echo "---" && cat /home/u615253054/domains/way2vidyalaya.in/public_html/index.php', (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('data', d => out += d.toString());
    stream.on('close', () => {
        console.log(out.trim());
        conn.end();
    });
  });
}).connect(config);

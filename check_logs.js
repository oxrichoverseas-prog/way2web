const { Client } = require('ssh2');
const conn = new Client();
const config = { host: '193.168.193.175', port: 65002, username: 'u615253054', password: 'Softurecs@123' };

conn.on('ready', () => {
  conn.exec(`
    echo "--- BACKEND LOG ---"
    cat /home/u615253054/domains/way2vidyalaya.in/public_html/api/backend_startup.log
    echo "--- FRONTEND LOG ---"
    cat /home/u615253054/domains/way2vidyalaya.in/public_html/frontend_startup.log
    echo "--- NODE VERSION ---"
    node -v
    which node
  `, (err, stream) => {
    let out = '';
    stream.on('data', d => out += d);
    stream.on('close', () => { console.log(out); conn.end(); });
  });
}).connect(config);

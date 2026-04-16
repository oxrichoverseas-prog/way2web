const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

conn.on('ready', () => {
  console.log('SSH Ready');
  conn.exec(`
    echo "--- FRONTEND LOG ---"
    tail -n 50 /home/u615253054/domains/way2vidyalaya.in/public_html/frontend_final.log
    echo "--- BACKEND LOG ---"
    tail -n 50 /home/u615253054/domains/way2vidyalaya.in/public_html/api/backend_final.log
  `, (err, stream) => {
    if (err) throw err;
    stream.on('data', d => process.stdout.write(d));
    stream.on('close', () => {
      conn.end();
    });
  });
}).connect(config);

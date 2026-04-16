const Client = require('ssh2').Client;
const fs = require('fs');

function executeCommand(conn, cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let data = '';
      stream.on('close', (code, signal) => {
        resolve(data);
      }).on('data', (chunk) => {
        data += chunk;
      }).stderr.on('data', (errData) => {
        data += errData;
      });
    });
  });
}

const conn = new Client();
conn.on('ready', async () => {
  let output = '';
  try {
    let pm2Logs = await executeCommand(conn, 'cat ~/.pm2/logs/w2v-backend-error.log | tail -n 50');
    output += '--- BACKEND ERROR LOGS ---\n' + pm2Logs.trim() + '\n';
    
    let pm2Out = await executeCommand(conn, 'cat ~/.pm2/logs/w2v-backend-out.log | tail -n 50');
    output += '--- BACKEND OUT LOGS ---\n' + pm2Out.trim() + '\n';

    let nginxConf = await executeCommand(conn, 'cat /www/server/panel/vhost/nginx/way2vidyalaya.in.conf');
    output += '--- NGINX CONF ---\n' + nginxConf.trim() + '\n';

    fs.writeFileSync('vps_output_utf8.txt', output, 'utf8');

    conn.end();
  } catch(e) {
    console.error(e);
    conn.end();
  }
}).connect({
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
});

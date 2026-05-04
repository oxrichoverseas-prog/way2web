const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();
conn.on('ready', () => {
  conn.sftp((err, sftp) => {
    if (err) throw err;
    console.log('Connected via SFTP');
    
    console.log('Uploading package.json...');
    sftp.fastPut('frontend/package.json', '/www/wwwroot/way2vidyalaya.in/frontend/package.json', (err) => {
      if (err) throw err;
      
      console.log('Running npm install on VPS...');
      const cmds = `
        cd /www/wwwroot/way2vidyalaya.in/frontend
        rm -rf node_modules
        export PATH=/www/server/nodejs/v22.19.0/bin:$PATH
        npm install --force
        npm run build
        pm2 restart w2v-frontend --update-env
      `;
      
      conn.exec(cmds, (err, stream) => {
        if (err) throw err;
        stream.on('close', () => {
           console.log('Done!');
           conn.end();
        }).on('data', (data) => {
           process.stdout.write(data);
        });
      });
    });
  });
}).connect({
  host: '193.203.162.239',
  port: 22,
  username: 'root',
  password: 'Softurecs@123'
});

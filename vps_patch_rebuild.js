const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();
conn.on('ready', () => {
  conn.sftp((err, sftp) => {
    if (err) throw err;
    console.log('Connected via SFTP');
    
    console.log('Uploading api.ts...');
    sftp.fastPut('frontend/src/lib/api.ts', '/www/wwwroot/way2vidyalaya.in/frontend/src/lib/api.ts', (err) => {
      if (err) throw err;
      
      console.log('Rebuilding on VPS...');
      const cmds = `
        cd /www/wwwroot/way2vidyalaya.in/frontend
        export PATH=/www/server/nodejs/v22.19.0/bin:$PATH
        export NEXT_PUBLIC_API_URL=/api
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

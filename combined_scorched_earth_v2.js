const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();
conn.on('ready', () => {
  conn.sftp((err, sftp) => {
    if (err) throw err;
    console.log('Connected via SFTP');
    
    console.log('Uploading frontend.zip...');
    sftp.fastPut('frontend.zip', '/www/wwwroot/way2vidyalaya.in/frontend_ultra.zip', (err) => {
      if (err) throw err;
      
      console.log('Executing Scorched Earth (with node_modules rescue) on server...');
      const cmds = `
        pm2 delete w2v-frontend
        cd /www/wwwroot/way2vidyalaya.in
        # Find the latest old frontend folder
        OLD_FOLDER=$(ls -td frontend_old_* | head -n 1)
        echo "Rescuing node_modules from $OLD_FOLDER"
        
        mv frontend frontend_last_backup
        mkdir frontend
        unzip -o frontend_ultra.zip -d frontend
        cp -r $OLD_FOLDER/node_modules frontend/
        
        cd frontend
        rm -rf .next
        rm -rf node_modules/.cache
        chmod -R +x node_modules/.bin/
        export PATH=/www/server/nodejs/v22.19.0/bin:$PATH
        export NEXT_PUBLIC_API_URL=/api
        npm run build
        pm2 start npm --name w2v-frontend -- run start
        rm ../frontend_ultra.zip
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

const { Client } = require('ssh2');
const fs = require('fs');
const path = require('path');

const conn = new Client();
conn.on('ready', () => {
  console.log('SSH connection ready, opening SFTP...');
  conn.sftp((err, sftp) => {
    if (err) throw err;
    
    const localFile = path.join(__dirname, 'src/models/MasterApplication.js');
    const remoteFile = '/www/wwwroot/way2vidyalaya.in/backend/src/models/MasterApplication.js';
    
    console.log('Uploading MasterApplication.js...');
    sftp.fastPut(localFile, remoteFile, {}, (err) => {
      if (err) throw err;
      console.log('Upload successful. Executing SQL alter...');
      
      const alterScript = `
        const { sequelize } = require('./src/config/database');
        (async () => {
          try {
            await sequelize.query('ALTER TABLE master_applications MODIFY student_id CHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;');
            console.log("Successfully altered master_applications student_id to UUID!");
          } catch(e) {
            console.error("Alter Error:", e);
          }
          process.exit(0);
        })();
      `;
      
      const localScript = path.join(__dirname, 'alter_db.js');
      fs.writeFileSync(localScript, alterScript);
      
      sftp.fastPut(localScript, '/www/wwwroot/way2vidyalaya.in/backend/alter_db.js', {}, (err) => {
         if (err) throw err;
         conn.exec('cd /www/wwwroot/way2vidyalaya.in/backend && node alter_db.js && pm2 restart w2v-backend', (err, stream) => {
           if (err) throw err;
           stream.on('close', (code, signal) => {
             console.log('Done with DB fix and PM2 restart!');
             conn.end();
           }).on('data', (data) => process.stdout.write(data)).stderr.on('data', data => process.stderr.write(data));
         });
      });
    });
  });
}).connect({
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
});

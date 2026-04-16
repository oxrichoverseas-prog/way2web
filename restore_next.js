const { Client } = require('ssh2');
const fs = require('fs');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const conn = new Client();
const remotePath = '/home/u615253054/domains/way2vidyalaya.in/public_html';

conn.on('ready', () => {
  conn.sftp((err, sftp) => {
    if (err) throw err;
    console.log('SFTP ready. Uploading next_full.zip...');
    
    sftp.fastPut('next_full.zip', `${remotePath}/next_full.zip`, (err) => {
      if (err) throw err;
      console.log('next_full.zip uploaded. Extracting...');

      conn.exec(`cd ${remotePath} && rm -rf .next && unzip -o next_full.zip -d .next && rm next_full.zip`, (err, stream) => {
        if (err) throw err;
        stream.on('close', () => {
          console.log('.next folder restored. Restarting Node...');
          conn.exec('pkill -u u615253054 node || true', () => {
            console.log('Processes killed. User should refresh.');
            conn.end();
          });
        });
      });
    });
  });
}).on('error', console.error).connect(config);

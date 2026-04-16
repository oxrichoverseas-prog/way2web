const { Client } = require('ssh2');
const fs = require('fs');
const path = require('path');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const localDir = 'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/backend/uploads';
const remoteDir = '/www/wwwroot/way2vidyalaya.in/backend/uploads';

const conn = new Client();
conn.on('ready', () => {
    console.log('SSH Connected');
    conn.sftp((err, sftp) => {
        if (err) throw err;

        const subdirs = ['university-logos', 'gallery', 'documents', 'master-applications'];
        
        async function syncDir(dirName) {
            const localPath = path.join(localDir, dirName);
            const remotePath = path.join(remoteDir, dirName).replace(/\\/g, '/');
            
            console.log(`Syncing ${dirName}...`);
            
            // Create remote dir if not exists
            try {
                await new Promise((resolve) => sftp.mkdir(remotePath, () => resolve()));
            } catch (e) {}

            const files = fs.readdirSync(localPath);
            for (const file of files) {
                const lp = path.join(localPath, file);
                const rp = path.join(remotePath, file).replace(/\\/g, '/');
                
                if (fs.statSync(lp).isFile()) {
                    await new Promise((resolve, reject) => {
                        sftp.fastPut(lp, rp, (err) => {
                            if (err) {
                                console.error(`Error uploading ${file}:`, err);
                                resolve(); // continue anyway
                            } else {
                                resolve();
                            }
                        });
                    });
                }
            }
            console.log(`Finished ${dirName}`);
        }

        (async () => {
            try {
                // Ensure base uploads dir exists
                try { await new Promise(r => sftp.mkdir(remoteDir, () => r())); } catch(e) {}
                
                for (const d of subdirs) {
                    await syncDir(d);
                }
                console.log('All uploads synced!');
            } catch (e) {
                console.error('Sync failed:', e);
            } finally {
                conn.end();
            }
        })();
    });
}).on('error', err => console.error('Connection error:', err)).connect(config);

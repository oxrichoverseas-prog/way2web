const fs = require('fs');
const { Client } = require('ssh2');

const conn = new Client();

conn.on('ready', () => {
    console.log('SSH connection ready. Ensuring remote directories...');
    
    conn.exec('mkdir -p /www/wwwroot/way2vidyalaya.in/frontend/src/app && mkdir -p /www/wwwroot/way2vidyalaya.in/frontend/src/components/layout', (err, s) => {
        s.on('close', () => {
             console.log('Uploading page.tsx...');
             const p = fs.readFileSync('e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/src/app/page.tsx', 'base64');
             conn.exec('echo "' + p + '" | base64 -d > /www/wwwroot/way2vidyalaya.in/frontend/src/app/page.tsx', (err, s1) => {
                 s1.on('close', () => {
                      console.log('Uploading Navbar.tsx...');
                      const n = fs.readFileSync('e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/src/components/layout/Navbar.tsx', 'base64');
                      conn.exec('echo "' + n + '" | base64 -d > /www/wwwroot/way2vidyalaya.in/frontend/src/components/layout/Navbar.tsx', (err, s2) => {
                           s2.on('close', () => {
                                console.log('Uploading globals.css...');
                                const g = fs.readFileSync('e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/src/app/globals.css', 'base64');
                                conn.exec('echo "' + g + '" | base64 -d > /www/wwwroot/way2vidyalaya.in/frontend/src/app/globals.css', (err, s3) => {
                                     s3.on('close', () => {
                                          console.log('Starting native npm run build && pm2 restart w2v-frontend ...');
                                          conn.exec('cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build && pm2 restart w2v-frontend', (err, s4) => {
                                               s4.on('data', d => process.stdout.write(d))
                                                 .on('close', () => {
                                                     console.log('Native build complete! Updating permissions...');
                                                     conn.exec('chown -R www:www /www/wwwroot/way2vidyalaya.in/frontend/.next', (err, s5) => {
                                                          s5.on('close', () => conn.end());
                                                     });
                                                 });
                                          });
                                     });
                                });
                           });
                      });
                 });
             });
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});

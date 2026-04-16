const { Client } = require('ssh2');
const fs = require('fs');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
  console.log('Connected!');
  
  // Step 1: Delete prerender files
  conn.exec('find /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.next/server/app -name "*.html" -delete -print && find /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.next/server/app -name "*.rsc" -delete -print && find /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.next/server/app -name "*.body" -delete -print', (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('close', () => {
      console.log('Deleted prerender files:', out || 'none');
      
      // Step 2: Stop and start PM2
      conn.exec('pm2 stop w2v-frontend && sleep 1 && pm2 start w2v-frontend && sleep 4 && curl -s -I https://way2vidyalaya.in/universities | head -15', (err2, s2) => {
        if (err2) throw err2;
        let out2 = '';
        s2.on('close', () => {
          console.log('After restart headers:', out2);
          fs.writeFileSync('prerender_result.txt', out + '\n---\n' + out2);
          conn.end();
        }).on('data', d => out2 += d).stderr.on('data', d => out2 += d);
      });
    }).on('data', d => out += d);
  });
}).connect(config);

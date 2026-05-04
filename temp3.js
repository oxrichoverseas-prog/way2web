const { Client } = require('ssh2'); 
const conn = new Client(); 
conn.on('ready', () => { 
  conn.exec('cat /root/.pm2/dump.pm2 | grep -A 5 -B 5 \"w2v-frontend\"', (err, stream) => { 
    if(err) throw err; 
    let out = '';
    stream.on('data', d => out += d);
    stream.on('close', () => { console.log(out); conn.end(); });
  }); 
}).connect({host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx'});

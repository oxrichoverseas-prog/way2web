const { Client } = require('ssh2'); 
const conn = new Client(); 
conn.on('ready', () => { 
  conn.exec('grep lg:grid-cols-1 /www/wwwroot/way2vidyalaya.in/frontend/src/app/page.tsx', (err, stream) => { 
    if(err) throw err; 
    stream.on('data', d => process.stdout.write(d)).on('close', () => conn.end()); 
  }); 
}).connect({host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx'});

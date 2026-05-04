const { Client } = require('ssh2'); 
const conn = new Client(); 
conn.on('ready', () => { 
  conn.exec('grep "Explore Universities" /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.next/server/app/page.html', (err, stream) => { 
    if(err) throw err; 
    let out = '';
    stream.on('data', d => out += d);
    stream.on('close', () => { console.log(out.includes('lg:grid-cols-1') ? "NEW HTML" : "OLD HTML"); conn.end(); });
  }); 
}).connect({host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx'});

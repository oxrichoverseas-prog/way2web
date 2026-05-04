const { Client } = require('ssh2'); 
const conn = new Client(); 
conn.on('ready', () => { 
  conn.exec('cat /www/wwwroot/way2vidyalaya.in/frontend/.next/server/app/page.html', (err, stream) => { 
    if(err) throw err; 
    let out = '';
    stream.on('data', d => out += d);
    stream.on('close', () => { 
      const t = out;
      console.log(t.substring(Math.max(0, t.indexOf('Explore Universities')-200), t.indexOf('Explore Universities')+100));
      conn.end(); 
    });
  }); 
}).connect({host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx'});

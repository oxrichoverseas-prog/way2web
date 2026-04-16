const { Client } = require('ssh2');
const conn = new Client();
const config = { host: '193.168.193.175', port: 65002, username: 'u615253054', password: 'Softurecs@123' };

const remoteRoot = '/home/u615253054/domains/way2vidyalaya.in';

conn.on('ready', () => {
  conn.exec(`
    find /home/u615253054 -type d -name "lscache" -exec rm -rf {}/* \\;
    rm -rf /home/u615253054/.litespeed_cache/* || true
    echo "Files in public_html that might control caching:"
    cat ${remoteRoot}/public_html/.htaccess || true
  `, (err, stream) => {
    let out = '';
    stream.on('data', d => out += d);
    stream.stderr.on('data', d => out += d);
    stream.on('close', () => { console.log(out || 'NO CACHE DIRS FOUND'); conn.end(); });
  });
}).connect(config);

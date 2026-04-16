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
  conn.exec('mysql -u way2db -pway2db way2db -e "SELECT name, is_active FROM universities;"', (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('close', () => {
      fs.writeFileSync('db_output.txt', out);
      console.log('Saved to db_output.txt');
      conn.end();
    }).on('data', d => out += d).stderr.on('data', d => out += d);
  });
}).connect(config);

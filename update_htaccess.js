const { Client } = require('ssh2');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const conn = new Client();

conn.on('ready', () => {
  const content = `PassengerEnabled on
PassengerAppRoot /home/u615253054/domains/way2vidyalaya.in/public_html
PassengerAppType node
PassengerStartupFile server.js`;
  
  conn.exec(`echo "${content}" > /home/u615253054/domains/way2vidyalaya.in/public_html/.htaccess`, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => {
      console.log('.htaccess updated.');
      conn.end();
    });
  });
}).on('error', console.error).connect(config);

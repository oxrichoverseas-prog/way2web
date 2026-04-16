const { Client } = require('ssh2');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'REzcDHbz#U$_8q3'
};

const conn = new Client();
const base = '/home/u615253054/domains/way2vidyalaya.in/public_html';

async function runCommand(cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let output = '';
      stream.on('close', (code) => resolve(output.trim()));
      stream.on('data', (data) => { output += data; });
      stream.stderr.on('data', (data) => { output += data; });
    });
  });
}

conn.on('ready', async () => {
  console.log('Connected.');
  try {
    console.log('Creating .htaccess for Node.js/Passenger...');
    const htaccess = `
DirectoryIndex server.js
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^(.*)$ server.js [QSA,L]
    `;
    // In some Hostinger environments, you might need:
    // PassengerEnabled on
    // PassengerAppRoot /home/u615253054/domains/way2vidyalaya.in/public_html
    // PassengerAppType node
    // PassengerStartupFile server.js

    await runCommand(`echo "${htaccess}" > ${base}/.htaccess`);
    console.log('.htaccess created.');

    // Also create a test index.php to see if Apache is working correctly
    await runCommand(`echo "<?php echo 'Apache is working correctly. Checking for Node.js...'; ?>" > ${base}/test.php`);
    console.log('test.php created.');

  } catch (e) {
    console.error(e);
  } finally {
    conn.end();
  }
}).on('error', console.error).connect(config);

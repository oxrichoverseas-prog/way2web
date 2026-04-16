const { Client } = require('ssh2');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'REzcDHbz#U$_8q3'
};

const conn = new Client();

function runCommand(cmd) {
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
  console.log('Connected to SSH.');
  try {
    console.log('--- Home Directory Content ---');
    console.log(await runCommand('ls -la /home/u615253054'));

    console.log('--- Domain Directory Content ---');
    console.log(await runCommand('ls -la /home/u615253054/domains/way2vidyalaya.in'));

    console.log('--- Public HTML Content ---');
    console.log(await runCommand('ls -la /home/u615253054/domains/way2vidyalaya.in/public_html'));

    console.log('--- Fixing Deployment Placement ---');
    // If frontend is in domains/way2vidyalaya.in/frontend, move its content to public_html or maintain the structure
    // But for Next.js standalone, it's better to keep it in a directory and use Node.js selector.
    // However, for the user to "see" it and for standard Apache to handle it (if node is not active), 
    // we can put a proxy .htaccess in public_html.

    console.log('Checking if we can move frontend to public_html...');
    // Next.js standalone deployment usually has:
    // .next/
    // node_modules/
    // package.json
    // public/
    // server.js
    
    // I will try to place a dummy index.html in public_html to see if it shows up in their browser.
    await runCommand('echo "<h1>Way2Vidyalaya Deployment in Progress</h1>" > /home/u615253054/domains/way2vidyalaya.in/public_html/index.html');
    console.log('Created index.html in public_html');

  } catch (e) {
    console.error('Error:', e);
  } finally {
    conn.end();
  }
}).on('error', (err) => {
  console.error('SSH Error:', err);
}).connect(config);

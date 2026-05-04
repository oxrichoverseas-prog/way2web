const { Client } = require('ssh2');

const VPS = { 
  host: '193.203.162.239', 
  port: 22, 
  username: 'root', 
  password: '&BZaGNNV1Qukv)Gr.Tz2' 
};

async function run() {
  console.log('🛠️ Fixing MySQL User and Permissions...');
  const conn = new Client();
  try {
    await new Promise((resolve, reject) => {
      conn.on('ready', () => {
        const sql = [
          "CREATE USER IF NOT EXISTS 'u615253054_way2'@'localhost' IDENTIFIED BY 'REzcDHbz#U$_8q3';",
          "GRANT ALL PRIVILEGES ON u615253054_way2.* TO 'u615253054_way2'@'localhost';",
          "FLUSH PRIVILEGES;"
        ].join(' ');

        const cmds = `mysql -u root -p"8c49d86b279f9435" -e "${sql}"`;

        conn.exec(cmds, (err, stream) => {
          if (err) return reject(err);
          stream.on('close', resolve).on('data', d => process.stdout.write(d)).stderr.on('data', d => process.stderr.write(d));
        });
      }).on('error', reject).connect(VPS);
    });
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    conn.end();
  }
}

run();

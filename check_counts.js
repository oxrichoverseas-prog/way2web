const { Client } = require('ssh2');

const VPS = { 
  host: '193.203.162.239', 
  port: 22, 
  username: 'root', 
  password: '&BZaGNNV1Qukv)Gr.Tz2' 
};

async function run() {
  console.log('🔍 Checking Live Database Counts...');
  const conn = new Client();
  try {
    await new Promise((resolve, reject) => {
      conn.on('ready', () => {
        const cmds = 'mysql -u root -p"8c49d86b279f9435" -e "USE u615253054_way2; SELECT COUNT(*) FROM universities; SELECT COUNT(*) FROM students;"';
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

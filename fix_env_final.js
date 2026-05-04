const { Client } = require('ssh2');

const VPS = { 
  host: '193.203.162.239', 
  port: 22, 
  username: 'root', 
  password: '&BZaGNNV1Qukv)Gr.Tz2' 
};

async function run() {
  console.log('🛠️ Fixing .env PORT and DB_PORT...');
  const conn = new Client();
  try {
    await new Promise((resolve, reject) => {
      conn.on('ready', () => {
        const envContent = [
          'PORT=5000',
          'NODE_ENV=production',
          'DB_HOST=localhost',
          'DB_PORT=3306',
          'DB_NAME="u615253054_way2"',
          'DB_USER="u615253054_way2"',
          'DB_PASSWORD="REzcDHbz#U$_8q3"',
          'DB_DIALECT=mysql',
          'JWT_SECRET="way2vidyalaya_jwt_secret_2024"',
          'JWT_EXPIRES_IN=7d',
          'UPLOAD_PATH=./uploads',
          'MAX_FILE_SIZE=10485760',
          'FRONTEND_URL="https://way2vidyalaya.in"'
        ].join('\n');

        const cmds = [
          `echo '${envContent}' > /www/wwwroot/way2vidyalaya.in/backend/.env`,
          'export PATH=/www/server/nodejs/v22.19.0/bin:$PATH',
          'pm2 restart w2v-backend --update-env',
          'echo "✅ .env fixed and backend restarted."'
        ].join(' && ');

        conn.exec(cmds, (err, stream) => {
          if (err) return reject(err);
          stream.on('close', resolve).on('data', d => process.stdout.write(d));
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

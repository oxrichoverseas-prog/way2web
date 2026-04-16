const { Client } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
  console.log('✅ SSH connected, setting up server structure...');
  
  const cmd = `
    cd /www/wwwroot/way2vidyalaya.in &&
    
    # Check if the nested folder exists (from the manual unzip)
    if [ -d "way2vidyalaya.in/backend" ]; then
        echo "Moving files from nested unzipped folder..."
        rm -rf backend frontend ecosystem.config.js
        mv way2vidyalaya.in/* .
        rm -rf way2vidyalaya.in deploy_way2vidyalaya.zip
    fi

    echo "Installing backend dependencies..."
    cd /www/wwwroot/way2vidyalaya.in/backend &&
    npm install --production &&
    
    echo "Installing frontend dependencies..."
    cd /www/wwwroot/way2vidyalaya.in/frontend &&
    npm install --production &&
    
    echo "Starting PM2..."
    cd /www/wwwroot/way2vidyalaya.in &&
    pm2 stop all 2>/dev/null || true
    pm2 delete all 2>/dev/null || true
    pm2 start ecosystem.config.js &&
    pm2 save
  `;
  
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code, signal) => {
      console.log('✅ Setup finished with code ' + code);
      conn.end();
    }).on('data', (data) => {
      process.stdout.write(data);
    }).stderr.on('data', (data) => {
      process.stderr.write(data);
    });
  });
}).connect(config);

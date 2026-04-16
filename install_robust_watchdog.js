const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

conn.on('ready', () => {
  console.log('SSH Ready');
  const setupCmd = `
    cat << 'EOF' > /home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh
#!/bin/bash

NODE_PATH=/opt/alt/alt-nodejs22/root/usr/bin/node
PUBLIC_HTML=/home/u615253054/domains/way2vidyalaya.in/public_html

# Function to check if port is listening using python3
check_port() {
    python3 -c "import socket; s = socket.socket(socket.AF_INET, socket.SOCK_STREAM); s.settimeout(2); exit(0 if s.connect_ex(('127.0.0.1', \$1)) == 0 else 1)"
}

# Check Backend on 5005
if ! check_port 5005; then
    echo "\$(date): Backend down (Port 5005). Restarting..." >> \$PUBLIC_HTML/watchdog.log
    cd \$PUBLIC_HTML/api
    PORT=5005 NODE_ENV=production nohup \$NODE_PATH src/server.js >> \$PUBLIC_HTML/api/backend_final.log 2>&1 &
fi

# Check Frontend on 3001
if ! check_port 3001; then
    echo "\$(date): Frontend down (Port 3001). Restarting..." >> \$PUBLIC_HTML/watchdog.log
    cd \$PUBLIC_HTML
    PORT=3001 HOSTNAME=127.0.0.1 NODE_ENV=production nohup \$NODE_PATH server.js >> \$PUBLIC_HTML/frontend_final.log 2>&1 &
fi
EOF

    chmod +x /home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh
    
    echo "Updating CRONTAB..."
    (crontab -l 2>/dev/null; echo "* * * * * /home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh") | sort -u | crontab -
    
    echo "Nuking all node processes for a clean start..."
    pkill -u u615253054 node || true
    sleep 2
    
    echo "Running watchdog manually to start processes..."
    /home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh
    
    echo "CRONTAB LIST:"
    crontab -l
  `;
  conn.exec(setupCmd, (err, stream) => {
    if (err) throw err;
    stream.on('data', d => process.stdout.write(d));
    stream.on('close', () => conn.end());
  });
}).connect(config);

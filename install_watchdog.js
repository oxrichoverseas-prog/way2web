const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const watchdogScript = `
#!/bin/bash

NODE_PATH=/opt/alt/alt-nodejs22/root/usr/bin/node
PUBLIC_HTML=/home/u615253054/domains/way2vidyalaya.in/public_html

# Check Backend on 5005
if ! netstat -tnlp | grep -q ":5005 "; then
    echo "$(date): Backend down. Starting..." >> $PUBLIC_HTML/watchdog.log
    cd $PUBLIC_HTML/api
    PORT=5005 NODE_ENV=production nohup $NODE_PATH src/server.js >> $PUBLIC_HTML/api/backend_final.log 2>&1 &
fi

# Check Frontend on 3000
if ! netstat -tnlp | grep -q ":3000 "; then
    echo "$(date): Frontend down. Starting..." >> $PUBLIC_HTML/watchdog.log
    cd $PUBLIC_HTML
    PORT=3000 HOSTNAME=127.0.0.1 NODE_ENV=production nohup $NODE_PATH server.js >> $PUBLIC_HTML/frontend_final.log 2>&1 &
fi
`;

conn.on('ready', () => {
  console.log('SSH Ready');
  // 1. Create watchdog script
  conn.exec(`cat > /home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh << 'EOF'
${watchdogScript}
EOF
chmod +x /home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh
`, (err, stream) => {
    stream.on('close', () => {
      console.log('Watchdog script created.');
      // 2. Add to crontab - run every minute
      conn.exec(`(crontab -l 2>/dev/null; echo "* * * * * /home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh") | crontab -`, (err2, stream2) => {
        stream2.on('close', () => {
          console.log('Crontab updated.');
          // 3. Run it once immediately
          conn.exec(`/home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh`, (err3, stream3) => {
            stream3.on('close', () => {
              console.log('Initial watchdog run completed.');
              conn.end();
            });
          });
        });
      });
    });
  });
}).connect(config);

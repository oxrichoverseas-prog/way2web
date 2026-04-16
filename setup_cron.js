const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();

const commands = [
  // 1. Ensure pm2 saves the current processes and runs on startup
  'pm2 save 2>&1',
  'pm2 startup | grep -v "PM2" 2>&1', // Just to trigger/check startup config
  
  // 2. Create a solid bash script to ping the backend and restart if it's dead
  `cat << 'EOF' > /root/keep_backend_alive.sh
#!/bin/bash
# Check if backend responds
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:5000/api/universities?limit=1)

if [ "$HTTP_CODE" -ne 200 ] && [ "$HTTP_CODE" -ne 304 ] && [ "$HTTP_CODE" -ne 404 ]; then
    echo "$(date): Backend seems down (HTTP $HTTP_CODE). Restarting w2v-backend..." >> /root/backend_monitor.log
    # Attempt to restart via pm2
    /usr/local/bin/pm2 restart w2v-backend >> /root/backend_monitor.log 2>&1
    
    # Check if frontend is also down, might as well restart it
    /usr/local/bin/pm2 restart w2v-frontend >> /root/backend_monitor.log 2>&1
fi
EOF`,
  
  // 3. Make it executable
  'chmod +x /root/keep_backend_alive.sh',
  
  // 4. Add to crontab to run every minute
  // We'll create a temporary cron file, add our cron job if it doesn't exist, and load it into crontab
  `crontab -l > /tmp/mycron 2>/dev/null || true`,
  `grep -q "keep_backend_alive.sh" /tmp/mycron || echo "* * * * * /root/keep_backend_alive.sh" >> /tmp/mycron`,
  `crontab /tmp/mycron`,
  `rm /tmp/mycron`,
  
  // 5. Verify the cronjob is installed
  'crontab -l 2>&1'
];

function runCommand(conn, cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let output = '';
      stream.on('close', () => resolve(output.trim()));
      stream.on('data', (data) => { output += data; });
      stream.stderr.on('data', (data) => { output += data; });
    });
  });
}

conn.on('ready', async () => {
  let results = '';
  for (const cmd of commands) {
    results += `\n>>> ${cmd}\n`;
    try {
      const result = await runCommand(conn, cmd);
      results += result + '\n';
    } catch (e) {
      results += 'ERROR: ' + e.message + '\n';
    }
  }
  fs.writeFileSync('setup_cron.txt', results);
  console.log('Done!');
  conn.end();
});

conn.connect({
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF',
});

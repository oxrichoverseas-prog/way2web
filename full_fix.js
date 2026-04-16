const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

conn.on('ready', () => {
  console.log('SSH Connected');
  
  const commands = `
echo "=== STEP 1: Current Node processes ==="
ps aux | grep node | grep -v grep || echo "NO NODE PROCESSES RUNNING"

echo ""
echo "=== STEP 2: Check index.php proxy port ==="
grep 'port = ' /home/u615253054/domains/way2vidyalaya.in/public_html/index.php | head -3

echo ""
echo "=== STEP 3: Kill ALL existing node processes ==="
pkill -9 -u u615253054 node 2>/dev/null || true
sleep 3

echo ""
echo "=== STEP 4: Verify ports are free ==="
python3 -c "
import socket
for port in [3001, 5005]:
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(2)
    result = s.connect_ex(('127.0.0.1', port))
    print(f'Port {port}: {\"IN USE\" if result == 0 else \"FREE\"} ')
    s.close()
"

echo ""
echo "=== STEP 5: Start Backend on port 5005 ==="
cd /home/u615253054/domains/way2vidyalaya.in/public_html/api
PORT=5005 NODE_ENV=production nohup /opt/alt/alt-nodejs22/root/usr/bin/node src/server.js > /home/u615253054/domains/way2vidyalaya.in/public_html/api/backend.log 2>&1 &
echo "Backend PID: $!"
sleep 5

echo ""
echo "=== STEP 6: Start Frontend on port 3001 ==="
cd /home/u615253054/domains/way2vidyalaya.in/public_html
PORT=3001 HOSTNAME=127.0.0.1 NODE_ENV=production nohup /opt/alt/alt-nodejs22/root/usr/bin/node server.js > /home/u615253054/domains/way2vidyalaya.in/public_html/frontend.log 2>&1 &
echo "Frontend PID: $!"
sleep 5

echo ""
echo "=== STEP 7: Verify ports are now OPEN ==="
python3 -c "
import socket
for port in [3001, 5005]:
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(2)
    result = s.connect_ex(('127.0.0.1', port))
    print(f'Port {port}: {\"LISTENING\" if result == 0 else \"NOT LISTENING\"}')
    s.close()
"

echo ""
echo "=== STEP 8: Quick curl test ==="
curl -s -o /dev/null -w "Frontend (3001): HTTP %{http_code}\\n" http://127.0.0.1:3001/ 2>/dev/null || echo "Frontend: FAILED"
curl -s -o /dev/null -w "Backend  (5005): HTTP %{http_code}\\n" http://127.0.0.1:5005/api/settings/public 2>/dev/null || echo "Backend: FAILED"

echo ""
echo "=== STEP 9: Verify index.php has correct port ==="
cat /home/u615253054/domains/way2vidyalaya.in/public_html/index.php | head -5

echo ""
echo "=== STEP 10: Install crontab ==="
echo "* * * * * /home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh" | crontab -
echo "Crontab installed:"
crontab -l

echo ""
echo "=== DONE ==="
`;

  conn.exec(commands, (err, stream) => {
    if (err) { console.error('Exec error:', err); conn.end(); return; }
    let output = '';
    stream.on('data', (data) => {
      const str = data.toString();
      output += str;
      process.stdout.write(str);
    });
    stream.stderr.on('data', (data) => {
      process.stderr.write(data);
    });
    stream.on('close', () => {
      console.log('\n\n--- SSH SESSION COMPLETE ---');
      conn.end();
    });
  });
});

conn.on('error', (err) => console.error('Connection error:', err));
conn.connect(config);

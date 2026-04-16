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
  const diagCmd = `
    echo "--- PROCESS LIST (NODE) ---"
    ps aux | grep node | grep -v grep
    
    echo " --- PORT LIST (LISTENERS) ---"
    # Using python to check ports since netstat is restricted
    python3 -c "import socket; 
for port in [3000, 3001, 5005]:
  s = socket.socket(socket.socket(socket.AF_INET, socket.SOCK_STREAM))
  try:
    s.connect(('127.0.0.1', port))
    print(f'Port {port}: OPEN')
  except:
    print(f'Port {port}: CLOSED')
  finally:
    s.close()"
    
    echo "--- LAST 20 LINES OF FRONTEND LOG (3001) ---"
    tail -n 20 /home/u615253054/domains/way2vidyalaya.in/public_html/frontend_3001.log
    
    echo "--- LAST 20 LINES OF BACKEND LOG (5005) ---"
    tail -n 20 /home/u615253054/domains/way2vidyalaya.in/public_html/api/backend_final.log
    
    echo "--- CRONTAB STATUS ---"
    crontab -l || echo "NO CRONTAB"
  `;
  conn.exec(diagCmd, (err, stream) => {
    if (err) throw err;
    stream.on('data', d => process.stdout.write(d));
    stream.on('close', () => conn.end());
  });
}).connect(config);

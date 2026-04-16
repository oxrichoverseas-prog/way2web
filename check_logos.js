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
  const cmd = `
echo "=== .env DB credentials ==="
grep -E "DB_|MYSQL" /home/u615253054/domains/way2vidyalaya.in/public_html/api/.env

echo ""
echo "=== Query via API (curl) ==="
curl -s http://127.0.0.1:5005/api/universities?limit=10 | /opt/alt/alt-nodejs22/root/usr/bin/node -e "
let d = '';
process.stdin.on('data', c => d += c);
process.stdin.on('end', () => {
  const j = JSON.parse(d);
  if (j.data && j.data.universities) {
    j.data.universities.forEach(u => {
      console.log(u.id + ' | ' + u.name + ' | logo: ' + (u.logo || 'NULL'));
    });
  }
});
"
`;
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    stream.on('data', d => process.stdout.write(d));
    stream.stderr.on('data', d => process.stderr.write(d));
    stream.on('close', () => conn.end());
  });
}).connect(config);

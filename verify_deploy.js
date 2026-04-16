const { Client } = require('ssh2');
const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
  const cmd = `
    echo "=== Check static chunks for unsplash ==="
    grep -rl "unsplash" /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.next/static/chunks/ 2>/dev/null | head -5 || echo "NOT IN STANDALONE CHUNKS"
    
    echo ""
    echo "=== Check .next/static for unsplash ==="
    grep -rl "unsplash" /www/wwwroot/way2vidyalaya.in/frontend/.next/static/chunks/ 2>/dev/null | head -5 || echo "NOT IN .next/static CHUNKS"
    
    echo ""
    echo "=== Curl test ==="
    curl -s http://localhost:3000/ | grep -c "unsplash" || echo "0 matches"
    
    echo ""
    echo "=== Public URL test ==="
    curl -sk https://way2vidyalaya.in/ | grep -c "unsplash" || echo "0 matches"
    
    echo ""
    echo "=== Check what _next/static path Nginx serves ==="
    curl -sI http://localhost:3000/_next/static/chunks/db089585db62c7eb.js 2>/dev/null | head -5
    
    echo ""
    echo "=== PM2 uptime ==="
    pm2 jlist | python3 -c "import sys,json; procs=json.load(sys.stdin); [print(f'{p[\"name\"]}: uptime={p[\"pm2_env\"][\"pm_uptime\"]}') for p in procs]" 2>/dev/null || pm2 list
  `;

  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    let data = '';
    stream.on('data', d => data += d.toString());
    stream.stderr.on('data', d => data += d.toString());
    stream.on('close', () => {
      require('fs').writeFileSync('C:/Users/Pavan new/.gemini/antigravity/brain/1dcc8aab-4af9-40ec-b722-73f2c57032fa/deploy_verify.txt', data, 'utf8');
      console.log(data);
      conn.end();
    });
  });
}).connect(config);

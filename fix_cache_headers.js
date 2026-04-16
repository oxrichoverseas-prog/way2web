const { Client } = require('ssh2');
const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
  // Add no-cache headers for HTML pages and restart nginx
  const cmd = `
    # Add cache-control headers to Nginx for the frontend proxy
    # Check if we already have cache-control in the location / block
    grep -q "Cache-Control" /www/server/panel/vhost/nginx/way2vidyalaya.in.conf
    if [ $? -ne 0 ]; then
      # Insert cache-control header inside location / block
      sed -i '/location \\/ {/a\\        add_header Cache-Control "no-cache, no-store, must-revalidate";\\n        add_header Pragma "no-cache";\\n        add_header Expires "0";' /www/server/panel/vhost/nginx/way2vidyalaya.in.conf
      echo "Added no-cache headers to Nginx config"
    else
      echo "Cache-Control headers already exist"
    fi
    
    # Test nginx config
    nginx -t 2>&1
    
    # Reload nginx
    nginx -s reload 2>&1 && echo "Nginx reloaded successfully"
    
    # Also restart PM2 frontend for good measure
    pm2 restart w2v-frontend 2>&1
    
    echo ""
    echo "=== VERIFY: curl with headers ==="
    curl -sI http://localhost:3000/ | head -15
    echo ""
    echo "DONE - Please hard refresh your browser with Ctrl+Shift+R"
  `;
  
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    let data = '';
    stream.on('data', d => { data += d.toString(); });
    stream.stderr.on('data', d => { data += d.toString(); });
    stream.on('close', () => {
      console.log(data);
      conn.end();
    });
  });
}).connect(config);

const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const scriptContent = `
const fs = require("fs");
const path = require("path");
const dir = __dirname;
const nextDir = path.join(dir, ".next");
const buildIdPath = path.join(nextDir, "BUILD_ID");
console.log("CWD:", process.cwd());
console.log("Dir:", dir);
console.log(".next exists:", fs.existsSync(nextDir));
if (fs.existsSync(nextDir)) {
  console.log(".next content:", fs.readdirSync(nextDir));
}
console.log("BUILD_ID exists:", fs.existsSync(buildIdPath));
if (fs.existsSync(buildIdPath)) {
  console.log("BUILD_ID content:", fs.readFileSync(buildIdPath, "utf8"));
}
try {
  const serverJs = fs.readFileSync(path.join(dir, "server.js"), "utf8");
  const nextConfigMatch = serverJs.match(/const nextConfig = (\\{.*?\\})\\n/s);
  if (nextConfigMatch) {
    const nextConfig = JSON.parse(nextConfigMatch[1]);
    console.log("Parsed nextConfig.distDir:", nextConfig.distDir);
  } else {
    console.log("Could not match nextConfig in server.js");
  }
} catch (e) {
  console.log("Failed to parse nextConfig from server.js:", e.message);
}
`;

conn.on('ready', () => {
  console.log('SSH Ready');
  conn.exec(`cat > /home/u615253054/domains/way2vidyalaya.in/public_html/remote_sanity_check.js << 'EOF'
${scriptContent}
EOF
`, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => {
      console.log('Script transferred. Executing...');
      conn.exec('cd /home/u615253054/domains/way2vidyalaya.in/public_html && /opt/alt/alt-nodejs22/root/usr/bin/node remote_sanity_check.js', (e, s) => {
        if (e) throw e;
        s.on('data', d => console.log(d.toString()));
        s.on('close', () => conn.end());
      });
    });
  });
}).connect(config);

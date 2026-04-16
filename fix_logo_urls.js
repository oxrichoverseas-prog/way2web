const { Client } = require('ssh2');
const conn = new Client();

const importScript = [
  "const { Sequelize } = require('sequelize');",
  "const fs = require('fs');",
  "",
  "const envContent = fs.readFileSync(__dirname + '/.env', 'utf8');",
  "const env = {};",
  "envContent.split('\\n').forEach(line => {",
  "  const match = line.match(/^([^#=]+)=(.*)$/);",
  "  if (match) env[match[1].trim()] = match[2].trim();",
  "});",
  "",
  "const seq = new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {",
  "  host: '127.0.0.1',",
  "  port: env.DB_PORT || 3306,",
  "  dialect: 'mysql',",
  "  logging: false",
  "});",
  "",
  "(async () => {",
  "  try {",
  "    await seq.authenticate();",
  "    console.log('DB connected');",
  "",
  "    // Fix logo URLs: replace http://127.0.0.1:5005 with /api prefix or relative path",
  "    const [result] = await seq.query(",
  "      \"UPDATE universities SET logo = REPLACE(logo, 'http://127.0.0.1:5005', '') WHERE logo LIKE '%127.0.0.1%'\"",
  "    );",
  "    console.log('Fixed localhost logo URLs');",
  "",
  "    // Also fix any http://localhost:5005 references",
  "    await seq.query(",
  "      \"UPDATE universities SET logo = REPLACE(logo, 'http://localhost:5005', '') WHERE logo LIKE '%localhost:5005%'\"",
  "    );",
  "",
  "    // Verify",
  "    const [rows] = await seq.query('SELECT name, logo FROM universities WHERE logo IS NOT NULL LIMIT 5');",
  "    console.log('\\nSample logos after fix:');",
  "    rows.forEach(r => console.log('  ' + r.name + ' -> ' + r.logo));",
  "",
  "    const [count] = await seq.query('SELECT COUNT(*) as c FROM universities');",
  "    const [logoCount] = await seq.query('SELECT COUNT(*) as c FROM universities WHERE logo IS NOT NULL');",
  "    console.log('\\nTotal: ' + count[0].c + ' universities, ' + logoCount[0].c + ' with logos');",
  "",
  "    process.exit(0);",
  "  } catch(e) {",
  "    console.error('FATAL:', e.message);",
  "    process.exit(1);",
  "  }",
  "})();",
].join('\n');

conn.on('ready', () => {
  console.log('SSH Connected');
  conn.sftp((err, sftp) => {
    if (err) throw err;
    const rp = '/home/u615253054/domains/way2vidyalaya.in/public_html/api';
    const ss = sftp.createWriteStream(rp + '/fix_logo_urls.js');
    ss.on('close', () => {
      console.log('Script uploaded. Running...');
      conn.exec(`cd ${rp} && /opt/alt/alt-nodejs22/root/usr/bin/node fix_logo_urls.js`, (err, stream) => {
        if (err) throw err;
        stream.on('data', d => process.stdout.write(d));
        stream.stderr.on('data', d => process.stderr.write(d));
        stream.on('close', () => { console.log('\n--- Done ---'); conn.end(); });
      });
    });
    ss.write(importScript);
    ss.end();
  });
}).connect({ host: '193.168.193.175', port: 65002, username: 'u615253054', password: 'Softurecs@123' });

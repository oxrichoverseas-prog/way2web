const { Client } = require('ssh2');
const fs = require('fs');
const path = require('path');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const conn = new Client();
const exportPath = path.join(__dirname, 'export_data.json');
const exportData = JSON.parse(fs.readFileSync(exportPath, 'utf8'));

console.log(`Data: ${exportData.universities.length} universities, ${exportData.courses.length} courses`);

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
  "    // Get actual table columns from MySQL",
  "    const [uniCols] = await seq.query(\"SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = '\" + env.DB_NAME + \"' AND TABLE_NAME = 'universities'\");",
  "    const validUniCols = new Set(uniCols.map(r => r.COLUMN_NAME));",
  "    console.log('Valid university columns: ' + validUniCols.size);",
  "",
  "    const [courseCols] = await seq.query(\"SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = '\" + env.DB_NAME + \"' AND TABLE_NAME = 'courses'\");",
  "    const validCourseCols = new Set(courseCols.map(r => r.COLUMN_NAME));",
  "    console.log('Valid course columns: ' + validCourseCols.size);",
  "",
  "    const data = JSON.parse(fs.readFileSync(__dirname + '/import_data.json', 'utf8'));",
  "    console.log('Universities: ' + data.universities.length);",
  "    console.log('Courses: ' + data.courses.length);",
  "",
  "    await seq.query('SET FOREIGN_KEY_CHECKS = 0');",
  "    await seq.query('DELETE FROM courses');",
  "    await seq.query('DELETE FROM universities');",
  "    console.log('Cleared existing data');",
  "",
  "    let uniCount = 0;",
  "    for (const uni of data.universities) {",
  "      // Only use columns that exist in the MySQL table",
  "      const cols = Object.keys(uni).filter(k => uni[k] !== undefined && validUniCols.has(k));",
  "      const vals = cols.map(k => {",
  "        let v = uni[k];",
  "        if (v === null || v === undefined) return null;",
  "        if (typeof v === 'object') return JSON.stringify(v);",
  "        return v;",
  "      });",
  "      const ph = cols.map(() => '?').join(',');",
  "      const bt = String.fromCharCode(96);",
  "      const cn = cols.map(c => bt + c + bt).join(',');",
  "      try {",
  "        await seq.query('INSERT INTO universities (' + cn + ') VALUES (' + ph + ')', { replacements: vals });",
  "        uniCount++;",
  "        if (uniCount % 20 === 0) console.log('  ...' + uniCount + ' universities');",
  "      } catch(e) {",
  "        console.log('Skip: ' + (uni.name||'?') + ' - ' + e.message.substring(0,100));",
  "      }",
  "    }",
  "    console.log('Imported ' + uniCount + ' universities');",
  "",
  "    let courseCount = 0;",
  "    for (const course of data.courses) {",
  "      const cols = Object.keys(course).filter(k => course[k] !== undefined && validCourseCols.has(k));",
  "      const vals = cols.map(k => {",
  "        let v = course[k];",
  "        if (v === null || v === undefined) return null;",
  "        if (typeof v === 'object') return JSON.stringify(v);",
  "        return v;",
  "      });",
  "      const ph = cols.map(() => '?').join(',');",
  "      const bt = String.fromCharCode(96);",
  "      const cn = cols.map(c => bt + c + bt).join(',');",
  "      try {",
  "        await seq.query('INSERT INTO courses (' + cn + ') VALUES (' + ph + ')', { replacements: vals });",
  "        courseCount++;",
  "        if (courseCount % 100 === 0) console.log('  ...' + courseCount + ' courses');",
  "      } catch(e) {",
  "        if (!e.message.includes('Duplicate')) console.log('Skip course: ' + (course.name||'?') + ' - ' + e.message.substring(0,80));",
  "      }",
  "    }",
  "    console.log('Imported ' + courseCount + ' courses');",
  "",
  "    await seq.query('SET FOREIGN_KEY_CHECKS = 1');",
  "",
  "    const [u] = await seq.query('SELECT COUNT(*) as count FROM universities');",
  "    const [c] = await seq.query('SELECT COUNT(*) as count FROM courses');",
  "    console.log('\\nFinal: ' + u[0].count + ' universities, ' + c[0].count + ' courses');",
  "",
  "    process.exit(0);",
  "  } catch(e) {",
  "    console.error('FATAL:', e.message);",
  "    process.exit(1);",
  "  }",
  "})();",
].join('\n');

conn.on('ready', () => {
  console.log('SSH Connected. Uploading...');
  conn.sftp((err, sftp) => {
    if (err) throw err;
    const rp = '/home/u615253054/domains/way2vidyalaya.in/public_html/api';
    
    const ds = sftp.createWriteStream(rp + '/import_data.json');
    ds.on('close', () => {
      console.log('JSON uploaded');
      const ss = sftp.createWriteStream(rp + '/import_run.js');
      ss.on('close', () => {
        console.log('Script uploaded. Running import...');
        conn.exec(`cd ${rp} && /opt/alt/alt-nodejs22/root/usr/bin/node import_run.js`, (err, stream) => {
          if (err) throw err;
          stream.on('data', d => process.stdout.write(d));
          stream.stderr.on('data', d => process.stderr.write(d));
          stream.on('close', () => { console.log('\n--- Done ---'); conn.end(); });
        });
      });
      ss.write(importScript);
      ss.end();
    });
    ds.write(fs.readFileSync(exportPath, 'utf8'));
    ds.end();
  });
}).connect(config);

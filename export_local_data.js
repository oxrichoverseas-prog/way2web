const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function exportLocal() {
  console.log('Connecting to local MySQL (XAMPP)...');
  const conn = await mysql.createConnection({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: '',
    database: 'way2vidyalaya'
  });

  console.log('Connected! Fetching universities...');
  const [universities] = await conn.query('SELECT * FROM universities');
  console.log(`Found ${universities.length} universities`);

  console.log('Fetching courses...');
  const [courses] = await conn.query('SELECT * FROM courses');
  console.log(`Found ${courses.length} courses`);

  const exportData = { universities, courses };
  const outPath = path.join(__dirname, 'export_data.json');
  fs.writeFileSync(outPath, JSON.stringify(exportData, null, 2));
  console.log(`Exported to ${outPath} (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);

  await conn.end();
}

exportLocal().catch(e => { console.error('Error:', e.message); process.exit(1); });

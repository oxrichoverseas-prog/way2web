// Use the project's own Sequelize config to read from SQLite
const { connectDB, sequelize } = require('./src/config/database');
const fs = require('fs');
const path = require('path');

async function exportData() {
  await connectDB();
  console.log('Connected to local database');

  const [universities] = await sequelize.query('SELECT * FROM universities');
  console.log(`Found ${universities.length} universities`);

  const [courses] = await sequelize.query('SELECT * FROM courses');
  console.log(`Found ${courses.length} courses`);

  const exportData = { universities, courses };
  const outPath = path.join(__dirname, '..', 'export_data.json');
  fs.writeFileSync(outPath, JSON.stringify(exportData, null, 2));
  const sizeKB = (fs.statSync(outPath).size / 1024).toFixed(1);
  console.log(`Exported to export_data.json (${sizeKB} KB)`);

  process.exit(0);
}

exportData().catch(e => { console.error('Error:', e.message); process.exit(1); });

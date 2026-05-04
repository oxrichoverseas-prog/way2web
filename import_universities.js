const { Sequelize } = require('sequelize');
const fs = require('fs');

const sequelize = new Sequelize('u615253054_way2', 'root', '8c49d86b279f9435', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false
});

function cleanDate(val) {
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val)) {
    return val.replace(/\.\d+/, '').replace(/\s*\+\d{2}:\d{2}$/, '').replace('T', ' ').replace('Z', '');
  }
  return val;
}

async function importUniversities() {
  console.log('🚀 Debugging Universities Import...');
  const data = JSON.parse(fs.readFileSync('./data_export.json', 'utf8'));
  const rows = data.universities;

  try {
    await sequelize.authenticate();
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');

    const columns = Object.keys(rows[0]);
    const placeholders = columns.map(() => '?').join(',');

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const values = columns.map(col => cleanDate(typeof row[col] === 'boolean' ? (row[col] ? 1 : 0) : row[col]));
      
      try {
        await sequelize.query(
          `INSERT INTO \`universities\` (\`${columns.join('`,`')}\`) VALUES (${placeholders})`,
          { replacements: values }
        );
        if (i % 10 === 0) console.log(`  - Inserted ${i} rows...`);
      } catch (e) {
        console.error(`  ❌ Failed at row ${i} (${row.name}):`, e.message);
      }
    }

    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('✅ Done.');
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await sequelize.close();
  }
}

importUniversities();

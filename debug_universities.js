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

    const [columnsInfo] = await sequelize.query(`SHOW COLUMNS FROM \`universities\``);
    const validColumns = columnsInfo.map(c => c.Field);

    for (let i = 0; i < 5; i++) { // Just try first 5
      const row = rows[i];
      const columnsToInsert = Object.keys(row).filter(col => validColumns.includes(col) || (col === 'logo_url' && validColumns.includes('logo')));
      const placeholders = columnsToInsert.map(() => '?').join(',');
      const insertCols = columnsToInsert.map(col => (col === 'logo_url' && !validColumns.includes('logo_url')) ? 'logo' : col);
      
      const values = columnsToInsert.map(col => cleanDate(typeof row[col] === 'boolean' ? (row[col] ? 1 : 0) : row[col]));
      
      try {
        await sequelize.query(
          `INSERT INTO \`universities\` (\`${insertCols.join('`,`')}\`) VALUES (${placeholders})`,
          { replacements: values }
        );
        console.log(`  ✅ Inserted: ${row.name}`);
      } catch (e) {
        console.error(`  ❌ Failed: ${row.name} - Error:`, e.message);
        // Log the actual row values to see what's wrong
        // console.log('Row values:', values);
      }
    }

    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await sequelize.close();
  }
}

importUniversities();

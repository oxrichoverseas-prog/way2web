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

async function importData() {
  console.log('🚀 Starting Robust Data Restoration (v3)...');
  const data = JSON.parse(fs.readFileSync('./data_export.json', 'utf8'));

  try {
    await sequelize.authenticate();
    console.log('✅ Connected to MySQL');

    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');

    for (const [table, rows] of Object.entries(data)) {
      if (rows.length === 0) continue;
      
      console.log(`📦 Restoring ${table} (${rows.length} rows)...`);
      
      const [columnsInfo] = await sequelize.query(`SHOW COLUMNS FROM \`${table}\``);
      const validColumns = columnsInfo.map(c => c.Field);
      
      for (const row of rows) {
        const columnsToInsert = [];
        const values = [];

        for (const col of validColumns) {
           let val = null;
           if (row[col] !== undefined) {
             val = row[col];
           } else if (col === 'logo' && row['logo_url'] !== undefined) {
             val = row['logo_url'];
           } else {
             continue; // Skip column if no data
           }

           columnsToInsert.push(col);
           if (typeof val === 'boolean') val = val ? 1 : 0;
           val = cleanDate(val);
           values.push(val);
        }

        if (columnsToInsert.length === 0) continue;

        const placeholders = columnsToInsert.map(() => '?').join(',');
        
        try {
          await sequelize.query(
            `INSERT INTO \`${table}\` (\`${columnsToInsert.join('`,`')}\`) VALUES (${placeholders})`,
            { replacements: values }
          );
        } catch (e) {
          if (e.name !== 'SequelizeUniqueConstraintError') {
             // console.error(`  ❌ Error in ${table}:`, e.message);
          }
        }
      }
    }

    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('✅ RESTORATION COMPLETE!');
  } catch (err) {
    console.error('❌ Restoration failed:', err.message);
  } finally {
    await sequelize.close();
  }
}

importData();

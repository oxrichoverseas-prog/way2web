const { Sequelize, DataTypes } = require('sequelize');
const fs = require('fs');
const path = require('path');

const sqlite = new Sequelize({
  dialect: 'sqlite',
  storage: './backend/database.sqlite',
  logging: false
});

async function exportData() {
  console.log('📦 Exporting data from local SQLite...');
  try {
    const tables = await sqlite.getQueryInterface().showAllTables();
    console.log('Tables found:', tables);

    const fullExport = {};
    for (const table of tables) {
      if (table === 'sqlite_sequence') continue;
      const [results] = await sqlite.query(`SELECT * FROM ${table}`);
      fullExport[table] = results;
      console.log(`  - Exported ${results.length} rows from ${table}`);
    }

    fs.writeFileSync('./data_export.json', JSON.stringify(fullExport, null, 2));
    console.log('✅ Data exported to data_export.json');
  } catch (err) {
    console.error('❌ Export failed:', err.message);
  } finally {
    await sqlite.close();
  }
}

exportData();

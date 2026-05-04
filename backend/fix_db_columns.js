const { sequelize } = require('./src/config/database');
const { QueryTypes } = require('sequelize');

async function fix() {
  try {
    console.log('Checking database columns...');
    
    // Check universities table
    const uniColumns = await sequelize.query("PRAGMA table_info(universities)", { type: QueryTypes.SELECT });
    const uniColNames = uniColumns.map(c => c.name);
    
    if (!uniColNames.includes('lowest_package')) {
      console.log('Adding lowest_package to universities...');
      await sequelize.query("ALTER TABLE universities ADD COLUMN lowest_package VARCHAR(100)");
    }
    if (!uniColNames.includes('commission_level_1')) {
      console.log('Adding commission level columns to universities...');
      await sequelize.query("ALTER TABLE universities ADD COLUMN commission_level_1 DECIMAL(10,2) DEFAULT 0");
      await sequelize.query("ALTER TABLE universities ADD COLUMN commission_level_2 DECIMAL(10,2) DEFAULT 0");
      await sequelize.query("ALTER TABLE universities ADD COLUMN commission_level_3 DECIMAL(10,2) DEFAULT 0");
    }

    // Check agents table
    const agentColumns = await sequelize.query("PRAGMA table_info(agents)", { type: QueryTypes.SELECT });
    const agentColNames = agentColumns.map(c => c.name);
    if (!agentColNames.includes('level')) {
      console.log('Adding level to agents...');
      await sequelize.query("ALTER TABLE agents ADD COLUMN level INTEGER DEFAULT 1");
    }

    // Check students table
    const studentColumns = await sequelize.query("PRAGMA table_info(students)", { type: QueryTypes.SELECT });
    const studentColNames = studentColumns.map(c => c.name);

    if (!studentColNames.includes('state')) {
      console.log('Adding state to students...');
      await sequelize.query("ALTER TABLE students ADD COLUMN state VARCHAR(100)");
    }

    if (!studentColNames.includes('interested_courses')) {
      console.log('Adding interested_courses to students...');
      await sequelize.query("ALTER TABLE students ADD COLUMN interested_courses VARCHAR(255)");
    }

    // Check predictor_leads table
    const leadColumns = await sequelize.query("PRAGMA table_info(predictor_leads)", { type: QueryTypes.SELECT });
    const leadColNames = leadColumns.map(c => c.name);
    if (!leadColNames.includes('other_entrance_exam')) {
      console.log('Adding other_entrance_exam to predictor_leads...');
      await sequelize.query("ALTER TABLE predictor_leads ADD COLUMN other_entrance_exam VARCHAR(255)");
    }

    console.log('Database schema updated successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Error fixing database:', err);
    process.exit(1);
  }
}

fix();

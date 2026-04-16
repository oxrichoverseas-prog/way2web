const { Sequelize, DataTypes } = require('sequelize');
const fs = require('fs');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, 'database.sqlite'),
  logging: false
});

const University = sequelize.define('University', {
  id: { type: DataTypes.UUID, primaryKey: true },
  slug: { type: DataTypes.STRING },
  logo: { type: DataTypes.STRING }
}, {
  tableName: 'universities',
  timestamps: false,
  underscored: true
});

async function run() {
  try {
    const unis = await University.findAll({
      attributes: ['id', 'slug', 'logo']
    });
    
    let sqlCommands = '';
    let count = 0;
    
    for (const uni of unis) {
      if (uni.logo) {
        // Prepare precise MySQL UPDATE queries matching the slug since UUIDs might have changed during re-seeding
        sqlCommands += `UPDATE universities SET logo = '${uni.logo}' WHERE slug = '${uni.slug}';\n`;
        count++;
      }
    }
    
    fs.writeFileSync(path.join(__dirname, 'fix_logos.sql'), sqlCommands);
    console.log(`Generated SQL to fix ${count} logos in fix_logos.sql`);
  } catch (err) {
    console.error(err);
  } finally {
    await sequelize.close();
  }
}

run();

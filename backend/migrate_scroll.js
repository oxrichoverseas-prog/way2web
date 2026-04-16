const { sequelize } = require('./src/config/database');
const { University } = require('./src/models');

async function migrate() {
  try {
    await sequelize.authenticate();
    console.log('Connected.');
    
    // Attempt column add just in case
    try {
      await sequelize.query('ALTER TABLE universities ADD COLUMN show_on_home_scroll BOOLEAN DEFAULT 0;');
      console.log('Column added.');
    } catch (e) {
      console.log('Column likely exists.', e.message);
    }
    
    // Set featured universities to scroll
    const [res] = await sequelize.query('UPDATE universities SET show_on_home_scroll = 1 WHERE is_featured = 1;');
    console.log('Universities updated to scroll: ', res);
    
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}
migrate();

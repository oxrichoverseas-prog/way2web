const { sequelize } = require('./src/config/database');

async function migrate() {
  try {
    await sequelize.authenticate();
    console.log('Connected to database');
    
    // Add video_url column to universities table
    try {
      await sequelize.query('ALTER TABLE universities ADD COLUMN video_url VARCHAR(500)');
      console.log('✅ Added video_url column to universities');
    } catch (e) {
      if (e.message.includes('duplicate column') || e.message.includes('already exists')) {
        console.log('ℹ️ video_url column already exists');
      } else {
        console.error('⚠️ video_url column error:', e.message);
      }
    }

    // Create university_gallery table
    try {
      await sequelize.query(`
        CREATE TABLE IF NOT EXISTS university_gallery (
          id VARCHAR(36) PRIMARY KEY,
          university_id VARCHAR(36) NOT NULL,
          image_url VARCHAR(500) NOT NULL,
          caption VARCHAR(300),
          sort_order INTEGER DEFAULT 0,
          created_at DATETIME,
          updated_at DATETIME
        )
      `);
      console.log('✅ Created university_gallery table');
    } catch (e) {
      console.error('⚠️ Gallery table error:', e.message);
    }

    console.log('Migration complete!');
    process.exit(0);
  } catch (e) {
    console.error('Migration failed:', e.message);
    process.exit(1);
  }
}

migrate();

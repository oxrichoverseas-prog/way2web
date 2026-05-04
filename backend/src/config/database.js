const { Sequelize } = require('sequelize');
const config = require('./index');

let sequelize;

if (config.db.dialect === 'sqlite') {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: config.db.storage,
    logging: config.db.logging,
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true
    }
  });
} else {
  sequelize = new Sequelize(
    config.db.name,
    config.db.user,
    config.db.password,
    {
      host: config.db.host,
      port: config.db.port,
      dialect: config.db.dialect,
      logging: config.db.logging,
      pool: config.db.pool,
      define: {
        timestamps: true,
        underscored: true,
        freezeTableName: true
      }
    }
  );
}

const connectDB = async (forceSync = false) => {
  try {
    await sequelize.authenticate();
    console.log(`✅ Database connected (${config.db.dialect})`);
    
    // In production, we should avoid running heavy sync/alter on every restart
    // Only run if forceSync is true or if in development
    if (config.nodeEnv === 'development' || forceSync) {
      console.log('🔄 Running database sync and migrations...');
      
      // Manually add new columns (SQLite-safe) before sync
      const safeAddColumn = async (table, column, type) => {
        try {
          await sequelize.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${type};`);
          console.log(`  ✅ Added ${column} to ${table}`);
        } catch (e) {
          // Column likely already exists, silently continue
        }
      };

      // Clean up stale backup tables
      try { await sequelize.query('DROP TABLE IF EXISTS `students_backup`;'); } catch(e) {}
      try { await sequelize.query('DROP TABLE IF EXISTS `master_applications_backup`;'); } catch(e) {}
      try { await sequelize.query('DROP TABLE IF EXISTS `universities_backup`;'); } catch(e) {}
      try { await sequelize.query('DROP TABLE IF EXISTS `notifications_backup`;'); } catch(e) {}

      // Agent referral columns
      await safeAddColumn('students', 'referred_by_agent_id', 'VARCHAR(36)');
      await safeAddColumn('master_applications', 'referred_by_agent_id', 'VARCHAR(36)');
      await safeAddColumn('universities', 'commission_amount', 'DECIMAL(10,2) DEFAULT 0');
      await safeAddColumn('universities', 'show_on_home_scroll', 'BOOLEAN DEFAULT 0');
      
      // Agent columns
      await safeAddColumn('agents', 'business_proof_url', 'VARCHAR(500)');
      await safeAddColumn('agents', 'interested_courses', 'VARCHAR(255)');
      await safeAddColumn('agents', 'level', 'INTEGER DEFAULT 1');
      await safeAddColumn('agents', 'reset_token', 'VARCHAR(255)');
      await safeAddColumn('agents', 'reset_token_expires', 'DATETIME');

      // Student profile photo and banking
      await safeAddColumn('students', 'profile_image', 'VARCHAR(500)');
      await safeAddColumn('students', 'bank_name', 'VARCHAR(255)');
      await safeAddColumn('students', 'bank_account_number', 'VARCHAR(100)');
      await safeAddColumn('students', 'bank_ifsc', 'VARCHAR(50)');
      await safeAddColumn('students', 'bank_full_name', 'VARCHAR(255)');

      // Agent banking
      await safeAddColumn('agents', 'bank_name', 'VARCHAR(255)');
      await safeAddColumn('agents', 'bank_account_number', 'VARCHAR(100)');
      await safeAddColumn('agents', 'bank_ifsc', 'VARCHAR(50)');
      await safeAddColumn('agents', 'bank_full_name', 'VARCHAR(255)');

      // Sync models
      await sequelize.sync();
      console.log('✅ Database synced');
    } else {
      console.log('🚀 Skipping database sync in production (optimized boot)');
    }
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };

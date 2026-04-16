
        const { sequelize } = require('./src/config/database');
        (async () => {
          try {
            await sequelize.query('ALTER TABLE master_applications MODIFY student_id CHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;');
            console.log("Successfully altered master_applications student_id to UUID!");
          } catch(e) {
            console.error("Alter Error:", e);
          }
          process.exit(0);
        })();
      
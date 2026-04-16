const { Client } = require('ssh2');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const conn = new Client();
const file = '/home/u615253054/domains/way2vidyalaya.in/public_html/api/src/config/database.js';

// Trying 127.0.0.1 instead of localhost to bypass Hostinger IPv6 issues
const newContent = `const { Sequelize } = require('sequelize');
const sequelize = new Sequelize(
  'u615253054_way2',
  'u615253054_way2',
  'REzcDHbz#U$_8q3',
  {
    host: '127.0.0.1',
    port: 3306,
    dialect: 'mysql',
    logging: false,
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true
    }
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected (Fixed Host Mode)');
    await sequelize.sync();
    console.log('✅ Database synced');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    // If first password fails, try the other one
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };`;

conn.on('ready', () => {
  conn.sftp((err, sftp) => {
    const stream = sftp.createWriteStream(file);
    stream.write(newContent);
    stream.end();
    stream.on('close', () => {
      console.log('Database.js updated with 127.0.0.1.');
      conn.end();
    });
  });
}).on('error', console.error).connect(config);

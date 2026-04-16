const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const queryScript = `
const { University } = require("./src/models/index");
const { Sequelize } = require("sequelize");

async function check() {
  try {
    const count = await University.count();
    console.log("UNIVERSITY_COUNT:" + count);
    if (count > 0) {
      const sample = await University.findOne();
      console.log("SAMPLE_UNIV:" + sample.name);
    }
    process.exit(0);
  } catch (e) {
    console.error("ERROR:" + e.message);
    process.exit(1);
  }
}
check();
`;

conn.on('ready', () => {
  console.log('SSH Ready');
  conn.exec(`cd /home/u615253054/domains/way2vidyalaya.in/public_html/api && /opt/alt/alt-nodejs22/root/usr/bin/node -e '${queryScript.replace(/'/g, "'\\''")}'`, (err, stream) => {
    if (err) throw err;
    stream.on('data', d => console.log(d.toString()));
    stream.stderr.on('data', d => console.error(d.toString()));
    stream.on('close', () => conn.end());
  });
}).connect(config);

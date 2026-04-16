const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const scriptContent = `
const { Sequelize } = require('sequelize');

const seq = new Sequelize('u615253054_way2', 'u615253054_way2', 'REzcDHbz#U$_8q3', { 
  host: '127.0.0.1', 
  port: 3306,
  dialect: 'mysql', 
  logging: false 
});

const logos = {
  'Harvard University': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Harvard_University_coat_of_arms.svg/200px-Harvard_University_coat_of_arms.svg.png',
  'University of Oxford': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Oxford-University-Circlet.svg/200px-Oxford-University-Circlet.svg.png',
  'ETH Zurich': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Logo_della_ETH_Z%C3%BCrich.svg/200px-Logo_della_ETH_Z%C3%BCrich.svg.png',
  'National University of Singapore': 'https://upload.wikimedia.org/wikipedia/en/thumb/b/b9/NUS_coat_of_arms.svg/200px-NUS_coat_of_arms.svg.png',
  'University of Melbourne': 'https://upload.wikimedia.org/wikipedia/en/thumb/e/ed/University_of_Melbourne_logo.svg/200px-University_of_Melbourne_logo.svg.png',
  'University of Toronto': 'https://upload.wikimedia.org/wikipedia/en/thumb/0/04/Utoronto_coa.svg/200px-Utoronto_coa.svg.png',
  'Technical University of Munich': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Logo_of_the_Technical_University_of_Munich.svg/200px-Logo_of_the_Technical_University_of_Munich.svg.png',
  'Indian Institute of Technology Delhi': 'https://upload.wikimedia.org/wikipedia/en/thumb/f/fc/IIT_Delhi_logo.svg/200px-IIT_Delhi_logo.svg.png'
};

(async () => {
  try {
    await seq.authenticate();
    console.log('DB connected successfully');
    
    for (const [name, url] of Object.entries(logos)) {
      await seq.query('UPDATE universities SET logo = ? WHERE name = ?', { replacements: [url, name] });
      console.log('Updated: ' + name);
    }
    
    const [rows] = await seq.query('SELECT name, logo FROM universities ORDER BY ranking');
    console.log('\\nVERIFICATION:');
    rows.forEach(r => console.log(r.name + ' | logo: ' + (r.logo ? 'SET' : 'NULL')));
    
    process.exit(0);
  } catch(e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
`;

conn.on('ready', () => {
  console.log('SSH Connected - uploading script via SFTP...');
  
  conn.sftp((err, sftp) => {
    if (err) throw err;
    
    const remotePath = '/home/u615253054/domains/way2vidyalaya.in/public_html/api/fix_logos_run.js';
    const writeStream = sftp.createWriteStream(remotePath);
    
    writeStream.on('close', () => {
      console.log('Script uploaded. Executing...');
      
      conn.exec(`cd /home/u615253054/domains/way2vidyalaya.in/public_html/api && /opt/alt/alt-nodejs22/root/usr/bin/node fix_logos_run.js`, (err, stream) => {
        if (err) throw err;
        stream.on('data', d => process.stdout.write(d));
        stream.stderr.on('data', d => process.stderr.write(d));
        stream.on('close', () => {
          console.log('\n--- Done ---');
          conn.end();
        });
      });
    });
    
    writeStream.write(scriptContent);
    writeStream.end();
  });
}).connect(config);

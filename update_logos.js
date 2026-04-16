const { Client } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const query = `
UPDATE universities SET logo = '/uploads/university-logos/7bf26dc2-81cb-4c63-ac84-8b1bd4727cab.svg' WHERE slug = 'harvard-university';
UPDATE universities SET logo = '/uploads/university-logos/7f87ed69-2d41-47d0-9abf-101b64a90af8.svg' WHERE slug = 'university-of-oxford';
UPDATE universities SET logo = '/uploads/university-logos/5863f503-e037-4bd3-ab5e-9c77aacdd293.svg' WHERE slug = 'eth-zurich';
UPDATE universities SET logo = '/uploads/university-logos/18f39e73-2baa-4952-a09a-22e93612a6d7.svg' WHERE slug = 'nus-singapore';
UPDATE universities SET logo = '/uploads/university-logos/2dca6d45-8f40-4d89-a44e-a82586d583fa.svg' WHERE slug = 'tum-munich';
UPDATE universities SET logo = '/uploads/university-logos/bf39d7e8-ec4b-42f7-9653-74429f8f673e.svg' WHERE slug = 'iit-delhi';
UPDATE universities SET logo = '/uploads/university-logos/da71010c-fea9-4152-8c13-eedde97b82ce.svg' WHERE slug = 'university-of-melbourne';
UPDATE universities SET logo = '/uploads/university-logos/db8f8aa4-88b7-4da9-9139-21e69065e0bb.svg' WHERE slug = 'university-of-toronto';
`;

const conn = new Client();
conn.on('ready', () => {
    console.log('SSH Connected');
    conn.exec(`mysql -u way2db -pway2db way2db -e "${query.replace(/\n/g, ' ')}"`, (err, stream) => {
        if (err) throw err;
        stream.on('close', (code) => {
            console.log('Update finished with code ' + code);
            conn.end();
        }).on('data', d => process.stdout.write(d)).stderr.on('data', d => process.stderr.write(d));
    });
}).connect(config);

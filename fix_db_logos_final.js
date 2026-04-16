const { Client } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const updates = [
    { slug: 'harvard-university', logo: '/uploads/university-logos/7bf26dc2-81cb-4c63-ac84-8b1bd4727cab.svg' },
    { slug: 'university-of-oxford', logo: '/uploads/university-logos/7f87ed69-2d41-47d0-9abf-101b64a90af8.svg' },
    { slug: 'eth-zurich', logo: '/uploads/university-logos/5863f503-e037-4bd3-ab5e-9c77aacdd293.svg' },
    { slug: 'nus-singapore', logo: '/uploads/university-logos/18f39e73-2baa-4952-a09a-22e93612a6d7.svg' },
    { slug: 'tum-munich', logo: '/uploads/university-logos/2dca6d45-8f40-4d89-a44e-a82586d583fa.svg' },
    { slug: 'iit-delhi', logo: '/uploads/university-logos/bf39d7e8-ec4b-42f7-9653-74429f8f673e.svg' },
    { slug: 'university-of-melbourne', logo: '/uploads/university-logos/da71010c-fea9-4152-8c13-eedde97b82ce.svg' },
    { slug: 'university-of-toronto', logo: '/uploads/university-logos/db8f8aa4-88b7-4da9-9139-21e69065e0bb.svg' }
];

const sql = updates.map(u => `UPDATE universities SET logo = '${u.logo}' WHERE slug = '${u.slug}';`).join(' ');

const conn = new Client();
conn.on('ready', () => {
    console.log('SSH Connected');
    conn.exec(`mysql -u way2db -pway2db way2db -e "${sql} SELECT slug, logo FROM universities;"`, (err, stream) => {
        if (err) throw err;
        let out = '';
        stream.on('close', () => {
            console.log('Update results:');
            console.log(out);
            conn.end();
        }).on('data', d => out += d).stderr.on('data', d => out += d);
    });
}).connect(config);

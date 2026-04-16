const mysql = require('mysql2/promise');
const fs = require('fs');

async function dumpDatabase() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'way2vidyalaya'
    });

    console.log('Connected to local database. Dumping tables...');
    const [tables] = await connection.query('SHOW TABLES');
    const dumpData = {};

    for (const row of tables) {
        const tableName = Object.values(row)[0];
        console.log(`Dumping table: ${tableName}`);
        const [rows] = await connection.query(`SELECT * FROM ${tableName}`);
        dumpData[tableName] = rows;
    }

    fs.writeFileSync('local_db_dump.json', JSON.stringify(dumpData, null, 2));
    console.log('Successfully saved to local_db_dump.json');
    await connection.end();
}

dumpDatabase().catch(console.error);

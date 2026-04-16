const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

conn.on('ready', () => {
  // 1. Kill Node.js
  conn.exec('pkill -f "node src/server.js" && pkill -f "node server.js"', (err, stream) => {
    stream.on('close', () => {
        // 2. Wait a bit, then curl public URL
        setTimeout(() => {
            conn.exec('curl -s -i https://way2vidyalaya.in/api/health', (err, curlStream) => {
                let out = '';
                curlStream.on('data', d => out += d.toString());
                curlStream.on('close', () => {
                    console.log("CURL OUTPUT (Simulating dead backend):\\n===============================");
                    console.log(out.trim());
                    // 3. Wait 10s and check if node came back up!
                    setTimeout(() => {
                         conn.exec('ps aux | grep node | grep -v grep', (err, psStream) => {
                             let psOut = '';
                             psStream.on('data', d => psOut += d.toString());
                             psStream.on('close', () => {
                                 console.log("\\nPS OUTPUT (Did watchdog run?):\\n===============================");
                                 console.log(psOut.trim());
                                 conn.end();
                             });
                         });
                    }, 5000);
                });
            });
        }, 1000); // give it a second to die
    });
  });
}).connect(config);

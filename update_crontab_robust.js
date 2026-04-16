const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

conn.on('ready', () => {
  console.log('SSH Ready');
  const cronFile = '/home/u615253054/mycron';
  const watchdog = '/home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh';
  
  conn.exec(`
    touch ${cronFile}
    crontab -l > ${cronFile} 2>/dev/null || true
    if ! grep -q "${watchdog}" "${cronFile}"; then
      echo "* * * * * ${watchdog} >> /home/u615253054/domains/way2vidyalaya.in/public_html/watchdog_cron.log 2>&1" >> ${cronFile}
      crontab ${cronFile}
      echo "Crontab updated."
    else
      echo "Crontab already contains watchdog."
    fi
    rm ${cronFile}
    # Run watchdog once
    ${watchdog}
    echo "Watchdog run complete."
  `, (err, stream) => {
    if (err) throw err;
    stream.on('data', d => console.log(d.toString()));
    stream.on('close', () => conn.end());
  });
}).connect(config);

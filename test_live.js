const https = require('https');
https.get('https://way2vidyalaya.in/', (res) => {
  let data = '';
  res.on('data', (c) => data += c);
  res.on('end', () => {
    const scripts = data.match(/src="([^"]+\.js)"/g) || [];
    console.log('Total JS files in HTML:', scripts.length);
    console.log(scripts.slice(0, 5));
    if (data.includes('localhost:5005')) console.log('HTML CONTAINS localhost:5005!');
    else if (data.includes('localhost:5000')) console.log('HTML CONTAINS localhost:5000!');
    else if (data.includes('localhost')) console.log('HTML CONTAINS localhost (without port)!');
    else console.log('HTML IS COMPLETELY FREE OF LOCALHOST.');
  });
}).on('error', console.error);

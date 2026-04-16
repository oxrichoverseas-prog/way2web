const https = require('https');
https.get('https://way2vidyalaya.in/universities', (res) => {
  let data = '';
  res.on('data', (c) => data += c);
  res.on('end', () => {
    const scripts = data.match(/src="([^"]+\.js)"/g) || [];
    console.log('Scripts linked in HTML:');
    scripts.forEach(s => console.log(s));
  });
}).on('error', console.error);

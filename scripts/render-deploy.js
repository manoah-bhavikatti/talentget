const https = require('https');

const apiKey = process.env.RENDER_API_KEY;
const serviceId = process.env.RENDER_SERVICE_ID;

if (!apiKey || !serviceId) {
  console.error('RENDER_API_KEY and RENDER_SERVICE_ID must be set as GitHub secrets.');
  process.exit(1);
}

const options = {
  hostname: 'api.render.com',
  path: `/v1/services/${serviceId}/deploys`,
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json'
  }
};

const req = https.request(options, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      console.log('Render deploy triggered successfully:', data);
      process.exit(0);
    } else {
      console.error('Render API error', res.statusCode, data);
      process.exit(2);
    }
  });
});

req.on('error', (e) => {
  console.error('Request error', e);
  process.exit(1);
});

req.write(JSON.stringify({ clearCache: false }));
req.end();

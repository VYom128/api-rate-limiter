const autocannon = require('autocannon');

const url = 'http://localhost:5050/api/public';

const instance = autocannon({
  url,
  connections: 50,
  pipelining: 1,
  duration: 10, // 10 seconds
}, (err, result) => {
  if (err) {
    console.error('Error during load test:', err);
  }
});

autocannon.track(instance, { renderProgressBar: true });

instance.on('done', (result) => {
  console.log('\nLoad Test Completed!');
  console.log('--------------------------------------------------');
  console.log(`Requests: ${result.requests.total}`);
  console.log(`Throughput: ${result.throughput.total} bytes`);
  console.log('Status Codes:');
  
  Object.keys(result.statusCodeStats).forEach(code => {
    console.log(`  ${code}: ${result.statusCodeStats[code]}`);
  });
  
  if (result.statusCodeStats['429']) {
    console.log(`\nRate limiter worked! Blocked ${result.statusCodeStats['429']} requests.`);
  } else {
    console.log('\nNo requests were rate limited. Check your policy settings.');
  }
});

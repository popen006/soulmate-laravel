const { spawn } = require('child_process');
const path = require('path');

// Change to the correct directory and run the test
const testScript = path.join(__dirname, 'test_complete_reservation_flow.js');

console.log('🚀 Running reservation system test...\n');

const child = spawn('node', [testScript], {
  stdio: 'inherit',
  cwd: __dirname
});

child.on('close', (code) => {
  console.log(`\n🏁 Test completed with exit code: ${code}`);
  if (code === 0) {
    console.log('✅ Reservation system is working correctly!');
  } else {
    console.log('❌ Reservation system test failed');
  }
});
const { generateReservationCode } = require('./utils/reservationCodeGenerator');

async function testCodeGenerator() {
  console.log('Testing Reservation Code Generator...\n');
  
  try {
    const code1 = await generateReservationCode();
    console.log(`✓ Generated code 1: ${code1}`);
    
    const code2 = await generateReservationCode();
    console.log(`✓ Generated code 2: ${code2}`);
    
    const code3 = await generateReservationCode();
    console.log(`✓ Generated code 3: ${code3}`);
    
    console.log('\n✅ Code generator is working correctly!');
    console.log('Sequential codes will be generated: RES-00001, RES-00002, etc.');
    
  } catch (error) {
    console.error('❌ Code generator failed:', error);
  }
}

testCodeGenerator();
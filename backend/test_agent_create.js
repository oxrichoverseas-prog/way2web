const { Agent } = require('./src/models');
const bcrypt = require('bcryptjs');

async function test() {
  try {
    const hashedPassword = await bcrypt.hash('password123', 12);
    const agent = await Agent.create({
      full_name: 'Test Agent',
      mobile_number: '98765432109',
      email: 'test2@agent.com',
      password: hashedPassword,
      city: 'Hyderabad',
      experience: '5',
      id_proof_url: '',
      business_proof_url: '',
      status: 'APPROVED',
      level: 1,
      wallet_balance: 0,
    });
    console.log('Success!', agent.id);
  } catch (err) {
    console.error('Error creating agent:', err.message);
    if (err.errors) {
      err.errors.forEach(e => console.error(e.message));
    }
  }
}

test();

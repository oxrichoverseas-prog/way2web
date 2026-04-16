const { connectDB } = require('./src/config/database');
const { Admin, University, Course, Student, Application, Document, Payment, Lead } = require('./src/models');

const cleanData = async () => {
  try {
    await connectDB();
    console.log('🧹 Cleaning dummy data from database...');

    // Delete everything except Admins
    await Lead.destroy({ where: {} });
    await Payment.destroy({ where: {} });
    await Document.destroy({ where: {} });
    await Application.destroy({ where: {} });
    await Course.destroy({ where: {} });
    await University.destroy({ where: {} });
    await Student.destroy({ where: {} });

    console.log('✅ Dummy data removed successfully (Admins retained).');
    process.exit(0);
  } catch (error) {
    console.error('❌ Cleaning error:', error);
    process.exit(1);
  }
};

cleanData();

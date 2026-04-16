const { connectDB } = require('./database');
const { Admin, University, Course, Student, Application, Document, Payment, Lead } = require('../models');
const bcrypt = require('bcryptjs');

const seedData = async () => {
  try {
    await connectDB();
    console.log('🌱 Seeding database with comprehensive dummy data...');

    // ===== 1. ADMIN USERS =====
    const admins = [
      { name: 'Super Admin', email: 'admin@way2vidyalaya.com', password: 'Admin@123', role: 'super_admin', phone: '+91 9876543210' },
      { name: 'Rajesh Kumar', email: 'rajesh@way2vidyalaya.com', password: 'Admin@123', role: 'admin', phone: '+91 9876543211' },
      { name: 'Meera Patel', email: 'meera@way2vidyalaya.com', password: 'Admin@123', role: 'manager', phone: '+91 9876543212' },
      { name: 'Vikram Singh', email: 'vikram@way2vidyalaya.com', password: 'Admin@123', role: 'counselor', phone: '+91 9876543213' },
      { name: 'Anita Desai', email: 'anita@way2vidyalaya.com', password: 'Admin@123', role: 'counselor', phone: '+91 9876543214' },
    ];
    for (const a of admins) {
      const exists = await Admin.findOne({ where: { email: a.email } });
      if (!exists) await Admin.create(a);
    }
    console.log('✅ Admin users seeded');

    // ===== 2. UNIVERSITIES =====
    const universities = [
      { name: 'Harvard University', slug: 'harvard-university', country: 'United States', city: 'Cambridge', type: 'private', ranking: 1, ranking_source: 'QS', established_year: 1636, application_fee: 75, application_fee_currency: 'USD', tuition_fee_min: 49653, tuition_fee_max: 54269, is_featured: true, scholarships_available: true, overview: 'Harvard University is a private Ivy League research university in Cambridge, Massachusetts.', description: 'Founded in 1636, Harvard is the oldest institution of higher learning in the United States.', required_documents: ['passport', 'transcripts', 'certificates', 'sop', 'recommendation_letters'], intake_months: ['September'], acceptance_rate: 3.4 },
      { name: 'University of Oxford', slug: 'university-of-oxford', country: 'United Kingdom', city: 'Oxford', type: 'public', ranking: 2, ranking_source: 'QS', established_year: 1096, application_fee: 60, application_fee_currency: 'GBP', tuition_fee_min: 26770, tuition_fee_max: 39010, is_featured: true, scholarships_available: true, overview: 'The University of Oxford is a collegiate research university in Oxford, England.', description: 'Oxford is the oldest university in the English-speaking world.', required_documents: ['passport', 'transcripts', 'certificates', 'sop'], intake_months: ['October'], acceptance_rate: 17.5 },
      { name: 'Indian Institute of Technology Delhi', slug: 'iit-delhi', country: 'India', city: 'New Delhi', type: 'public', ranking: 150, ranking_source: 'QS', established_year: 1961, application_fee: 25, application_fee_currency: 'USD', tuition_fee_min: 1200, tuition_fee_max: 2400, is_featured: true, scholarships_available: true, overview: 'IIT Delhi is a public technical university located in New Delhi, India.', description: 'One of the most prestigious engineering institutes in India.', required_documents: ['passport', 'transcripts', 'certificates'], intake_months: ['July'], acceptance_rate: 1.5 },
      { name: 'University of Toronto', slug: 'university-of-toronto', country: 'Canada', city: 'Toronto', type: 'public', ranking: 21, ranking_source: 'QS', established_year: 1827, application_fee: 85, application_fee_currency: 'CAD', tuition_fee_min: 45900, tuition_fee_max: 60510, is_featured: true, scholarships_available: true, overview: 'The University of Toronto is a public research university in Toronto, Ontario, Canada.', description: 'Canada\'s leading university with world-class research facilities.', required_documents: ['passport', 'transcripts', 'certificates', 'sop', 'recommendation_letters'], intake_months: ['September', 'January'], acceptance_rate: 43 },
      { name: 'University of Melbourne', slug: 'university-of-melbourne', country: 'Australia', city: 'Melbourne', type: 'public', ranking: 14, ranking_source: 'QS', established_year: 1853, application_fee: 100, application_fee_currency: 'AUD', tuition_fee_min: 30000, tuition_fee_max: 45000, is_featured: true, scholarships_available: true, overview: 'The University of Melbourne is a public research university in Melbourne, Australia.', description: 'Australia\'s top-ranked university and a global leader in education.', required_documents: ['passport', 'transcripts', 'certificates', 'sop'], intake_months: ['February', 'July'], acceptance_rate: 70 },
      { name: 'Technical University of Munich', slug: 'tum-munich', country: 'Germany', city: 'Munich', type: 'public', ranking: 37, ranking_source: 'QS', established_year: 1868, application_fee: 0, application_fee_currency: 'EUR', tuition_fee_min: 258, tuition_fee_max: 258, is_featured: true, scholarships_available: true, overview: 'TUM is a public research university in Munich, Germany.', description: 'One of Europe\'s top technical universities with very low tuition fees.', required_documents: ['passport', 'transcripts', 'certificates', 'sop'], intake_months: ['October', 'April'], acceptance_rate: 8 },
      { name: 'National University of Singapore', slug: 'nus-singapore', country: 'Singapore', city: 'Singapore', type: 'public', ranking: 8, ranking_source: 'QS', established_year: 1905, application_fee: 20, application_fee_currency: 'USD', tuition_fee_min: 17550, tuition_fee_max: 37550, is_featured: true, scholarships_available: true, overview: 'NUS is the top university in Asia.', required_documents: ['passport', 'transcripts', 'sop'], intake_months: ['August'], acceptance_rate: 5 },
      { name: 'ETH Zurich', slug: 'eth-zurich', country: 'Switzerland', city: 'Zurich', type: 'public', ranking: 7, ranking_source: 'QS', established_year: 1855, application_fee: 150, application_fee_currency: 'CHF', tuition_fee_min: 1298, tuition_fee_max: 1298, is_featured: true, scholarships_available: true, overview: 'ETH Zurich is one of the leading science and technology universities.', required_documents: ['passport', 'transcripts', 'sop'], intake_months: ['September'], acceptance_rate: 27 },
    ];

    const createdUnis = [];
    for (const uniData of universities) {
      let uni = await University.findOne({ where: { slug: uniData.slug } });
      if (!uni) {
        uni = await University.create(uniData);
        const courses = [
          { university_id: uni.id, name: 'Computer Science', slug: `cs-${uni.slug}`, level: 'bachelors', department: 'Engineering', duration: '4 years', duration_years: 4, tuition_fee: uniData.tuition_fee_min, tuition_fee_currency: uniData.application_fee_currency, fee_per: 'year', language: 'English', mode: 'full_time' },
          { university_id: uni.id, name: 'MBA', slug: `mba-${uni.slug}`, level: 'masters', department: 'Business', duration: '2 years', duration_years: 2, tuition_fee: uniData.tuition_fee_max, tuition_fee_currency: uniData.application_fee_currency, fee_per: 'year', language: 'English', mode: 'full_time' },
          { university_id: uni.id, name: 'Data Science', slug: `ds-${uni.slug}`, level: 'masters', department: 'Engineering', duration: '2 years', duration_years: 2, tuition_fee: Math.round((uniData.tuition_fee_min + uniData.tuition_fee_max) / 2), tuition_fee_currency: uniData.application_fee_currency, fee_per: 'year', language: 'English', mode: 'full_time' },
          { university_id: uni.id, name: 'Mechanical Engineering', slug: `me-${uni.slug}`, level: 'bachelors', department: 'Engineering', duration: '4 years', duration_years: 4, tuition_fee: uniData.tuition_fee_min + 2000, tuition_fee_currency: uniData.application_fee_currency, fee_per: 'year', language: 'English', mode: 'full_time' },
        ];
        for (const c of courses) {
          try { await Course.create(c); } catch (e) { console.log('  Course skip:', c.name, e.message); }
        }
      }
      createdUnis.push(uni);
    }
    console.log('✅ Universities and courses seeded');

    // ===== 3. STUDENTS =====
    const studentsData = [
      { first_name: 'Priya', last_name: 'Sharma', email: 'priya.sharma@gmail.com', password: 'Student@123', phone: '+91 8765432101', gender: 'female', nationality: 'Indian', country: 'India', city: 'Mumbai', academic_level: 'bachelors', gpa: 3.85, date_of_birth: '2000-05-15', passport_number: 'J1234567' },
      { first_name: 'Rahul', last_name: 'Patel', email: 'rahul.patel@gmail.com', password: 'Student@123', phone: '+91 8765432102', gender: 'male', nationality: 'Indian', country: 'India', city: 'Ahmedabad', academic_level: 'bachelors', gpa: 3.72, date_of_birth: '2001-02-20', passport_number: 'K2345678' },
      { first_name: 'Ananya', last_name: 'Reddy', email: 'ananya.reddy@gmail.com', password: 'Student@123', phone: '+91 8765432103', gender: 'female', nationality: 'Indian', country: 'India', city: 'Hyderabad', academic_level: 'masters', gpa: 3.92, date_of_birth: '1999-11-10', passport_number: 'L3456789' },
      { first_name: 'David', last_name: 'Chen', email: 'david.chen@outlook.com', password: 'Student@123', phone: '+86 138-0013-8000', gender: 'male', nationality: 'Chinese', country: 'China', city: 'Shanghai', academic_level: 'bachelors', gpa: 3.68, date_of_birth: '2001-08-22', passport_number: 'E45678901' },
      { first_name: 'Sara', last_name: 'Ali', email: 'sara.ali@gmail.com', password: 'Student@123', phone: '+971 55-123-4567', gender: 'female', nationality: 'Emirati', country: 'UAE', city: 'Dubai', academic_level: 'high_school', gpa: 3.90, date_of_birth: '2003-03-18', passport_number: 'U56789012' },
      { first_name: 'Mohammed', last_name: 'Khan', email: 'mohammed.khan@hotmail.com', password: 'Student@123', phone: '+92 300-1234567', gender: 'male', nationality: 'Pakistani', country: 'Pakistan', city: 'Lahore', academic_level: 'bachelors', gpa: 3.55, date_of_birth: '2000-07-04', passport_number: 'P67890123' },
      { first_name: 'Aisha', last_name: 'Okafor', email: 'aisha.okafor@gmail.com', password: 'Student@123', phone: '+234 801-234-5678', gender: 'female', nationality: 'Nigerian', country: 'Nigeria', city: 'Lagos', academic_level: 'bachelors', gpa: 3.78, date_of_birth: '2001-12-01', passport_number: 'N78901234' },
      { first_name: 'Arjun', last_name: 'Nair', email: 'arjun.nair@gmail.com', password: 'Student@123', phone: '+91 9012345678', gender: 'male', nationality: 'Indian', country: 'India', city: 'Bangalore', academic_level: 'masters', gpa: 3.88, date_of_birth: '1998-09-25', passport_number: 'M89012345' },
      { first_name: 'Fatima', last_name: 'Hassan', email: 'fatima.hassan@yahoo.com', password: 'Student@123', phone: '+966 50-123-4567', gender: 'female', nationality: 'Saudi', country: 'Saudi Arabia', city: 'Riyadh', academic_level: 'high_school', gpa: 3.95, date_of_birth: '2003-06-30', passport_number: 'S90123456' },
      { first_name: 'Karthik', last_name: 'Raman', email: 'karthik.raman@gmail.com', password: 'Student@123', phone: '+91 7890123456', gender: 'male', nationality: 'Indian', country: 'India', city: 'Chennai', academic_level: 'bachelors', gpa: 3.62, date_of_birth: '2000-01-14', passport_number: 'T01234567' },
      { first_name: 'Sneha', last_name: 'Joshi', email: 'sneha.joshi@gmail.com', password: 'Student@123', phone: '+91 6789012345', gender: 'female', nationality: 'Indian', country: 'India', city: 'Pune', academic_level: 'bachelors', gpa: 3.80, date_of_birth: '2001-04-08', passport_number: 'V12345678' },
      { first_name: 'Ravi', last_name: 'Gupta', email: 'ravi.gupta@gmail.com', password: 'Student@123', phone: '+91 5678901234', gender: 'male', nationality: 'Indian', country: 'India', city: 'Delhi', academic_level: 'masters', gpa: 3.70, date_of_birth: '1999-10-20', passport_number: 'W23456789' },
    ];

    const createdStudents = [];
    for (const s of studentsData) {
      let student = await Student.findOne({ where: { email: s.email } });
      if (!student) student = await Student.create(s);
      createdStudents.push(student);
    }
    console.log('✅ 12 Students seeded');

    // ===== 4. APPLICATIONS =====
    const statuses = ['draft', 'submitted', 'under_review', 'accepted', 'rejected', 'waitlisted', 'submitted', 'processing'];
    const payStatuses = ['pending', 'completed', 'completed', 'pending', 'completed', 'pending', 'completed', 'partial'];

    for (let i = 0; i < Math.min(createdStudents.length, 8); i++) {
      const st = createdStudents[i];
      const existing = await Application.findOne({ where: { student_id: st.id } });
      if (!existing) {
        const appNumber = `W2V-2026-${String(i + 1).padStart(6, '0')}`;
        await Application.create({
          student_id: st.id,
          application_number: appNumber,
          status: statuses[i % statuses.length],
          payment_status: payStatuses[i % payStatuses.length],
          total_fee: [235, 160, 285, 75, 100, 60, 150, 85][i],
          fee_currency: 'USD',
          personal_details: { first_name: st.first_name, last_name: st.last_name, email: st.email, phone: st.phone },
          academic_history: [{ institution: 'Previous University', degree: 'Bachelors', year: 2022, gpa: st.gpa }],
          test_scores: { ielts: (6 + Math.random() * 2).toFixed(1), gre: Math.floor(300 + Math.random() * 30) },
          statement_of_purpose: `I aspire to pursue higher education to advance my career in technology and make meaningful contributions to society.`,
          submitted_at: statuses[i] !== 'draft' ? new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) : null,
        });
      }
    }
    console.log('✅ 8 Applications seeded');

    // ===== 5. DOCUMENTS =====
    const docTypes = ['passport', 'transcript', 'certificate_10th', 'certificate_12th', 'sop', 'recommendation_letter', 'ielts', 'resume', 'photo', 'bachelors_degree', 'toefl', 'gre'];
    const apps = await Application.findAll({ limit: 8 });

    for (let i = 0; i < Math.min(createdStudents.length, 10); i++) {
      const st = createdStudents[i];
      const docCount = 2 + Math.floor(Math.random() * 3);
      for (let j = 0; j < docCount; j++) {
        const dtype = docTypes[(i * 3 + j) % docTypes.length];
        const existing = await Document.findOne({ where: { student_id: st.id, type: dtype } });
        if (!existing) {
          await Document.create({
            student_id: st.id,
            application_id: apps[i]?.id || null,
            type: dtype,
            name: `${dtype}_${st.first_name.toLowerCase()}`,
            original_name: `${st.first_name}_${dtype}.pdf`,
            file_path: `/uploads/documents/${st.id}/${dtype}.pdf`,
            file_size: Math.floor(100000 + Math.random() * 5000000),
            mime_type: 'application/pdf',
            is_verified: Math.random() > 0.5,
            notes: Math.random() > 0.7 ? 'Document looks authentic and complete.' : null,
          });
        }
      }
    }
    console.log('✅ Documents seeded');

    // ===== 6. PAYMENTS =====
    const gateways = ['razorpay', 'stripe'];
    const payMethods = ['upi', 'card', 'netbanking', 'card', 'wallet', 'card'];

    for (let i = 0; i < Math.min(apps.length, 8); i++) {
      const app = apps[i];
      const st = createdStudents[i];
      const existing = await Payment.findOne({ where: { student_id: st.id } });
      if (!existing) {
        const amt = [235, 160, 285, 75, 100, 60, 150, 85][i];
        const gateway = gateways[i % 2];
        const status = ['completed', 'completed', 'pending', 'completed', 'completed', 'failed', 'completed', 'pending'][i];
        await Payment.create({
          student_id: st.id,
          application_id: app.id,
          amount: amt,
          currency: 'USD',
          gateway,
          gateway_order_id: `${gateway === 'razorpay' ? 'order_' : 'cs_'}${Date.now()}_${i}`,
          gateway_payment_id: status === 'completed' ? `${gateway === 'razorpay' ? 'pay_' : 'pi_'}${Date.now()}_${i}` : null,
          status,
          payment_method: payMethods[i % payMethods.length],
          description: `Application fee payment - ${st.first_name} ${st.last_name}`,
          paid_at: status === 'completed' ? new Date(Date.now() - Math.random() * 20 * 24 * 60 * 60 * 1000) : null,
        });
      }
    }
    console.log('✅ 8 Payments seeded');

    // ===== 7. CRM LEADS =====
    const leadsData = [
      { name: 'Amit Verma', email: 'amit.verma@gmail.com', phone: '+91 9988776655', country: 'India', source: 'website', stage: 'new_lead', priority: 'high', budget: 50000, interested_countries: 'USA, UK', interested_courses: 'Computer Science, MBA' },
      { name: 'Neha Kapoor', email: 'neha.kapoor@outlook.com', phone: '+91 9876501234', country: 'India', source: 'meta_ads', stage: 'contacted', priority: 'medium', budget: 35000, interested_countries: 'Canada', interested_courses: 'Data Science' },
      { name: 'Yuki Tanaka', email: 'yuki.tanaka@yahoo.co.jp', phone: '+81 90-1234-5678', country: 'Japan', source: 'google_ads', stage: 'interested', priority: 'high', budget: 60000, interested_countries: 'USA, Germany', interested_courses: 'Engineering' },
      { name: 'James Wilson', email: 'james.wilson@gmail.com', phone: '+1 555-0123', country: 'United States', source: 'referral', stage: 'application_started', priority: 'medium', budget: 45000, interested_countries: 'UK, Switzerland', interested_courses: 'MBA' },
      { name: 'Pooja Menon', email: 'pooja.menon@gmail.com', phone: '+91 7654321098', country: 'India', source: 'whatsapp', stage: 'application_submitted', priority: 'high', budget: 40000, interested_countries: 'Australia', interested_courses: 'Medicine' },
      { name: 'Ahmed Ibrahim', email: 'ahmed.ibrahim@hotmail.com', phone: '+20 100-123-4567', country: 'Egypt', source: 'manual', stage: 'offer_received', priority: 'low', budget: 25000, interested_countries: 'Germany', interested_courses: 'Mechanical Eng' },
      { name: 'Linh Nguyen', email: 'linh.nguyen@gmail.com', phone: '+84 912-345-678', country: 'Vietnam', source: 'website', stage: 'new_lead', priority: 'medium', budget: 30000, interested_countries: 'Singapore, Australia', interested_courses: 'Business Analytics' },
      { name: 'Carlos Rodriguez', email: 'carlos.rod@gmail.com', phone: '+52 55-1234-5678', country: 'Mexico', source: 'google_ads', stage: 'contacted', priority: 'high', budget: 55000, interested_countries: 'USA, Canada', interested_courses: 'CS, Data Science' },
      { name: 'Deepak Shetty', email: 'deepak.shetty@gmail.com', phone: '+91 8899001122', country: 'India', source: 'meta_ads', stage: 'interested', priority: 'medium', budget: 38000, interested_countries: 'UK, Ireland', interested_courses: 'Finance, MBA' },
      { name: 'Lisa Kim', email: 'lisa.kim@gmail.com', phone: '+82 10-1234-5678', country: 'South Korea', source: 'referral', stage: 'new_lead', priority: 'high', budget: 70000, interested_countries: 'USA', interested_courses: 'AI, Machine Learning' },
      { name: 'Suresh Babu', email: 'suresh.babu@gmail.com', phone: '+91 7788990011', country: 'India', source: 'website', stage: 'application_started', priority: 'low', budget: 20000, interested_countries: 'Germany', interested_courses: 'Engineering' },
      { name: 'Maria Santos', email: 'maria.santos@gmail.com', phone: '+55 11-91234-5678', country: 'Brazil', source: 'whatsapp', stage: 'contacted', priority: 'medium', budget: 42000, interested_countries: 'Canada, Australia', interested_courses: 'Healthcare' },
    ];

    for (const l of leadsData) {
      const exists = await Lead.findOne({ where: { email: l.email } });
      if (!exists) {
        await Lead.create({
          name: l.name,
          email: l.email,
          phone: l.phone,
          country: l.country,
          source: l.source,
          stage: l.stage,
          interested_in: { countries: l.interested_countries, courses: l.interested_courses, budget: l.budget },
          notes: `Initial inquiry about studying abroad. Interested in ${l.interested_courses}. Budget: $${l.budget}.`,
          tags: [l.source, l.country.toLowerCase()],
          last_contacted: l.stage !== 'new_lead' ? new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000) : null,
        });
      }
    }
    console.log('✅ 12 CRM Leads seeded');

    console.log('\n🎉 All dummy data seeded successfully!');
    console.log('📊 Summary:');
    console.log(`   Admin Users: ${await Admin.count()}`);
    console.log(`   Universities: ${await University.count()}`);
    console.log(`   Courses: ${await Course.count()}`);
    console.log(`   Students: ${await Student.count()}`);
    console.log(`   Applications: ${await Application.count()}`);
    console.log(`   Documents: ${await Document.count()}`);
    console.log(`   Payments: ${await Payment.count()}`);
    console.log(`   CRM Leads: ${await Lead.count()}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedData();

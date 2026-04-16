/**
 * Helper functions and default templates for university seed data
 */

// Standard documents for Indian universities
const indianDocs = [
  { name: '10th & 12th Marksheets', required: true, desc: 'Original or attested copies of board exam marksheets' },
  { name: 'Graduation Degree/Certificate', required: true, desc: 'For PG admissions - original or provisional degree certificate' },
  { name: 'Entrance Exam Scorecard', required: true, desc: 'JEE/CUET/University-specific entrance exam scores' },
  { name: 'Transfer Certificate', required: true, desc: 'TC from last attended institution' },
  { name: 'Migration Certificate', required: true, desc: 'Required for students from other states/universities' },
  { name: 'Aadhar Card', required: true, desc: 'Government-issued identity proof' },
  { name: 'Passport Size Photos', required: true, desc: '6-8 recent passport size photographs' },
  { name: 'Category Certificate', required: false, desc: 'For SC/ST/OBC candidates seeking reservation benefits' },
  { name: 'Income Certificate', required: false, desc: 'For scholarship and fee concession applications' },
  { name: 'Gap Certificate', required: false, desc: 'If there is a gap year between studies' },
];

// Standard documents for international universities
const intlDocs = [
  { name: 'Valid Passport', required: true, desc: 'Must be valid for at least 6 months beyond enrollment' },
  { name: 'Academic Transcripts', required: true, desc: 'Official transcripts from all previously attended institutions' },
  { name: 'Degree Certificates', required: true, desc: 'Original or attested copies of completed degrees' },
  { name: 'Statement of Purpose', required: true, desc: '500-1000 words explaining your goals and motivation' },
  { name: 'Letters of Recommendation', required: true, desc: '2-3 letters from academic/professional references' },
  { name: 'Standardized Test Scores', required: true, desc: 'SAT/ACT for UG, GRE/GMAT for PG programs' },
  { name: 'English Proficiency (TOEFL/IELTS)', required: true, desc: 'TOEFL iBT 100+ or IELTS 7.0+ required' },
  { name: 'Resume/CV', required: false, desc: 'For graduate and professional programs' },
  { name: 'Portfolio', required: false, desc: 'For design, architecture, and arts programs' },
  { name: 'Financial Proof', required: true, desc: 'Bank statements showing ability to fund education' },
];

// Generate fees data
function makeFees(app, tMin, tMax, cur, housing, meals, books, insurance) {
  const symbols = { INR: '₹', USD: '$', GBP: '£', EUR: '€' };
  const s = symbols[cur] || cur;
  const total = cur === 'INR'
    ? `Approx ${s}${(tMin + housing + meals + books + insurance).toLocaleString('en-IN')} - ${s}${(tMax + housing + meals + books + insurance).toLocaleString('en-IN')}/year`
    : `Approx ${s}${(tMin + housing + meals + books + insurance).toLocaleString()} - ${s}${(tMax + housing + meals + books + insurance).toLocaleString()}/year`;
  return { application: app, tuitionMin: tMin, tuitionMax: tMax, currency: cur, housing, meals, books, insurance, total };
}

// Common course templates for Indian engineering universities
function engCourses(slug, tFee, cur) {
  const base = [
    { n: 'B.Tech in Computer Science & Engineering', l: 'bachelors', dur: '4 years', dy: 4, t: tFee, d: 'Engineering', m: 'full_time', i: ['July'] },
    { n: 'B.Tech in Electronics & Communication', l: 'bachelors', dur: '4 years', dy: 4, t: Math.round(tFee * 0.9), d: 'Engineering', m: 'full_time', i: ['July'] },
    { n: 'B.Tech in Mechanical Engineering', l: 'bachelors', dur: '4 years', dy: 4, t: Math.round(tFee * 0.85), d: 'Engineering', m: 'full_time', i: ['July'] },
    { n: 'B.Tech in Civil Engineering', l: 'bachelors', dur: '4 years', dy: 4, t: Math.round(tFee * 0.8), d: 'Engineering', m: 'full_time', i: ['July'] },
    { n: 'B.Tech in AI & Machine Learning', l: 'bachelors', dur: '4 years', dy: 4, t: Math.round(tFee * 1.1), d: 'Engineering', m: 'full_time', i: ['July'] },
    { n: 'M.Tech in Computer Science', l: 'masters', dur: '2 years', dy: 2, t: Math.round(tFee * 0.7), d: 'Engineering', m: 'full_time', i: ['July'] },
    { n: 'MBA', l: 'masters', dur: '2 years', dy: 2, t: Math.round(tFee * 1.5), d: 'Management', m: 'full_time', i: ['July'] },
    { n: 'BBA', l: 'bachelors', dur: '3 years', dy: 3, t: Math.round(tFee * 0.6), d: 'Management', m: 'full_time', i: ['July'] },
    { n: 'MCA', l: 'masters', dur: '2 years', dy: 2, t: Math.round(tFee * 0.7), d: 'Computer Applications', m: 'full_time', i: ['July'] },
    { n: 'B.Tech in Data Science', l: 'bachelors', dur: '4 years', dy: 4, t: Math.round(tFee * 1.05), d: 'Engineering', m: 'full_time', i: ['July'] },
  ];
  return base.map(c => ({
    name: c.n, slug: `${slug}-${c.n.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    level: c.l, duration: c.dur, duration_years: c.dy,
    tuition_fee: c.t, tuition_fee_currency: cur, fee_per: 'year',
    department: c.d, mode: c.m, intake_months: c.i,
    description: `${c.n} at a top Indian university`, is_active: true
  }));
}

// Generate standard Indian university scholarships
function makeScholarships(name) {
  return [
    { name: 'Merit Scholarship', amount: 'Up to 100% tuition waiver', eligibility: 'Top rankers in entrance exams', deadline: 'June 30' },
    { name: `${name} Need-Based Aid`, amount: '25% - 50% tuition waiver', eligibility: 'Students with family income < ₹8 LPA', deadline: 'July 15' },
    { name: 'Sports Excellence Scholarship', amount: '₹50,000 - ₹2,00,000/year', eligibility: 'National/State level sports achievers', deadline: 'August 1' },
    { name: 'SC/ST/OBC Scholarship', amount: 'Full tuition + stipend', eligibility: 'Government-approved category students', deadline: 'As per government norms' },
  ];
}

module.exports = { indianDocs, intlDocs, makeFees, engCourses, makeScholarships };

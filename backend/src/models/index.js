const Student = require('./Student');
const Admin = require('./Admin');
const University = require('./University');
const Course = require('./Course');
const Application = require('./Application');
const ApplicationUniversity = require('./ApplicationUniversity');
const Document = require('./Document');
const Payment = require('./Payment');
const { CartItem, LoanRequest, Lead, Message, Notification } = require('./Others');
const Setting = require('./Setting');
const UniversityGallery = require('./UniversityGallery');
const MasterApplication = require('./MasterApplication');
const ConsultationBooking = require('./ConsultationBooking');
const Coupon = require('./Coupon');
const Agent = require('./Agent');
const WalletTransaction = require('./WalletTransaction');
const PredictorLead = require('./PredictorLead');
const AdmissionReceipt = require('./AdmissionReceipt');
const { WhatsAppConfig, WhatsAppAlert, WhatsAppLog } = require('./WhatsApp');

// ===== ASSOCIATIONS =====

// University - Courses
University.hasMany(Course, { foreignKey: 'university_id', as: 'courses' });
Course.belongsTo(University, { foreignKey: 'university_id', as: 'university' });

// University - Gallery
University.hasMany(UniversityGallery, { foreignKey: 'university_id', as: 'gallery' });
UniversityGallery.belongsTo(University, { foreignKey: 'university_id', as: 'university' });

// Student - Applications
Student.hasMany(Application, { foreignKey: 'student_id', as: 'applications' });
Application.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

// Application - ApplicationUniversities
Application.hasMany(ApplicationUniversity, { foreignKey: 'application_id', as: 'applicationUniversities' });
ApplicationUniversity.belongsTo(Application, { foreignKey: 'application_id', as: 'application' });

// University - ApplicationUniversities
University.hasMany(ApplicationUniversity, { foreignKey: 'university_id', as: 'applicationUniversities' });
ApplicationUniversity.belongsTo(University, { foreignKey: 'university_id', as: 'university' });

// Course - ApplicationUniversities
Course.hasMany(ApplicationUniversity, { foreignKey: 'course_id', as: 'applicationUniversities' });
ApplicationUniversity.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

// Student - Documents
Student.hasMany(Document, { foreignKey: 'student_id', as: 'documents' });
Document.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

// Student - Admission Receipts
Student.hasMany(AdmissionReceipt, { foreignKey: 'student_id', as: 'admissionReceipts' });
AdmissionReceipt.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

// Application - Documents
Application.hasMany(Document, { foreignKey: 'application_id', as: 'documents' });
Document.belongsTo(Application, { foreignKey: 'application_id', as: 'application' });

// Student - Payments
Student.hasMany(Payment, { foreignKey: 'student_id', as: 'payments' });
Payment.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

// Application - Payments
Application.hasMany(Payment, { foreignKey: 'application_id', as: 'payments' });
Payment.belongsTo(Application, { foreignKey: 'application_id', as: 'application' });

// Student - CartItems
Student.hasMany(CartItem, { foreignKey: 'student_id', as: 'cartItems' });
CartItem.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
CartItem.belongsTo(University, { foreignKey: 'university_id', as: 'university' });
CartItem.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

// Student - LoanRequests
Student.hasMany(LoanRequest, { foreignKey: 'student_id', as: 'loanRequests' });
LoanRequest.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

// Admin - Lead assignment
Admin.hasMany(Lead, { foreignKey: 'assigned_to', as: 'assignedLeads' });
Lead.belongsTo(Admin, { foreignKey: 'assigned_to', as: 'assignedAdmin' });

// Agent - Students/MasterApplications
Agent.hasMany(Student, { foreignKey: 'referred_by_agent_id', as: 'referredStudents' });
Student.belongsTo(Agent, { foreignKey: 'referred_by_agent_id', as: 'referredByAgent' });

Agent.hasMany(MasterApplication, { foreignKey: 'referred_by_agent_id', as: 'referredApplications' });
MasterApplication.belongsTo(Agent, { foreignKey: 'referred_by_agent_id', as: 'referredByAgent' });

// Agent - Wallet Transactions
Agent.hasMany(WalletTransaction, { foreignKey: 'agent_id', as: 'walletTransactions' });
WalletTransaction.belongsTo(Agent, { foreignKey: 'agent_id', as: 'agent' });

module.exports = {
  Student,
  Admin,
  University,
  Course,
  Application,
  ApplicationUniversity,
  Document,
  Payment,
  CartItem,
  LoanRequest,
  Lead,
  Message,
  Notification,
  Setting,
  UniversityGallery,
  MasterApplication,
  ConsultationBooking,
  Coupon,
  Agent,
  WalletTransaction,
  PredictorLead,
  AdmissionReceipt,
  WhatsAppConfig,
  WhatsAppAlert,
  WhatsAppLog
};

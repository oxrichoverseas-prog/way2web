const jwt = require('jsonwebtoken');
const config = require('../config');
const { Student, Admin, Agent } = require('../models');

// Authenticate JWT token
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.secret);
    
    if (decoded.role === 'student') {
      const student = await Student.findByPk(decoded.id);
      if (!student || !student.is_active) {
        return res.status(401).json({ success: false, message: 'Invalid or inactive account.' });
      }
      req.user = { ...student.toJSON(), role: 'student' };
    } else if (decoded.role === 'agent') {
      const agent = await Agent.findByPk(decoded.id);
      if (!agent || agent.status === 'REJECTED' || agent.status === 'FROZEN') {
        return res.status(401).json({ success: false, message: 'Invalid or inactive agent account.' });
      }
      req.user = { ...agent.toJSON(), role: 'agent' };
    } else {
      const admin = await Admin.findByPk(decoded.id);
      if (!admin || !admin.is_active) {
        return res.status(401).json({ success: false, message: 'Invalid or inactive account.' });
      }
      req.user = { ...admin.toJSON(), role: admin.role };
    }

    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired.' });
    }
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }
};

// Check if user is student
const isStudent = (req, res, next) => {
  if (req.userRole !== 'student') {
    return res.status(403).json({ success: false, message: 'Access denied. Students only.' });
  }
  next();
};

// Check if user is agent
const isAgent = (req, res, next) => {
  if (req.userRole !== 'agent') {
    return res.status(403).json({ success: false, message: 'Access denied. Agents only.' });
  }
  next();
};

// Check if user is admin
const isAdmin = (req, res, next) => {
  const adminRoles = ['super_admin', 'admin', 'manager', 'counselor'];
  if (!adminRoles.includes(req.userRole)) {
    return res.status(403).json({ success: false, message: 'Access denied. Admins only.' });
  }
  next();
};

// Check if user is super admin
const isSuperAdmin = (req, res, next) => {
  if (req.userRole !== 'super_admin') {
    return res.status(403).json({ success: false, message: 'Access denied. Super admin only.' });
  }
  next();
};

// Generate JWT token
const generateToken = (payload) => {
  return jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
};

module.exports = { authenticate, isStudent, isAgent, isAdmin, isSuperAdmin, generateToken };

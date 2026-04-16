const { Document } = require('../models');
const path = require('path');
const fs = require('fs');

// Upload document
exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    const { type, application_id, name } = req.body;

    const document = await Document.create({
      student_id: req.userId,
      application_id: application_id || null,
      type: type || 'other',
      name: name || req.file.originalname,
      original_name: req.file.originalname,
      file_path: req.file.path,
      file_size: req.file.size,
      mime_type: req.file.mimetype
    });

    res.status(201).json({ success: true, message: 'Document uploaded.', data: document });
  } catch (error) {
    console.error('Upload document error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Upload multiple documents
exports.uploadMultipleDocuments = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded.' });
    }

    const { application_id, types } = req.body;
    const typeList = types ? JSON.parse(types) : [];

    const documents = [];
    for (let i = 0; i < req.files.length; i++) {
      const file = req.files[i];
      const doc = await Document.create({
        student_id: req.userId,
        application_id: application_id || null,
        type: typeList[i] || 'other',
        name: file.originalname,
        original_name: file.originalname,
        file_path: file.path,
        file_size: file.size,
        mime_type: file.mimetype
      });
      documents.push(doc);
    }

    res.status(201).json({ success: true, message: 'Documents uploaded.', data: documents });
  } catch (error) {
    console.error('Upload documents error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Get student documents
exports.getMyDocuments = async (req, res) => {
  try {
    const { type, application_id } = req.query;
    const where = { student_id: req.userId };
    if (type) where.type = type;
    if (application_id) where.application_id = application_id;

    const documents = await Document.findAll({
      where,
      order: [['created_at', 'DESC']]
    });

    res.json({ success: true, data: documents });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Delete document
exports.deleteDocument = async (req, res) => {
  try {
    const document = await Document.findOne({
      where: { id: req.params.id, student_id: req.userId }
    });

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    // Delete file from disk
    if (fs.existsSync(document.file_path)) {
      fs.unlinkSync(document.file_path);
    }

    await document.destroy();
    res.json({ success: true, message: 'Document deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Download document
exports.downloadDocument = async (req, res) => {
  try {
    const document = await Document.findByPk(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    if (!fs.existsSync(document.file_path)) {
      return res.status(404).json({ success: false, message: 'File not found on server.' });
    }

    res.download(document.file_path, document.original_name);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Admin: Get all documents
exports.getAllDocuments = async (req, res) => {
  try {
    const { page = 1, limit = 20, student_id, type, verified } = req.query;
    const where = {};
    if (student_id) where.student_id = student_id;
    if (type) where.type = type;
    if (verified !== undefined) where.is_verified = verified === 'true';

    const { count, rows } = await Document.findAndCountAll({
      where,
      include: [{ model: require('../models').Student, as: 'student', attributes: ['first_name', 'last_name', 'email'] }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit)
    });

    res.json({
      success: true,
      data: {
        documents: rows,
        pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Admin: Verify document
exports.verifyDocument = async (req, res) => {
  try {
    const document = await Document.findByPk(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    await document.update({
      is_verified: true,
      verified_by: req.userId,
      verified_at: new Date(),
      notes: req.body.notes || null
    });

    res.json({ success: true, message: 'Document verified.', data: document });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

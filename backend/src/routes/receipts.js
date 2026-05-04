const router = require('express').Router();
const { AdmissionReceipt, Student } = require('../models');
const { authenticate, isAdmin } = require('../middleware/auth');
const { upload, setUploadDir } = require('../middleware/upload');

// Get receipts for logged-in student
router.get('/my-receipts', authenticate, async (req, res) => {
  try {
    const receipts = await AdmissionReceipt.findAll({
      where: { student_id: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, data: receipts });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin: Get receipts for a specific student
router.get('/student/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const receipts = await AdmissionReceipt.findAll({
      where: { student_id: req.params.id },
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, data: receipts });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin: Upload a receipt for a student
router.post('/', authenticate, isAdmin, setUploadDir('receipts'), upload.single('file'), async (req, res) => {
  try {
    const { student_id, title } = req.body;
    
    if (!student_id || !title || !req.file) {
      return res.status(400).json({ success: false, message: 'Student ID, Title, and File are required.' });
    }

    const receipt = await AdmissionReceipt.create({
      student_id,
      title,
      file_url: `/uploads/receipts/${req.file.filename}`
    });

    res.status(201).json({ success: true, message: 'Receipt uploaded successfully.', data: receipt });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin: Delete a receipt
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const receipt = await AdmissionReceipt.findByPk(req.params.id);
    if (!receipt) return res.status(404).json({ success: false, message: 'Receipt not found.' });
    
    await receipt.destroy();
    res.json({ success: true, message: 'Receipt deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;

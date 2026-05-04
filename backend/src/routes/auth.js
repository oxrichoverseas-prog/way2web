const router = require('express').Router();
const auth = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { upload, setUploadDir } = require('../middleware/upload');
const { Student } = require('../models');

const { Notification } = require('../models');

router.post('/register', auth.registerStudent);
router.post('/login', auth.loginStudent);
router.post('/admin/login', auth.loginAdmin);
router.get('/profile', authenticate, auth.getProfile);
router.put('/profile', authenticate, auth.updateProfile);
router.put('/change-password', authenticate, auth.changePassword);

// ===== STUDENT PROFILE PHOTO UPLOAD =====
router.post('/profile/photo', authenticate, setUploadDir('profiles'), upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No photo uploaded.' });
    }
    const profile_image = `/uploads/profiles/${req.file.filename}`;
    await Student.update({ profile_image }, { where: { id: req.userId } });
    const student = await Student.findByPk(req.userId);
    res.json({ success: true, message: 'Profile photo updated!', data: { profile_image, student } });
  } catch (error) {
    console.error('Profile photo upload error:', error);
    res.status(500).json({ success: false, message: 'Failed to upload photo.' });
  }
});

// ===== STUDENT NOTIFICATIONS =====
router.get('/notifications', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 30 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await Notification.findAndCountAll({
      where: { user_type: 'student', user_id: req.userId },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    const unreadCount = await Notification.count({
      where: { user_type: 'student', user_id: req.userId, is_read: false }
    });

    res.json({
      success: true,
      data: { notifications: rows, unreadCount },
      pagination: { total: count, page: parseInt(page), pages: Math.ceil(count / limit) }
    });
  } catch (error) {
    console.error('Student notifications error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Mark notification as read
router.put('/notifications/:id/read', authenticate, async (req, res) => {
  try {
    await Notification.update(
      { is_read: true, read_at: new Date() },
      { where: { id: req.params.id, user_type: 'student', user_id: req.userId } }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Mark all notifications as read
router.put('/notifications/read-all', authenticate, async (req, res) => {
  try {
    await Notification.update(
      { is_read: true, read_at: new Date() },
      { where: { user_type: 'student', user_id: req.userId, is_read: false } }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

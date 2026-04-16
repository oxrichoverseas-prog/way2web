const router = require('express').Router();
const doc = require('../controllers/documentController');
const { authenticate, isStudent, isAdmin } = require('../middleware/auth');
const { upload, setUploadDir } = require('../middleware/upload');

router.post('/upload', authenticate, isStudent, setUploadDir('documents'), upload.single('file'), doc.uploadDocument);
router.post('/upload-multiple', authenticate, isStudent, setUploadDir('documents'), upload.array('files', 10), doc.uploadMultipleDocuments);
router.get('/my', authenticate, isStudent, doc.getMyDocuments);
router.delete('/:id', authenticate, isStudent, doc.deleteDocument);
router.get('/download/:id', authenticate, doc.downloadDocument);

// Admin
router.get('/all', authenticate, isAdmin, doc.getAllDocuments);
router.put('/:id/verify', authenticate, isAdmin, doc.verifyDocument);

module.exports = router;

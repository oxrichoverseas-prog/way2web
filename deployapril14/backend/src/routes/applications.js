const router = require('express').Router();
const app = require('../controllers/applicationController');
const { authenticate, isStudent, isAdmin } = require('../middleware/auth');

router.post('/', authenticate, isStudent, app.createApplication);
router.get('/my', authenticate, isStudent, app.getMyApplications);
router.get('/:id', authenticate, app.getApplication);
router.put('/:id', authenticate, isStudent, app.updateApplication);
router.post('/:id/submit', authenticate, isStudent, app.submitApplication);

// Admin
router.get('/', authenticate, isAdmin, app.getAllApplications);
router.put('/:id/status', authenticate, isAdmin, app.updateApplicationStatus);

module.exports = router;

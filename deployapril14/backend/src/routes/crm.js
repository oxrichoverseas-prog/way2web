const router = require('express').Router();
const crm = require('../controllers/crmController');
const { authenticate, isAdmin } = require('../middleware/auth');

router.get('/leads', authenticate, isAdmin, crm.getLeads);
router.get('/leads/stats', authenticate, isAdmin, crm.getLeadStats);
router.post('/leads', authenticate, isAdmin, crm.createLead);
router.put('/leads/:id', authenticate, isAdmin, crm.updateLead);
router.post('/leads/:id/note', authenticate, isAdmin, crm.addLeadNote);
router.put('/leads/:id/assign', authenticate, isAdmin, crm.assignLead);
router.delete('/leads/:id', authenticate, isAdmin, crm.deleteLead);

module.exports = router;

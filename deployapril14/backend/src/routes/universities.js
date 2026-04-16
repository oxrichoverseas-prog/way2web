const router = require('express').Router();
const uni = require('../controllers/universityController');
const { authenticate, isAdmin } = require('../middleware/auth');
const { upload, setUploadDir } = require('../middleware/upload');

router.get('/', uni.getUniversities);
router.get('/featured', uni.getFeaturedUniversities);
router.get('/countries', uni.getCountries);
router.get('/states', uni.getStates);
router.get('/:id', uni.getUniversity);

// Admin routes
router.post('/', authenticate, isAdmin, uni.createUniversity);
router.put('/:id/logo', authenticate, isAdmin, setUploadDir('university-logos'), upload.single('logo'), uni.uploadLogo);
router.put('/:id', authenticate, isAdmin, uni.updateUniversity);
router.delete('/:id', authenticate, isAdmin, uni.deleteUniversity);

// Course routes
router.post('/courses', authenticate, isAdmin, uni.createCourse);
router.put('/courses/:id', authenticate, isAdmin, uni.updateCourse);
router.delete('/courses/:id', authenticate, isAdmin, uni.deleteCourse);

// Gallery routes
router.get('/:id/gallery', uni.getGallery);
router.post('/:id/gallery', authenticate, isAdmin, setUploadDir('gallery'), upload.array('images', 20), uni.uploadGalleryImages);
router.delete('/:id/gallery/:imageId', authenticate, isAdmin, uni.deleteGalleryImage);

module.exports = router;


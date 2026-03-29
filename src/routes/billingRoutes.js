const express = require('express');
const multer = require('multer');
const { uploadBillingData, getBillingData } = require('../controllers/billingController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.mimetype === 'application/vnd.ms-excel') {
      cb(null, true);
    } else {
      cb(new Error('Only CSV format is allowed'), false);
    }
  }
});

// All billing routes are protected
router.use(protect);

router.post('/upload', upload.single('file'), uploadBillingData);
router.get('/:companyId', getBillingData);

module.exports = router;

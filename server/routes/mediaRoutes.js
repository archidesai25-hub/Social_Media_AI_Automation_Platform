const express = require('express');
const router = express.Router();
const { getMedia, uploadMedia, deleteMedia } = require('../controllers/mediaController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect);

router.route('/')
  .get(getMedia)
  .post(upload.single('image'), uploadMedia);

router.route('/:id')
  .delete(deleteMedia);

module.exports = router;

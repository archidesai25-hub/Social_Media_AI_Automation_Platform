const express = require('express');
const router = express.Router();
const {
  generateAIContent,
  improveAIContent,
  generateAIHashtags,
  getAIGenerations
} = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/generations', getAIGenerations);
router.post('/generate-content', generateAIContent);
router.post('/improve-content', improveAIContent);
router.post('/generate-hashtags', generateAIHashtags);

module.exports = router;

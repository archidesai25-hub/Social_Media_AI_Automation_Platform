const express = require('express');
const router = express.Router();
const {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  publishPostNow
} = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/:id/publish', publishPostNow);

router.route('/')
  .get(getPosts)
  .post(createPost);

router.route('/:id')
  .get(getPostById)
  .put(updatePost)
  .delete(deletePost);

module.exports = router;

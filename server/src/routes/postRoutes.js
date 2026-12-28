const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const auth = require('../middleware/auth');
const authorizeOwnership = require('../middleware/authorizeOwnership');
const Post = require('../models/Post');

const postOwnership = authorizeOwnership({
  Model: Post,
  idParam: 'postId',
  resourceName: 'Post',
  requestProperty: 'post'
});

router.post('/', auth,  postController.createPost);
router.get('/', postController.getAllPosts);
router.put('/:postId', auth, postOwnership, postController.updatePost);
router.delete('/:postId', auth, postOwnership, postController.deletePost);

module.exports = router;

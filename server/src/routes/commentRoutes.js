const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const auth = require('../middleware/auth');
const authorizeOwnership = require('../middleware/authorizeOwnership');
const Comment = require('../models/Comment');

const commentOwnership = authorizeOwnership({
  Model: Comment,
  idParam: 'commentId',
  resourceName: 'Comment',
  requestProperty: 'comment'
});

router.get('/:postId/comments', commentController.getCommentsByPost);
router.post('/:postId/comments', auth, commentController.createComment);
router.put('/:postId/comments/:commentId', auth, commentOwnership, commentController.updateComment);
router.delete('/comments/:commentId', auth, commentOwnership, commentController.deleteComment);

module.exports = router;

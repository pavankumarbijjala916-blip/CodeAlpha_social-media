const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const auth = require('../middleware/auth');

router.post('/', auth, commentController.createComment);
router.get('/:postId', auth, commentController.getPostComments);
router.delete('/:id', auth, commentController.deleteComment);

module.exports = router;

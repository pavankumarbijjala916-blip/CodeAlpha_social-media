const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const auth = require('../middleware/auth');

router.post('/', auth, postController.createPost);
router.get('/', auth, postController.getFeed);
router.get('/user/:userId', auth, postController.getUserPosts);
router.put('/:id', auth, postController.deletePost); // Can be edit but requirement said delete
router.delete('/:id', auth, postController.deletePost);
router.post('/like/:id', auth, postController.likePost);
router.delete('/unlike/:id', auth, postController.unlikePost);

module.exports = router;

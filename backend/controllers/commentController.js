const { db } = require('../config/firebase');

exports.createComment = async (req, res) => {
    try {
        const { postId, content } = req.body;
        
        const commentRef = await db.collection('comments').add({
            postId,
            userId: req.user.id,
            content,
            createdAt: new Date().toISOString()
        });

        const commentDoc = await commentRef.get();
        const userDoc = await db.collection('users').doc(req.user.id).get();
        const userData = userDoc.exists ? userDoc.data() : { username: 'Unknown' };

        res.status(201).json({
            _id: commentRef.id,
            ...commentDoc.data(),
            user: { _id: req.user.id, ...userData }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error creating comment', error: error.message });
    }
};

exports.getPostComments = async (req, res) => {
    try {
        const commentsSnapshot = await db.collection('comments')
            .where('postId', '==', req.params.postId)
            .get();

        const comments = [];
        for (const doc of commentsSnapshot.docs) {
            const data = doc.data();
            const uDoc = await db.collection('users').doc(data.userId).get();
            const userData = uDoc.exists ? uDoc.data() : { username: 'Unknown' };
            
            comments.push({
                _id: doc.id,
                ...data,
                user: { _id: data.userId, ...userData }
            });
        }

        // Sort manually
        comments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json(comments);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching comments', error: error.message });
    }
};

exports.deleteComment = async (req, res) => {
    try {
        const commentId = req.params.id;
        const commentRef = db.collection('comments').doc(commentId);
        const commentDoc = await commentRef.get();

        if (!commentDoc.exists) return res.status(404).json({ message: 'Comment not found' });
        if (commentDoc.data().userId !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

        await commentRef.delete();
        res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting comment', error: error.message });
    }
};

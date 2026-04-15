const { db } = require('../config/firebase');
const admin = require('firebase-admin');

exports.createPost = async (req, res) => {
    try {
        const { content, image } = req.body;
        
        // Add post to Firestore
        const postRef = await db.collection('posts').add({
            userId: req.user.id,
            content,
            image: image || null,
            likes: [],
            createdAt: new Date().toISOString()
        });

        const postDoc = await postRef.get();
        
        // Fetch user data to include in response
        const userDoc = await db.collection('users').doc(req.user.id).get();
        const userData = userDoc.exists ? userDoc.data() : { username: 'Unknown' };

        res.status(201).json({
            _id: postRef.id,
            ...postDoc.data(),
            user: { _id: req.user.id, ...userData }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error creating post', error: error.message });
    }
};

exports.getFeed = async (req, res) => {
    try {
        const postsSnapshot = await db.collection('posts')
            .orderBy('createdAt', 'desc')
            .limit(20)
            .get();

        const posts = [];
        const userIds = new Set();
        
        postsSnapshot.forEach(doc => {
            const data = doc.data();
            posts.push({ _id: doc.id, ...data });
            userIds.add(data.userId);
        });

        // Fetch users in batch (or individually if small set)
        const users = {};
        for (const uid of userIds) {
            const uDoc = await db.collection('users').doc(uid).get();
            users[uid] = uDoc.exists ? { _id: uid, ...uDoc.data() } : { _id: uid, username: 'Unknown' };
        }

        const result = posts.map(p => ({
            ...p,
            user: users[p.userId]
        }));

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching feed', error: error.message });
    }
};

exports.getUserPosts = async (req, res) => {
    try {
        const userId = req.params.userId;
        const postsSnapshot = await db.collection('posts')
            .where('userId', '==', userId)
            // .orderBy('createdAt', 'desc') // Requires index in Firestore, skip for now for simplicity
            .get();

        const posts = [];
        const uDoc = await db.collection('users').doc(userId).get();
        const userData = uDoc.exists ? { _id: userId, ...uDoc.data() } : { _id: userId, username: 'Unknown' };

        postsSnapshot.forEach(doc => {
            posts.push({ 
                _id: doc.id, 
                ...doc.data(),
                user: userData
            });
        });

        // Sort manually if index isn't created
        posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user posts', error: error.message });
    }
};

exports.likePost = async (req, res) => {
    try {
        const postId = req.params.id;
        const userId = req.user.id;
        const postRef = db.collection('posts').doc(postId);
        const postDoc = await postRef.get();

        if (!postDoc.exists) return res.status(404).json({ message: 'Post not found' });

        const data = postDoc.data();
        if (data.likes.includes(userId)) {
            return res.status(400).json({ message: 'Post already liked' });
        }

        await postRef.update({
            likes: admin.firestore.FieldValue.arrayUnion(userId)
        });

        const updatedDoc = await postRef.get();
        res.json({ likes: updatedDoc.data().likes.length });
    } catch (error) {
        res.status(500).json({ message: 'Error liking post', error: error.message });
    }
};

exports.unlikePost = async (req, res) => {
    try {
        const postId = req.params.id;
        const userId = req.user.id;
        const postRef = db.collection('posts').doc(postId);

        await postRef.update({
            likes: admin.firestore.FieldValue.arrayRemove(userId)
        });

        const updatedDoc = await postRef.get();
        res.json({ likes: updatedDoc.data().likes.length });
    } catch (error) {
        res.status(500).json({ message: 'Error unliking post', error: error.message });
    }
};

exports.deletePost = async (req, res) => {
    try {
        const postId = req.params.id;
        const postRef = db.collection('posts').doc(postId);
        const postDoc = await postRef.get();

        if (!postDoc.exists) return res.status(404).json({ message: 'Post not found' });
        if (postDoc.data().userId !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

        await postRef.delete();
        res.json({ message: 'Post deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting post', error: error.message });
    }
};

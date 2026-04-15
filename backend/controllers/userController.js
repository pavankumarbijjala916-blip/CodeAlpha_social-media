const { db } = require('../config/firebase');

exports.getProfile = async (req, res) => {
    try {
        const userId = req.params.id;
        const userDoc = await db.collection('users').doc(userId).get();
        if (!userDoc.exists) return res.status(404).json({ message: 'User not found' });
        
        const userData = userDoc.data();
        let isFollowing = false;

        if (req.user) {
            const followQuery = await db.collection('followers')
                .where('follower', '==', req.user.id)
                .where('following', '==', userId)
                .get();
            isFollowing = !followQuery.empty;
        }

        res.json({ user: { id: userId, ...userData }, isFollowing });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching profile', error: error.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { bio, profilePicture } = req.body;
        const userId = req.params.id;

        if (userId !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

        const updateData = {};
        if (bio !== undefined) updateData.bio = bio;
        if (profilePicture !== undefined) updateData.profilePicture = profilePicture;

        await db.collection('users').doc(userId).update(updateData);
        
        const updatedDoc = await db.collection('users').doc(userId).get();
        res.json({ id: userId, ...updatedDoc.data() });
    } catch (error) {
        res.status(500).json({ message: 'Error updating profile', error: error.message });
    }
};

exports.followUser = async (req, res) => {
    try {
        const targetId = req.params.id;
        const followerId = req.user.id;

        if (targetId === followerId) return res.status(400).json({ message: 'You cannot follow yourself' });

        const followRef = db.collection('followers').doc(`${followerId}_${targetId}`);
        const followDoc = await followRef.get();

        if (followDoc.exists) return res.status(400).json({ message: 'Already following' });

        // Atomic update
        const batch = db.batch();
        batch.set(followRef, {
            follower: followerId,
            following: targetId,
            createdAt: new Date().toISOString()
        });
        
        batch.update(db.collection('users').doc(followerId), {
            followingCount: admin.firestore.FieldValue.increment(1)
        });
        batch.update(db.collection('users').doc(targetId), {
            followersCount: admin.firestore.FieldValue.increment(1)
        });

        await batch.commit();
        res.json({ message: 'Followed successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error following user', error: error.message });
    }
};

exports.unfollowUser = async (req, res) => {
    try {
        const targetId = req.params.id;
        const followerId = req.user.id;

        const followRef = db.collection('followers').doc(`${followerId}_${targetId}`);
        const followDoc = await followRef.get();

        if (!followDoc.exists) return res.status(400).json({ message: 'Not following this user' });

        const batch = db.batch();
        batch.delete(followRef);
        batch.update(db.collection('users').doc(followerId), {
            followingCount: admin.firestore.FieldValue.increment(-1)
        });
        batch.update(db.collection('users').doc(targetId), {
            followersCount: admin.firestore.FieldValue.increment(-1)
        });

        await batch.commit();
        res.json({ message: 'Unfollowed successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error unfollowing user', error: error.message });
    }
};

// Help with admin.firestore access
const admin = require('firebase-admin');

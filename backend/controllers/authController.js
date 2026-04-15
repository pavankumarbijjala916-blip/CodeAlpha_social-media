const { db, auth } = require('../config/firebase');

exports.register = async (req, res) => {
    try {
        const { uid, username, email, bio, profilePicture } = req.body;
        
        // Create user document in Firestore
        const userRef = db.collection('users').doc(uid);
        const userDoc = await userRef.get();

        if (userDoc.exists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const userData = {
            username,
            email,
            bio: bio || '',
            profilePicture: profilePicture || 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
            followersCount: 0,
            followingCount: 0,
            createdAt: new Date().toISOString()
        };

        await userRef.set(userData);

        res.status(201).json({
            user: { id: uid, ...userData }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error creating user profile', error: error.message });
    }
};

exports.login = async (req, res) => {
    // In Firebase hybrid, the actual login happens on frontend.
    // This endpoint can be used to verify validity or get profile.
    try {
        const uid = req.user.id; // From auth middleware
        const userDoc = await db.collection('users').doc(uid).get();
        
        if (!userDoc.exists) {
            return res.status(404).json({ message: 'User profile not found' });
        }

        res.json({
            user: { id: uid, ...userDoc.data() }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error during login sync', error: error.message });
    }
};

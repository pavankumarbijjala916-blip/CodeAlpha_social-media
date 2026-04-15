const { auth: firebaseAuth } = require('../config/firebase');

const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ message: 'No authentication token, access denied' });
        }

        // Verify Firebase ID Token
        const decodedToken = await firebaseAuth.verifyIdToken(token);
        
        // In Firebase, the uid is the unique identifier
        // We'll attach a minimal user object to the request
        req.user = {
            id: decodedToken.uid,
            email: decodedToken.email,
            username: decodedToken.name || decodedToken.email.split('@')[0]
        };
        
        req.token = token;
        next();
    } catch (error) {
        console.error('Auth Middleware Error:', error.message);
        res.status(401).json({ message: 'Token is invalid or expired' });
    }
};

module.exports = auth;

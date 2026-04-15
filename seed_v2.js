const { db } = require('./backend/config/firebase');

async function seedRealData() {
    console.log('🚀 Launching the "Real Data" migration...');

    try {
        // Clear existing test data first
        const collections = ['users', 'posts', 'comments', 'followers'];
        for (const coll of collections) {
            console.log(`🧹 Cleaning ${coll}...`);
            const snapshot = await db.collection(coll).get();
            const batch = db.batch();
            snapshot.docs.forEach(doc => batch.delete(doc.ref));
            await batch.commit();
        }
        console.log('✨ Database cleaned.');

        // 1. High-Quality Sample Users
        const users = [
            { uid: 'u1', username: 'dev_pavan', email: 'pavan@example.com', bio: 'Building the next gen of Social Media 💻', followersCount: 1250, followingCount: 450, profilePicture: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400' },
            { uid: 'u2', username: 'travel_bug', email: 'travel@example.com', bio: 'Not all who wander are lost 🌍 | 50+ countries', followersCount: 8900, followingCount: 120, profilePicture: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400' },
            { uid: 'u3', username: 'foodie_queen', email: 'food@example.com', bio: 'Life is short, eat dessert first 🍰', followersCount: 3400, followingCount: 900, profilePicture: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400' },
            { uid: 'u4', username: 'tech_insider', email: 'tech@example.com', bio: 'AI, VR, and everything between. 🤖', followersCount: 15200, followingCount: 50, profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400' },
            { uid: 'u5', username: 'fitness_guru', email: 'fit@example.com', bio: 'No pain, no gain. 🏋️‍♂️ | Personal Trainer', followersCount: 5600, followingCount: 1100, profilePicture: 'https://images.unsplash.com/photo-1491752355132-ef022791033d?w=400' }
        ];

        for (const user of users) {
            await db.collection('users').doc(user.uid).set({ ...user, createdAt: new Date().toISOString() });
        }
        console.log(`✅ Created ${users.length} active users.`);

        // 2. Realistic Posts with Content & Images
        const posts = [
            { userId: 'u1', content: 'Just integrated Firebase Auth! The developer experience is night and day compared to custom JWT. 🚀 #coding #fullstack', image: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=800', likes: ['u2', 'u3', 'u4'] },
            { userId: 'u2', content: 'Woke up in Bali today. The spirituality and culture here is unlike anywhere else in the world. 🙏🌺', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800', likes: ['u1', 'u3', 'u5'] },
            { userId: 'u3', content: 'Made this sourdough bread from scratch. 12 hours of waiting, but totally worth it! 🥖✨', image: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=800', likes: ['u2', 'u5'] },
            { userId: 'u4', content: 'Apple just announced the new M4 chips. The performance per watt is literally insane. 💻⚡', image: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=800', likes: ['u1', 'u5'] },
            { userId: 'u5', content: 'Leg day is the best day. Don\'t skip it! 🦵🔥 #fitnessmotivation', image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800', likes: ['u3', 'u2'] },
            { userId: 'u1', content: 'Coffee and code: The perfect morning routine. ☕👨‍💻', image: null, likes: ['u4'] }
        ];

        for (const post of posts) {
            const postRef = await db.collection('posts').add({ ...post, createdAt: new Date().toISOString() });
            
            // Add a comment per post
            await db.collection('comments').add({
                postId: postRef.id,
                userId: users[Math.floor(Math.random() * users.length)].uid,
                content: 'This looks amazing! 🔥',
                createdAt: new Date().toISOString()
            });
        }
        console.log('✅ Created 6 high-quality posts with interactions.');

        console.log('✨ All done! Refresh the app to see the transformation.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during seeding:', error);
        process.exit(1);
    }
}

seedRealData();

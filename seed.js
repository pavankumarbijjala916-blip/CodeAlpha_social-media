const { db } = require('./backend/config/firebase');

async function seedData() {
    console.log('🌱 Seeding sample data...');

    try {
        // 1. Create Sample Users
        const users = [
            {
                uid: 'sample_user_1',
                username: 'alex_explorer',
                email: 'alex@example.com',
                bio: 'Coffee lover and world traveler ✈️',
                profilePicture: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
                followersCount: 120,
                followingCount: 85,
                createdAt: new Date().toISOString()
            },
            {
                uid: 'sample_user_2',
                username: 'sarah_codes',
                email: 'sarah@example.com',
                bio: 'Fullstack developer | Building the future 🚀',
                profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
                followersCount: 450,
                followingCount: 300,
                createdAt: new Date().toISOString()
            }
        ];

        for (const user of users) {
            await db.collection('users').doc(user.uid).set(user);
            console.log(`✅ Created user: ${user.username}`);
        }

        // 2. Create Sample Posts
        const posts = [
            {
                userId: 'sample_user_1',
                content: 'Just reached the summit! The view is absolutely breathtaking. #nature #adventure',
                image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800',
                likes: ['sample_user_2'],
                createdAt: new Date().toISOString()
            },
            {
                userId: 'sample_user_2',
                content: 'Finally finished my new project using Firebase and Node.js. It feels so smooth! 💻🔥',
                image: null,
                likes: ['sample_user_1'],
                createdAt: new Date(Date.now() - 3600000).toISOString()
            }
        ];

        for (const post of posts) {
            await db.collection('posts').add(post);
        }
        console.log('✅ Created sample posts');

        console.log('✨ Seeding complete! Refresh your feed to see the data.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding data:', error);
        process.exit(1);
    }
}

seedData();

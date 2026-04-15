// TODO: Replace with your project's Firebase configuration!
// You can get this from Firebase Console -> Project Settings -> General -> Your apps
const firebaseConfig = {
  apiKey: "AIzaSyBOqQZ9X_TcbzaAasFZfc7oaVoB72dlOLg",
  authDomain: "code-alpha-94ecb.firebaseapp.com",
  projectId: "code-alpha-94ecb",
  storageBucket: "code-alpha-94ecb.firebasestorage.app",
  messagingSenderId: "797591620769",
  appId: "1:797591620769:web:d5b565e6165780c3f274e0",
  measurementId: "G-EZ3Y19176T"
};

// Initialize Firebase
if (typeof firebase !== 'undefined') {
    firebase.initializeApp(firebaseConfig);
}

const BASE_URL = 'http://localhost:5000/api';

const api = {
    async getToken() {
        const user = firebase.auth().currentUser;
        if (user) {
            return await user.getIdToken(true);
        }
        return localStorage.getItem('token'); // Fallback
    },

    async request(endpoint, options = {}) {
        const token = await this.getToken();
        const headers = {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` }),
            ...options.headers
        };

        const response = await fetch(`${BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

        const data = await response.json();

        if (!response.ok) {
            if (response.status === 401) {
                // Not authorized
                if (!window.location.pathname.includes('auth.html')) {
                    window.location.href = 'auth.html';
                }
            }
            throw new Error(data.message || 'Something went wrong');
        }

        return data;
    },

    get(endpoint) { return this.request(endpoint, { method: 'GET' }); },
    post(endpoint, body) { return this.request(endpoint, { method: 'POST', body: JSON.stringify(body) }); },
    put(endpoint, body) { return this.request(endpoint, { method: 'PUT', body: JSON.stringify(body) }); },
    delete(endpoint) { return this.request(endpoint, { method: 'DELETE' }); }
};

// Global utilities
function getLoggedUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// Redirect if not logged in
document.addEventListener('DOMContentLoaded', () => {
    firebase.auth().onAuthStateChanged(user => {
        if (!user && !window.location.pathname.includes('auth.html')) {
            window.location.href = 'auth.html';
        }
        
        if (user) {
            // Update cached user data if needed
            const storedUser = getLoggedUser();
            if (!storedUser || storedUser.id !== user.uid) {
                // We might need to fetch profile here if redirecting from login
            }
        }
    });

    const myProfileLink = document.getElementById('my-profile-link');
    const user = getLoggedUser();
    if (myProfileLink && user) {
        myProfileLink.href = `profile.html?id=${user.id}`;
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.onclick = () => {
            firebase.auth().signOut().then(() => {
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                window.location.href = 'auth.html';
            });
        };
    }
});

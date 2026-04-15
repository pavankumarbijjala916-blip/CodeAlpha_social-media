function toggleAuth(showRegister) {
    document.getElementById('login-form').style.display = showRegister ? 'none' : 'block';
    document.getElementById('register-form').style.display = showRegister ? 'block' : 'none';
    document.getElementById('auth-error').innerText = '';
}

document.addEventListener('DOMContentLoaded', () => {
    // Login Logic
    const loginBtn = document.getElementById('login-btn');
    if (loginBtn) {
        loginBtn.onclick = async () => {
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            const errorDiv = document.getElementById('auth-error');

            if (!email || !password) {
                errorDiv.innerText = 'Please fill in all fields';
                return;
            }

            loginBtn.disabled = true;
            loginBtn.innerHTML = '<span class="loading"></span>';

            try {
                // 1. Firebase Login
                const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
                const token = await userCredential.user.getIdToken();
                
                // 2. Sync with Backend to get profile
                const data = await api.get('/auth/login');
                localStorage.setItem('user', JSON.stringify(data.user));
                localStorage.setItem('token', token);
                
                window.location.href = 'index.html';
            } catch (err) {
                errorDiv.innerText = err.message;
            } finally {
                loginBtn.disabled = false;
                loginBtn.innerText = 'Sign In';
            }
        };
    }

    // Register Logic
    const regBtn = document.getElementById('reg-btn');
    if (regBtn) {
        regBtn.onclick = async () => {
            const username = document.getElementById('reg-username').value;
            const email = document.getElementById('reg-email').value;
            const password = document.getElementById('reg-password').value;
            const errorDiv = document.getElementById('auth-error');

            if (!username || !email || !password) {
                errorDiv.innerText = 'Please fill in all fields';
                return;
            }

            regBtn.disabled = true;
            regBtn.innerHTML = '<span class="loading"></span>';

            try {
                // 1. Firebase Register
                const userCredential = await firebase.auth().createUserWithEmailAndPassword(email, password);
                const uid = userCredential.user.uid;
                
                // 2. Create Profile in Firestore via Backend
                const data = await api.post('/auth/register', {
                    uid,
                    username,
                    email,
                    profilePicture: 'https://cdn-icons-png.flaticon.com/512/149/149071.png'
                });

                localStorage.setItem('user', JSON.stringify(data.user));
                const token = await userCredential.user.getIdToken();
                localStorage.setItem('token', token);

                window.location.href = 'index.html';
            } catch (err) {
                errorDiv.innerText = err.message;
            } finally {
                regBtn.disabled = false;
                regBtn.innerText = 'Create Account';
            }
        };
    }

    // Google Sign-In Logic
    const googleBtn = document.getElementById('google-btn');
    if (googleBtn) {
        googleBtn.onclick = async () => {
            const provider = new firebase.auth.GoogleAuthProvider();
            const errorDiv = document.getElementById('auth-error');

            try {
                googleBtn.disabled = true;
                googleBtn.innerHTML = '<span class="loading"></span>';

                const result = await firebase.auth().signInWithPopup(provider);
                const user = result.user;
                const token = await user.getIdToken();

                // Sync with backend (Register if new, otherwise Login)
                let data;
                try {
                    // Try to register first (backend will handle if exists or not)
                    data = await api.post('/auth/register', {
                        uid: user.uid,
                        username: user.displayName || user.email.split('@')[0],
                        email: user.email,
                        profilePicture: user.photoURL || ''
                    });
                } catch (err) {
                    // If register fails (e.g. user exists), just login
                    data = await api.get('/auth/login');
                }

                localStorage.setItem('user', JSON.stringify(data.user));
                localStorage.setItem('token', token);
                window.location.href = 'index.html';
            } catch (err) {
                errorDiv.innerText = err.message;
            } finally {
                googleBtn.disabled = false;
                googleBtn.innerHTML = `
                    <img src="https://lh3.googleusercontent.com/COxitqPThLjaDrw99Yh8X7-M7qOTB9T7q2059O9R6v-2wA63pS5Lp91yKn9T0L2O8t6P" width="18" style="background: white;">
                    Sign in with Google
                `;
            }
        };
    }
});

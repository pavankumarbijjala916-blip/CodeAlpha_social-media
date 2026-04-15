document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get('id');
    
    if (!userId) {
        window.location.href = 'index.html';
        return;
    }

    loadProfile(userId);

    const followBtn = document.getElementById('follow-btn');
    if (followBtn) {
        followBtn.onclick = () => toggleFollow(userId);
    }
});

async function loadProfile(userId) {
    const loggedUser = getLoggedUser();
    const isMainUser = loggedUser.id === userId;

    try {
        const { user, isFollowing } = await api.get(`/users/profile/${userId}`);
        
        document.getElementById('profile-username').innerText = user.username;
        document.getElementById('profile-bio').innerText = user.bio || 'No bio yet.';
        document.getElementById('profile-avatar').src = user.profilePicture;
        document.getElementById('followers-count').innerText = user.followersCount;
        document.getElementById('following-count').innerText = user.followingCount;

        const followBtn = document.getElementById('follow-btn');
        const editBtn = document.getElementById('edit-profile-btn');

        if (isMainUser) {
            followBtn.style.display = 'none';
            editBtn.style.display = 'inline-block';
        } else {
            followBtn.innerText = isFollowing ? 'Unfollow' : 'Follow';
            if (isFollowing) followBtn.style.background = '#334155';
        }

        loadUserPosts(userId);
    } catch (err) {
        alert('Error loading profile: ' + err.message);
    }
}

async function loadUserPosts(userId) {
    const list = document.getElementById('user-posts-list');
    try {
        const posts = await api.get(`/posts/user/${userId}`);
        list.innerHTML = '';
        if (posts.length === 0) {
            list.innerHTML = '<div style="text-align: center; color: var(--text-secondary);">This user hasn\'t posted anything yet.</div>';
            return;
        }
        posts.forEach(post => {
            list.appendChild(createPostElement(post));
        });
    } catch (err) {
        list.innerHTML = 'Error loading posts';
    }
}

async function toggleFollow(userId) {
    const btn = document.getElementById('follow-btn');
    const isFollowing = btn.innerText === 'Unfollow';

    try {
        const method = isFollowing ? 'DELETE' : 'POST';
        const endpoint = isFollowing ? `/users/unfollow/${userId}` : `/users/follow/${userId}`;
        await api.request(endpoint, { method });
        
        // Refresh profile to update counts
        loadProfile(userId);
    } catch (err) {
        alert(err.message);
    }
}

// Re-using createPostElement logic (Same as feed.js for consistency)
function createPostElement(post) {
    const card = document.createElement('div');
    card.className = 'post-card glass';
    card.id = `post-${post._id}`;

    const loggedUser = getLoggedUser();
    const isLiked = post.likes.includes(loggedUser.id);

    card.innerHTML = `
        <div class="post-header">
            <img src="${post.user.profilePicture}" class="user-avatar" onclick="window.location.href='profile.html?id=${post.user._id}'">
            <div class="post-info">
                <h4 onclick="window.location.href='profile.html?id=${post.user._id}'" style="cursor:pointer">${post.user.username}</h4>
                <span>${formatDate(post.createdAt)}</span>
            </div>
        </div>
        <div class="post-content">${post.content}</div>
        <div class="post-actions">
            <button class="action-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike('${post._id}')">
                <span class="like-icon">${isLiked ? '❤️' : '🤍'}</span>
                <span class="like-count">${post.likes.length}</span>
            </button>
        </div>
    `;

    return card;
}

async function toggleLike(postId) {
    const btn = document.querySelector(`#post-${postId} .action-btn:first-child`);
    const countSpan = btn.querySelector('.like-count');
    const iconSpan = btn.querySelector('.like-icon');
    const isLiked = btn.classList.contains('liked');

    try {
        const method = isLiked ? 'DELETE' : 'POST';
        const endpoint = isLiked ? `/posts/unlike/${postId}` : `/posts/like/${postId}`;
        const data = await api.request(endpoint, { method });
        
        btn.classList.toggle('liked');
        iconSpan.innerText = isLiked ? '🤍' : '❤️';
        countSpan.innerText = data.likes;
    } catch (err) {
        alert(err.message);
    }
}

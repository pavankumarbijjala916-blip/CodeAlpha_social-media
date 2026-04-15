document.addEventListener('DOMContentLoaded', () => {
    loadFeed();

    const submitBtn = document.getElementById('submit-post');
    if (submitBtn) {
        submitBtn.onclick = createPost;
    }
});

async function loadFeed() {
    const list = document.getElementById('posts-list');
    try {
        const posts = await api.get('/posts');
        list.innerHTML = '';
        if (posts.length === 0) {
            list.innerHTML = '<div style="text-align: center; margin-top: 2rem; color: var(--text-secondary);">No posts yet. Be the first!</div>';
            return;
        }
        posts.forEach(post => {
            list.appendChild(createPostElement(post));
        });
    } catch (err) {
        list.innerHTML = `<div style="text-align: center; color: var(--error-color);">Error loading feed: ${err.message}</div>`;
    }
}

async function createPost() {
    const input = document.getElementById('post-input');
    const content = input.value.trim();
    const btn = document.getElementById('submit-post');

    if (!content) return;

    btn.disabled = true;
    btn.innerText = 'Posting...';

    try {
        const post = await api.post('/posts', { content });
        input.value = '';
        // Prepend to list
        const list = document.getElementById('posts-list');
        if (list.firstChild && list.firstChild.style.textAlign === 'center') {
            list.innerHTML = '';
        }
        list.insertBefore(createPostElement(post), list.firstChild);
    } catch (err) {
        alert(err.message);
    } finally {
        btn.disabled = false;
        btn.innerText = 'Post';
    }
}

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
            <button class="action-btn" onclick="showComments('${post._id}')">
                <span>💬</span>
                <span>Comments</span>
            </button>
        </div>
        <div id="comments-section-${post._id}" style="display: none; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--glass-border);">
            <div id="comments-list-${post._id}"></div>
            <div style="display: flex; gap: 0.5rem; margin-top: 1rem;">
                <input type="text" id="comment-input-${post._id}" placeholder="Write a comment..." style="padding: 0.5rem;">
                <button class="primary-btn" style="width: auto; padding: 0.5rem 1rem;" onclick="addComment('${post._id}')">Send</button>
            </div>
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

async function showComments(postId) {
    const section = document.getElementById(`comments-section-${postId}`);
    const list = document.getElementById(`comments-list-${postId}`);
    
    if (section.style.display === 'block') {
        section.style.display = 'none';
        return;
    }

    section.style.display = 'block';
    list.innerHTML = 'Loading comments...';

    try {
        const comments = await api.get(`/comments/${postId}`);
        list.innerHTML = '';
        if (comments.length === 0) {
            list.innerHTML = '<div style="font-size: 0.8rem; color: var(--text-secondary);">No comments yet.</div>';
            return;
        }
        comments.forEach(c => {
            const div = document.createElement('div');
            div.style.marginBottom = '0.5rem';
            div.style.fontSize = '0.9rem';
            div.innerHTML = `<strong>${c.user.username}</strong>: ${c.content}`;
            list.appendChild(div);
        });
    } catch (err) {
        list.innerHTML = 'Error loading comments';
    }
}

async function addComment(postId) {
    const input = document.getElementById(`comment-input-${postId}`);
    const content = input.value.trim();
    if (!content) return;

    try {
        const comment = await api.post('/comments', { postId, content });
        input.value = '';
        const list = document.getElementById(`comments-list-${postId}`);
        if (list.firstChild && list.firstChild.innerText === 'No comments yet.') {
            list.innerHTML = '';
        }
        const div = document.createElement('div');
        div.style.marginBottom = '0.5rem';
        div.style.fontSize = '0.9rem';
        div.innerHTML = `<strong>${comment.user.username}</strong>: ${comment.content}`;
        list.appendChild(div);
    } catch (err) {
        alert(err.message);
    }
}

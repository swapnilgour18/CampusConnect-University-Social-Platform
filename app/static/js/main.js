/**
 * CampusConnect - Main JavaScript
 * Handles authentication state, API calls, and shared utilities
 */

// API Base URL
const API_BASE = '/api';

// Global State
let currentUser = null;
let authToken = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initAuth();
    setupEventListeners();
});

// ========== Authentication ==========

function initAuth() {
    // Check for stored token
    authToken = localStorage.getItem('authToken');
    
    if (authToken) {
        // Verify token and get current user
        fetchCurrentUser();
    } else {
        updateUIForAuthState(false);
    }
}

async function fetchCurrentUser() {
    try {
        const response = await apiCall('/auth/me', 'GET');
        currentUser = response;
        updateUIForAuthState(true);
    } catch (error) {
        console.error('Failed to fetch current user:', error);
        logout();
    }
}

function updateUIForAuthState(isLoggedIn) {
    const loggedInElements = document.querySelectorAll('.logged-in');
    const loggedOutElements = document.querySelectorAll('.logged-out');
    
    if (isLoggedIn && currentUser) {
        // Show logged-in elements
        loggedInElements.forEach(el => el.classList.remove('d-none'));
        loggedOutElements.forEach(el => el.classList.add('d-none'));
        
        // Update navbar username
        const navUsername = document.getElementById('navUsername');
        if (navUsername) {
            navUsername.textContent = currentUser.username;
        }
        
        // Update profile link
        const navProfileLink = document.getElementById('navProfileLink');
        if (navProfileLink) {
            navProfileLink.href = `/profile/${currentUser.username}`;
        }
    } else {
        // Show logged-out elements
        loggedInElements.forEach(el => el.classList.add('d-none'));
        loggedOutElements.forEach(el => el.classList.remove('d-none'));
    }
}

function logout() {
    localStorage.removeItem('authToken');
    authToken = null;
    currentUser = null;
    updateUIForAuthState(false);
    window.location.href = '/login';
}

// ========== API Helpers ==========

async function apiCall(endpoint, method = 'GET', body = null, isFormData = false) {
    const url = `${API_BASE}${endpoint}`;
    
    const options = {
        method,
        headers: {}
    };
    
    // Add auth token if available
    if (authToken) {
        options.headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    // Add body if provided
    if (body) {
        if (isFormData) {
            options.body = body;
        } else {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(body);
        }
    }
    
    try {
        const response = await fetch(url, options);
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Request failed');
        }
        
        return await response.json();
    } catch (error) {
        console.error('API call failed:', error);
        throw error;
    }
}

// ========== Event Listeners ==========

function setupEventListeners() {
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }
    
    // Create post button
    const createPostBtn = document.getElementById('createPostBtn');
    if (createPostBtn) {
        createPostBtn.addEventListener('click', () => {
            if (!currentUser) {
                window.location.href = '/login';
                return;
            }
            const modal = new bootstrap.Modal(document.getElementById('createPostModal'));
            modal.show();
        });
    }
    
    // Mobile FAB
    const mobileFab = document.getElementById('mobileFab');
    if (mobileFab) {
        mobileFab.addEventListener('click', () => {
            if (!currentUser) {
                window.location.href = '/login';
                return;
            }
            const modal = new bootstrap.Modal(document.getElementById('createPostModal'));
            modal.show();
        });
    }
}

// ========== Utility Functions ==========

function formatTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    const intervals = {
        year: 31536000,
        month: 2592000,
        week: 604800,
        day: 86400,
        hour: 3600,
        minute: 60
    };
    
    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
        const interval = Math.floor(seconds / secondsInUnit);
        if (interval >= 1) {
            return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
        }
    }
    
    return 'Just now';
}

function getRoleBadgeClass(role) {
    const classes = {
        'student': 'badge-role-student',
        'faculty': 'badge-role-faculty',
        'club': 'badge-role-club'
    };
    return classes[role] || 'bg-secondary';
}

function getRoleIcon(role) {
    const icons = {
        'student': 'bi-person-fill',
        'faculty': 'bi-briefcase-fill',
        'club': 'bi-people-fill'
    };
    return icons[role] || 'bi-person';
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function showToast(message, type = 'success') {
    // Create toast element
    const toastHtml = `
        <div class="toast align-items-center text-white bg-${type} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;
    
    // Add to page
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        document.body.appendChild(toastContainer);
    }
    
    toastContainer.insertAdjacentHTML('beforeend', toastHtml);
    
    // Show toast
    const toastElement = toastContainer.lastElementChild;
    const toast = new bootstrap.Toast(toastElement, { delay: 3000 });
    toast.show();
    
    // Remove after hidden
    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
}

function confirmAction(message) {
    return confirm(message);
}

// ========== Blog Card Creation ==========

function createBlogCard(blog) {
    const card = document.createElement('div');
    card.className = 'col-md-6 col-lg-4';
    card.setAttribute('data-blog-id', blog.id);
    
    const hasImage = blog.images && blog.images.length > 0;
    let imageHtml = '';
    if (hasImage) {
        if (blog.images.length > 1) {
            imageHtml = `
                <div id="carousel-${blog.id}" class="carousel slide" data-bs-ride="carousel">
                    <div class="carousel-inner">
                        ${blog.images.map((img, idx) => `
                            <div class="carousel-item ${idx === 0 ? 'active' : ''}">
                                <img src="${img}" class="blog-card-image" alt="${blog.title}">
                            </div>
                        `).join('')}
                    </div>
                    <button class="carousel-control-prev" type="button" data-bs-target="#carousel-${blog.id}" data-bs-slide="prev">
                        <span class="carousel-control-prev-icon"></span>
                    </button>
                    <button class="carousel-control-next" type="button" data-bs-target="#carousel-${blog.id}" data-bs-slide="next">
                        <span class="carousel-control-next-icon"></span>
                    </button>
                </div>
            `;
        } else {
            imageHtml = `<img src="${blog.images[0]}" class="blog-card-image" alt="${blog.title}">`;
        }
    }
    
    const roleBadgeClass = getRoleBadgeClass(blog.author_role);
    const roleIcon = getRoleIcon(blog.author_role);
    
    card.innerHTML = `
        <div class="card blog-card shadow-sm h-100">
            ${imageHtml}
            <div class="blog-card-content">
                <div class="author-card mb-3">
                    <i class="bi bi-person-circle author-avatar text-primary"></i>
                    <div class="author-info">
                        <a href="/profile/${blog.author_username}" class="author-name">${blog.author_username}</a>
                        <div class="author-meta">
                            <span class="badge ${roleBadgeClass}">
                                <i class="${roleIcon}"></i> ${blog.author_role}
                            </span>
                            <span class="text-muted ms-2">${blog.author_university}</span>
                        </div>
                    </div>
                </div>
                <h5 class="blog-card-title">${escapeHtml(blog.title)}</h5>
                <p class="blog-card-text">${escapeHtml(truncateText(blog.content, 150))}</p>
                <p class="time-ago">
                    <i class="bi bi-clock"></i> ${formatTimeAgo(blog.created_at)}
                </p>
            </div>
            <div class="blog-card-footer">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <button class="btn btn-sm btn-like ${blog.is_liked ? 'liked' : ''}" onclick="toggleLike('${blog.id}', event)">
                            <i class="bi bi-heart${blog.is_liked ? '-fill' : ''}"></i>
                            <span class="like-count">${blog.likes_count}</span>
                        </button>
                        <span class="text-muted ms-2">
                            <i class="bi bi-chat"></i> ${blog.comments_count || 0}
                        </span>
                    </div>

                </div>
            </div>
        </div>
    `;
    
    // Add click handler to open modal
    card.querySelector('.blog-card').addEventListener('click', (e) => {
        // Don't open modal if clicking on action buttons
        if (e.target.closest('button') || e.target.closest('a')) {
            return;
        }
        openBlogModal(blog.id);
    });
    
    return card;
}

// ========== Blog Actions ==========

async function toggleLike(blogId, event) {
    event.stopPropagation();
    
    if (!currentUser) {
        window.location.href = '/login';
        return;
    }
    
    try {
        await apiCall(`/blogs/${blogId}/like`, 'POST');
        
        // Update UI
        const likeBtn = event.target.closest('.btn-like');
        const likeCount = likeBtn.querySelector('.like-count');
        const heartIcon = likeBtn.querySelector('i');
        
        if (likeBtn.classList.contains('liked')) {
            likeBtn.classList.remove('liked');
            heartIcon.classList.remove('bi-heart-fill');
            heartIcon.classList.add('bi-heart');
            likeCount.textContent = parseInt(likeCount.textContent) - 1;
        } else {
            likeBtn.classList.add('liked');
            heartIcon.classList.remove('bi-heart');
            heartIcon.classList.add('bi-heart-fill');
            likeCount.textContent = parseInt(likeCount.textContent) + 1;
        }
    } catch (error) {
        showToast('Failed to like post', 'danger');
    }
}

async function openBlogModal(blogId) {
    const modal = new bootstrap.Modal(document.getElementById('blogModal'));
    const modalBody = document.getElementById('blogModalBody');
    
    // Show loading
    modalBody.innerHTML = '<div class="text-center py-5"><div class="spinner-border"></div></div>';
    modal.show();
    
    try {
        const data = await apiCall(`/blogs/${blogId}`, 'GET');
        renderBlogModal(data.blog, data.comments);
    } catch (error) {
        modalBody.innerHTML = '<div class="alert alert-danger">Failed to load blog</div>';
    }
}

function renderBlogModal(blog, comments) {
    const modalBody = document.getElementById('blogModalBody');
    
    const roleBadgeClass = getRoleBadgeClass(blog.author_role);
    const roleIcon = getRoleIcon(blog.author_role);
    
    const imagesHtml = blog.images && blog.images.length > 0 ? `
        <div class="mb-4">
            ${blog.images.length > 1 ? `
                <div id="blogImageCarousel" class="carousel slide" data-bs-ride="carousel">
                    <div class="carousel-inner">
                        ${blog.images.map((img, idx) => `
                            <div class="carousel-item ${idx === 0 ? 'active' : ''}">
                                <img src="${img}" class="d-block w-100" alt="Blog image ${idx + 1}">
                            </div>
                        `).join('')}
                    </div>
                    <button class="carousel-control-prev" type="button" data-bs-target="#blogImageCarousel" data-bs-slide="prev">
                        <span class="carousel-control-prev-icon"></span>
                    </button>
                    <button class="carousel-control-next" type="button" data-bs-target="#blogImageCarousel" data-bs-slide="next">
                        <span class="carousel-control-next-icon"></span>
                    </button>
                </div>
            ` : `
                <img src="${blog.images[0]}" class="img-fluid rounded" alt="${blog.title}">
            `}
        </div>
    ` : '';
    
    const commentsHtml = comments.map(comment => `
        <div class="comment-item">
            <div class="d-flex justify-content-between align-items-start">
                <div class="flex-grow-1">
                    <div class="comment-author">${comment.author_username}</div>
                    <p class="comment-text">${escapeHtml(comment.text)}</p>
                    <div class="comment-meta">${formatTimeAgo(comment.created_at)}</div>
                </div>
                ${comment.is_owner ? `
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteComment('${comment.id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
    
    modalBody.innerHTML = `
        <!-- Author Info -->
        <div class="author-card mb-4">
            <i class="bi bi-person-circle author-avatar text-primary"></i>
            <div class="author-info">
                <a href="/profile/${blog.author_username}" class="author-name">${blog.author_username}</a>
                <div class="author-meta">
                    <span class="badge ${roleBadgeClass}">
                        <i class="${roleIcon}"></i> ${blog.author_role}
                    </span>
                    <span class="text-muted ms-2">${blog.author_university}</span>
                    <span class="text-muted ms-2">• ${formatTimeAgo(blog.created_at)}</span>
                </div>
            </div>
        </div>
        
        <!-- Blog Content -->
        <h3 class="mb-3">${escapeHtml(blog.title)}</h3>
        ${imagesHtml}
        <div class="mb-4">
            <p style="white-space: pre-wrap;">${escapeHtml(blog.content)}</p>
        </div>
        
        <!-- Actions -->
        <div class="d-flex gap-2 mb-4">
            <button class="btn btn-like ${blog.is_liked ? 'liked' : ''}" onclick="toggleLikeInModal('${blog.id}')">
                <i class="bi bi-heart${blog.is_liked ? '-fill' : ''}"></i>
                <span class="like-count">${blog.likes_count}</span> Likes
            </button>
            <button class="btn btn-share" onclick="sharePost('${blog.id}')">
                <i class="bi bi-share"></i> Share
            </button>
            ${blog.is_owner ? `
                <button class="btn btn-outline-secondary" onclick="editBlog('${blog.id}', event)">
                    <i class="bi bi-pencil"></i> Edit
                </button>
                <button class="btn btn-outline-secondary" onclick="deleteBlog('${blog.id}', event)">
                    <i class="bi bi-trash"></i> Delete
                </button>
            ` : ''}
        </div>
        
        <hr>
        
        <!-- Comments Section -->
        <h5 class="mb-3">
            <i class="bi bi-chat-left-text"></i> Comments (${comments.length})
        </h5>
        
        ${currentUser ? `
            <form id="commentForm" class="mb-4" onsubmit="submitComment(event, '${blog.id}')">
                <div class="input-group">
                    <input type="text" class="form-control" id="commentInput" placeholder="Write a comment..." required>
                    <button type="submit" class="btn btn-primary">
                        <i class="bi bi-send"></i> Post
                    </button>
                </div>
            </form>
        ` : ''}
        
        <div id="commentsList">
            ${commentsHtml || '<p class="text-muted text-center">No comments yet. Be the first to comment!</p>'}
        </div>
    `;
}

async function toggleLikeInModal(blogId) {
    if (!currentUser) {
        window.location.href = '/login';
        return;
    }
    
    try {
        await apiCall(`/blogs/${blogId}/like`, 'POST');
        // Reload blog detail
        const data = await apiCall(`/blogs/${blogId}`, 'GET');
        renderBlogModal(data.blog, data.comments);
    } catch (error) {
        showToast('Failed to like post', 'danger');
    }
}

async function submitComment(event, blogId) {
    event.preventDefault();
    
    const input = document.getElementById('commentInput');
    const text = input.value.trim();
    
    if (!text) return;
    
    try {
        await apiCall(`/blogs/${blogId}/comments`, 'POST', { text });
        input.value = '';
        
        // Reload blog detail
        const data = await apiCall(`/blogs/${blogId}`, 'GET');
        renderBlogModal(data.blog, data.comments);
        
        showToast('Comment added!', 'success');
    } catch (error) {
        showToast('Failed to add comment', 'danger');
    }
}

async function deleteComment(commentId) {
    if (!confirmAction('Are you sure you want to delete this comment?')) {
        return;
    }
    
    try {
        await apiCall(`/blogs/comments/${commentId}`, 'DELETE');
        showToast('Comment deleted', 'success');
        
        // Reload current blog modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('blogModal'));
        if (modal) {
            const blogId = document.querySelector('[data-blog-id]')?.getAttribute('data-blog-id');
            if (blogId) {
                const data = await apiCall(`/blogs/${blogId}`, 'GET');
                renderBlogModal(data.blog, data.comments);
            }
        }
    } catch (error) {
        showToast('Failed to delete comment', 'danger');
    }
}

function sharePost(blogId) {
    const url = `${window.location.origin}/?blog=${blogId}`;
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => {
            showToast('Link copied to clipboard!', 'success');
        }).catch(() => {
            showToast('Failed to copy link', 'danger');
        });
    } else {
        // Fallback
        prompt('Copy this link:', url);
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make functions globally available
window.toggleLike = toggleLike;
window.openBlogModal = openBlogModal;
window.toggleLikeInModal = toggleLikeInModal;
window.submitComment = submitComment;
window.deleteComment = deleteComment;
window.sharePost = sharePost;

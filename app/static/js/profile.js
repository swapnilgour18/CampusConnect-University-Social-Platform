/**
 * Profile Page JavaScript
 * Handles user profile display and actions
 */

let profileUserId = null;
let profileUsername = null;

document.addEventListener('DOMContentLoaded', function() {
    // Get username from URL
    const pathParts = window.location.pathname.split('/');
    profileUsername = pathParts[pathParts.length - 1];
    
    initProfile();
});

async function initProfile() {
    if (!profileUsername) {
        window.location.href = '/';
        return;
    }
    
    try {
        // Load user profile
        await loadUserProfile();
        
        // Load user's blogs
        await loadUserBlogs();
    } catch (error) {
        console.error('Failed to load profile:', error);
        showToast('Failed to load profile', 'danger');
    }
}

async function loadUserProfile() {
    const spinner = document.getElementById('profileLoadingSpinner');
    
    try {
        const user = await apiCall(`/users/username/${profileUsername}`, 'GET');
        profileUserId = user.id;
        
        // Update UI
        document.getElementById('profileUsername').textContent = user.username;
        document.getElementById('profileUniversity').textContent = user.university;
        document.getElementById('profileRole').textContent = user.role.toUpperCase();
        document.getElementById('profileRole').className = `badge ${getRoleBadgeClass(user.role)} ms-2`;
        document.getElementById('profileBio').textContent = user.bio || 'No bio yet.';
        document.getElementById('profileBlogsCount').textContent = user.blogs_count;
        document.getElementById('profileFollowersCount').textContent = user.followers_count;
        document.getElementById('profileFollowingCount').textContent = user.following_count;
        
        // Update page title
        document.title = `${user.username} - CampusConnect`;
        
        // Show follow/edit button
        const actionsDiv = document.getElementById('profileActions');
        
        if (currentUser && currentUser.id === user.id) {
            // Own profile - show edit button
            actionsDiv.innerHTML = `
                <button class="btn btn-outline-primary" disabled>
                    <i class="bi bi-pencil"></i> Edit Profile (Coming Soon)
                </button>
            `;
        } else if (currentUser) {
            // Other user's profile - show follow button
            const isFollowing = user.is_following;
            actionsDiv.innerHTML = `
                <button class="btn ${isFollowing ? 'btn-outline-primary following' : 'btn-primary'} btn-follow" 
                        onclick="toggleFollow('${user.id}')">
                    <i class="bi bi-person-${isFollowing ? 'check' : 'plus'}"></i>
                    ${isFollowing ? 'Following' : 'Follow'}
                </button>
            `;
        } else {
            // Not logged in
            actionsDiv.innerHTML = `
                <a href="/login" class="btn btn-primary">
                    <i class="bi bi-person-plus"></i> Follow
                </a>
            `;
        }
    } catch (error) {
        console.error('Failed to load profile:', error);
        document.getElementById('profileUsername').textContent = 'User not found';
    }
}

async function loadUserBlogs() {
    const spinner = document.getElementById('profileLoadingSpinner');
    const feed = document.getElementById('userBlogFeed');
    const noPostsMsg = document.getElementById('noUserPostsMessage');
    
    try {
        const params = new URLSearchParams({
            author_id: profileUserId,
            page: 1,
            limit: 100
        });
        
        const data = await apiCall(`/blogs?${params.toString()}`, 'GET');
        
        spinner.classList.add('d-none');
        
        if (data.blogs.length === 0) {
            noPostsMsg.classList.remove('d-none');
        } else {
            data.blogs.forEach(blog => {
                const card = createBlogCard(blog);
                feed.appendChild(card);
            });
        }
    } catch (error) {
        console.error('Failed to load user blogs:', error);
        spinner.classList.add('d-none');
        showToast('Failed to load posts', 'danger');
    }
}

async function toggleFollow(userId) {
    if (!currentUser) {
        window.location.href = '/login';
        return;
    }
    
    try {
        const result = await apiCall(`/users/${userId}/follow`, 'POST');
        
        // Update button
        const followBtn = document.querySelector('.btn-follow');
        const isFollowing = followBtn.classList.contains('following');
        
        if (isFollowing) {
            followBtn.classList.remove('btn-outline-primary', 'following');
            followBtn.classList.add('btn-primary');
            followBtn.innerHTML = '<i class="bi bi-person-plus"></i> Follow';
            
            // Update follower count
            const count = parseInt(document.getElementById('profileFollowersCount').textContent);
            document.getElementById('profileFollowersCount').textContent = count - 1;
        } else {
            followBtn.classList.remove('btn-primary');
            followBtn.classList.add('btn-outline-primary', 'following');
            followBtn.innerHTML = '<i class="bi bi-person-check"></i> Following';
            
            // Update follower count
            const count = parseInt(document.getElementById('profileFollowersCount').textContent);
            document.getElementById('profileFollowersCount').textContent = count + 1;
        }
        
        showToast(result.message, 'success');
    } catch (error) {
        showToast('Failed to update follow status', 'danger');
    }
}

// Setup edit post form (reused from feed.js)
document.addEventListener('DOMContentLoaded', function() {
    const editPostForm = document.getElementById('editPostForm');
    if (editPostForm) {
        editPostForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const blogId = document.getElementById('editPostId').value;
            const title = document.getElementById('editPostTitle').value;
            const content = document.getElementById('editPostContent').value;
            const section = document.getElementById('editPostSection').value;
            
            try {
                const submitBtn = event.target.querySelector('button[type="submit"]');
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Saving...';
                
                await apiCall(`/blogs/${blogId}`, 'PUT', { title, content, section });
                
                // Close modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('editPostModal'));
                modal.hide();
                
                // Reload blogs
                document.getElementById('userBlogFeed').innerHTML = '';
                await loadUserBlogs();
                
                showToast('Post updated successfully!', 'success');
            } catch (error) {
                showToast(error.message || 'Failed to update post', 'danger');
            } finally {
                const submitBtn = event.target.querySelector('button[type="submit"]');
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="bi bi-save"></i> Save Changes';
            }
        });
    }
});

// Make functions globally available
window.toggleFollow = toggleFollow;
window.editBlog = async function(blogId, event) {
    event.stopPropagation();
    
    try {
        const data = await apiCall(`/blogs/${blogId}`, 'GET');
        const blog = data.blog;
        
        document.getElementById('editPostId').value = blog.id;
        document.getElementById('editPostTitle').value = blog.title;
        document.getElementById('editPostContent').value = blog.content;
        document.getElementById('editPostSection').value = blog.section;
        
        const modal = new bootstrap.Modal(document.getElementById('editPostModal'));
        modal.show();
    } catch (error) {
        showToast('Failed to load blog', 'danger');
    }
};

window.deleteBlog = async function(blogId, event) {
    event.stopPropagation();
    
    if (!confirmAction('Are you sure you want to delete this post? This action cannot be undone.')) {
        return;
    }
    
    try {
        await apiCall(`/blogs/${blogId}`, 'DELETE');
        
        // Remove card from DOM
        const card = document.querySelector(`[data-blog-id="${blogId}"]`);
        if (card) {
            card.remove();
        }
        
        // Update blog count
        const count = parseInt(document.getElementById('profileBlogsCount').textContent);
        document.getElementById('profileBlogsCount').textContent = Math.max(0, count - 1);
        
        showToast('Post deleted successfully', 'success');
    } catch (error) {
        showToast('Failed to delete post', 'danger');
    }
};

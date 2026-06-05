/**
 * Feed Page JavaScript
 * Handles blog feed loading, filtering, and pagination
 */

let currentPage = 1;
let currentSection = 'all';
let currentUniversity = null;
let isLoading = false;

// Initialize feed
document.addEventListener('DOMContentLoaded', function() {
    initFeed();
    setupFeedEventListeners();
});

function initFeed() {
    // Load initial blogs
    loadBlogs();
    
    // Setup filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            // Update active state
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Get section
            currentSection = this.getAttribute('data-section');
            currentPage = 1;
            
            // Set university filter if needed
            if (currentSection === 'university' && currentUser) {
                currentUniversity = currentUser.university;
            } else {
                currentUniversity = null;
            }
            
            // Reload blogs
            document.getElementById('blogFeed').innerHTML = '';
            loadBlogs();
        });
    });
}

function setupFeedEventListeners() {
    // Create post form
    const createPostForm = document.getElementById('createPostForm');
    if (createPostForm) {
        createPostForm.addEventListener('submit', handleCreatePost);
    }
    
    // Edit post form
    const editPostForm = document.getElementById('editPostForm');
    if (editPostForm) {
        editPostForm.addEventListener('submit', handleEditPost);
    }
    
    // Load more button
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreBlogs);
    }
    
    // Image preview
    const postImages = document.getElementById('postImages');
    if (postImages) {
        postImages.addEventListener('change', previewImages);
    }
}

async function loadBlogs(append = false) {
    if (isLoading) return;
    
    isLoading = true;
    const spinner = document.getElementById('loadingSpinner');
    const feed = document.getElementById('blogFeed');
    const noPostsMsg = document.getElementById('noPostsMessage');
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    const welcomeCard = document.getElementById('welcomeCard');
    
    if (!append) {
        spinner?.classList.remove('d-none');
        noPostsMsg?.classList.add('d-none');
        loadMoreBtn?.classList.add('d-none');
    }
    
    try {
        // Build query params
        const params = new URLSearchParams({
            page: currentPage,
            limit: 10
        });
        
        if (currentSection && currentSection !== 'all' && currentSection !== 'university') {
            params.append('section', currentSection);
        }
        
        if (currentUniversity) {
            params.append('university', currentUniversity);
        }
        
        const data = await apiCall(`/blogs?${params.toString()}`, 'GET');
        
        // Hide welcome card if logged in
        if (currentUser && welcomeCard) {
            welcomeCard.style.display = 'none';
        }
        
        // Update total posts
        const totalPosts = document.getElementById('totalPosts');
        if (totalPosts) {
            totalPosts.textContent = data.total;
        }
        
        // Render blogs
        if (data.blogs.length === 0 && !append) {
            noPostsMsg?.classList.remove('d-none');
        } else {
            data.blogs.forEach(blog => {
                const card = createBlogCard(blog);
                feed.appendChild(card);
            });
            
            // Show/hide load more button
            if (data.has_more) {
                loadMoreBtn?.classList.remove('d-none');
            } else {
                loadMoreBtn?.classList.add('d-none');
            }
        }
    } catch (error) {
        console.error('Failed to load blogs:', error);
        showToast('Failed to load posts', 'danger');
    } finally {
        isLoading = false;
        spinner?.classList.add('d-none');
    }
}

function loadMoreBlogs() {
    currentPage++;
    loadBlogs(true);
}

async function handleCreatePost(event) {
    event.preventDefault();
    
    const title = document.getElementById('postTitle').value;
    const content = document.getElementById('postContent').value;
    const section = document.getElementById('postSection').value;
    const images = document.getElementById('postImages').files;
    
    // Create form data
    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    formData.append('section', section);
    
    // Add images
    for (let i = 0; i < images.length; i++) {
        formData.append('images', images[i]);
    }
    
    try {
        const submitBtn = event.target.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Publishing...';
        
        await apiCall('/blogs', 'POST', formData, true);
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('createPostModal'));
        modal.hide();
        
        // Reset form
        event.target.reset();
        document.getElementById('imagePreview').innerHTML = '';
        
        // Reload feed
        currentPage = 1;
        document.getElementById('blogFeed').innerHTML = '';
        await loadBlogs();
        
        showToast('Post created successfully!', 'success');
    } catch (error) {
        showToast(error.message || 'Failed to create post', 'danger');
    } finally {
        const submitBtn = event.target.querySelector('button[type="submit"]');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="bi bi-send"></i> Publish';
    }
}

async function editBlog(blogId, event) {
    event.stopPropagation();
    
    try {
        const data = await apiCall(`/blogs/${blogId}`, 'GET');
        const blog = data.blog;
        
        // Populate form
        document.getElementById('editPostId').value = blog.id;
        document.getElementById('editPostTitle').value = blog.title;
        document.getElementById('editPostContent').value = blog.content;
        document.getElementById('editPostSection').value = blog.section;
        
        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('editPostModal'));
        modal.show();
    } catch (error) {
        showToast('Failed to load blog', 'danger');
    }
}

async function handleEditPost(event) {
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
        
        // Reload feed
        currentPage = 1;
        document.getElementById('blogFeed').innerHTML = '';
        await loadBlogs();
        
        showToast('Post updated successfully!', 'success');
    } catch (error) {
        showToast(error.message || 'Failed to update post', 'danger');
    } finally {
        const submitBtn = event.target.querySelector('button[type="submit"]');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="bi bi-save"></i> Save Changes';
    }
}

async function deleteBlog(blogId, event) {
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
        
        showToast('Post deleted successfully', 'success');
    } catch (error) {
        showToast('Failed to delete post', 'danger');
    }
}

function previewImages(event) {
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = '';
    
    const files = event.target.files;
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const div = document.createElement('div');
            div.className = 'image-preview';
            div.innerHTML = `
                <img src="${e.target.result}" alt="Preview" style="max-width: 100%; height: auto; display: block;">
                <span class="remove-image" onclick="removePreviewImage(this, ${i})">×</span>
            `;
            preview.appendChild(div);
        };
        
        reader.readAsDataURL(file);
    }
}

function removePreviewImage(element, index) {
    element.parentElement.remove();
    
    // Note: This doesn't actually remove from FileList
    // For production, you'd need a more sophisticated approach
    const input = document.getElementById('postImages');
    const dt = new DataTransfer();
    const files = input.files;
    
    for (let i = 0; i < files.length; i++) {
        if (i !== index) {
            dt.items.add(files[i]);
        }
    }
    
    input.files = dt.files;
}

// Make functions globally available
window.editBlog = editBlog;
window.deleteBlog = deleteBlog;
window.removePreviewImage = removePreviewImage;

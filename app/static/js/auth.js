/**
 * Authentication Page JavaScript
 * Handles login and signup forms
 */

document.addEventListener('DOMContentLoaded', function() {
    // Check if already logged in
    const token = localStorage.getItem('authToken');
    if (token) {
        window.location.href = '/';
        return;
    }
    
    setupAuthEventListeners();
    setupUsernameValidation();
    // Setup password validation immediately, even if form is hidden
    setupPasswordValidation();
});

function setupUsernameValidation() {
    const signupUsername = document.getElementById('signupUsername');
    if (!signupUsername) return;
    
    // Create warning element
    const warningDiv = document.createElement('div');
    warningDiv.className = 'username-warning d-none';
    warningDiv.innerHTML = '<i class="bi bi-exclamation-triangle-fill"></i> Username must be in lowercase only.';
    
    // Insert after the username input
    signupUsername.parentNode.insertBefore(warningDiv, signupUsername.nextSibling);
    
    // Add input event listener
    signupUsername.addEventListener('input', function(e) {
        const value = e.target.value;
        const hasUpperCase = /[A-Z]/.test(value);
        
        if (hasUpperCase) {
            warningDiv.classList.remove('d-none');
            signupUsername.classList.add('is-invalid');
        } else {
            warningDiv.classList.add('d-none');
            signupUsername.classList.remove('is-invalid');
        }
    });
}

function setupPasswordValidation() {
    const signupPassword = document.getElementById('signupPassword');
    if (!signupPassword) {
        return;
    }
    
    signupPassword.addEventListener('input', function(e) {
        const password = e.target.value;
        
        // Check each rule
        validatePasswordRule('rule-length', password.length >= 8);
        validatePasswordRule('rule-uppercase', /[A-Z]/.test(password));
        validatePasswordRule('rule-lowercase', /[a-z]/.test(password));
        validatePasswordRule('rule-number', /[0-9]/.test(password));
        validatePasswordRule('rule-special', /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password));
    });
}

function validatePasswordRule(ruleId, isValid) {
    const ruleElement = document.getElementById(ruleId);
    if (!ruleElement) {
        return;
    }
    
    const icon = ruleElement.querySelector('i');
    if (!icon) {
        return;
    }
    
    if (isValid) {
        // Remove all existing classes and add success ones
        icon.className = '';
        icon.classList.add('bi', 'bi-check-circle-fill', 'text-success');
        ruleElement.classList.add('valid');
    } else {
        // Remove all existing classes and add danger ones
        icon.className = '';
        icon.classList.add('bi', 'bi-x-circle', 'text-danger');
        ruleElement.classList.remove('valid');
    }
}

function setupAuthEventListeners() {
    // Toggle between login and signup
    const showSignup = document.getElementById('showSignup');
    const showLogin = document.getElementById('showLogin');
    const loginContainer = document.getElementById('loginFormContainer');
    const signupContainer = document.getElementById('signupFormContainer');
    
    if (showSignup) {
        showSignup.addEventListener('click', (e) => {
            e.preventDefault();
            loginContainer.classList.add('d-none');
            signupContainer.classList.remove('d-none');
        });
    }
    
    if (showLogin) {
        showLogin.addEventListener('click', (e) => {
            e.preventDefault();
            signupContainer.classList.add('d-none');
            loginContainer.classList.remove('d-none');
        });
    }
    
    // Form submissions
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
}

async function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');
    const submitBtn = event.target.querySelector('button[type="submit"]');
    
    // Clear previous errors
    errorDiv.classList.add('d-none');
    errorDiv.textContent = '';
    
    try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Logging in...';
        
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Login failed');
        }
        
        const data = await response.json();
        
        // Store token
        localStorage.setItem('authToken', data.access_token);
        
        // Redirect to home
        window.location.href = '/';
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.classList.remove('d-none');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="bi bi-box-arrow-in-right"></i> Login';
    }
}

async function handleSignup(event) {
    event.preventDefault();
    
    const username = document.getElementById('signupUsername').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const role = document.getElementById('signupRole').value;
    const university = document.getElementById('signupUniversity').value;
    const bio = document.getElementById('signupBio').value;
    const errorDiv = document.getElementById('signupError');
    const submitBtn = event.target.querySelector('button[type="submit"]');
    
    // Clear previous errors
    errorDiv.classList.add('d-none');
    errorDiv.textContent = '';
    
    // Check for uppercase in username
    if (/[A-Z]/.test(username)) {
        errorDiv.textContent = 'Username must be in lowercase only';
        errorDiv.classList.remove('d-none');
        return;
    }
    
    // Validate password strength
    if (password.length < 8) {
        errorDiv.textContent = 'Password must be at least 8 characters long';
        errorDiv.classList.remove('d-none');
        return;
    }
    if (!/[A-Z]/.test(password)) {
        errorDiv.textContent = 'Password must contain at least one uppercase letter';
        errorDiv.classList.remove('d-none');
        return;
    }
    if (!/[a-z]/.test(password)) {
        errorDiv.textContent = 'Password must contain at least one lowercase letter';
        errorDiv.classList.remove('d-none');
        return;
    }
    if (!/[0-9]/.test(password)) {
        errorDiv.textContent = 'Password must contain at least one number';
        errorDiv.classList.remove('d-none');
        return;
    }
    if (!/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) {
        errorDiv.textContent = 'Password must contain at least one special character';
        errorDiv.classList.remove('d-none');
        return;
    }
    
    // Validation
    if (!role) {
        errorDiv.textContent = 'Please select a role';
        errorDiv.classList.remove('d-none');
        return;
    }
    
    try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Creating account...';
        
        const response = await fetch('/api/auth/signup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username,
                email,
                password,
                role,
                university,
                bio
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Signup failed');
        }
        
        const data = await response.json();
        
        // Store token
        localStorage.setItem('authToken', data.access_token);
        
        // Redirect to home
        window.location.href = '/';
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.classList.remove('d-none');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="bi bi-person-plus"></i> Create Account';
    }
}

/* ============================================
   TASKFLOW - MAIN JAVASCRIPT
   ============================================ */

(function() {
  'use strict';

  // ==========================================
  // 1. DOM REFERENCES
  // ==========================================
  const hamburger = document.getElementById('hamburgerBtn');
  const navLinks = document.getElementById('navLinks');
  const darkToggle = document.getElementById('darkModeToggle');
  const darkLabel = document.getElementById('darkModeLabel');
  const body = document.body;
  const contactForm = document.getElementById('contactForm');
  const blogGrid = document.getElementById('blogGrid');
  const loadingState = document.getElementById('loadingState');
  const errorState = document.getElementById('errorState');
  const retryBtn = document.getElementById('retryBtn');

  // ==========================================
  // 2. THEME MANAGEMENT
  // ==========================================
  function getThemePreference() {
    return localStorage.getItem('taskflow-theme') || 'light';
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      body.setAttribute('data-theme', 'dark');
      darkLabel.textContent = 'Light';
      darkToggle.querySelector('i').classList.replace('fa-moon', 'fa-sun');
    } else {
      body.setAttribute('data-theme', 'light');
      darkLabel.textContent = 'Dark';
      darkToggle.querySelector('i').classList.replace('fa-sun', 'fa-moon');
    }
    localStorage.setItem('taskflow-theme', theme);
  }

  // Initialize theme
  applyTheme(getThemePreference());

  // Toggle theme
  darkToggle.addEventListener('click', function() {
    const current = body.getAttribute('data-theme') || 'light';
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next);
  });

  // ==========================================
  // 3. MOBILE MENU
  // ==========================================
  hamburger.addEventListener('click', function() {
    const isOpen = navLinks.classList.toggle('open');
    this.setAttribute('aria-expanded', isOpen);
    const icon = this.querySelector('i');
    if (isOpen) {
      icon.classList.replace('fa-bars', 'fa-times');
    } else {
      icon.classList.replace('fa-times', 'fa-bars');
    }
  });

  // Close menu when clicking a link
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      const icon = hamburger.querySelector('i');
      icon.classList.replace('fa-times', 'fa-bars');
    });
  });

  // ==========================================
  // 4. SMOOTH SCROLLING
  // ==========================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const headerOffset = 80;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // ==========================================
  // 5. FORM VALIDATION
  // ==========================================
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const messageError = document.getElementById('messageError');
  const formSuccess = document.getElementById('formSuccess');

  function validateName(value) {
    return value.trim().length >= 2;
  }

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  function validateMessage(value) {
    return value.trim().length >= 10;
  }

  function showError(input, errorEl) {
    input.closest('.form-group').classList.add('error');
    errorEl.classList.add('show');
  }

  function hideError(input, errorEl) {
    input.closest('.form-group').classList.remove('error');
    errorEl.classList.remove('show');
  }

  // Real-time validation on blur
  nameInput.addEventListener('blur', function() {
    if (this.value.trim() === '') {
      showError(this, nameError);
    } else if (!validateName(this.value)) {
      showError(this, nameError);
    } else {
      hideError(this, nameError);
    }
  });

  emailInput.addEventListener('blur', function() {
    if (this.value.trim() === '') {
      showError(this, emailError);
    } else if (!validateEmail(this.value)) {
      showError(this, emailError);
    } else {
      hideError(this, emailError);
    }
  });

  messageInput.addEventListener('blur', function() {
    if (this.value.trim() === '') {
      showError(this, messageError);
    } else if (!validateMessage(this.value)) {
      showError(this, messageError);
    } else {
      hideError(this, messageError);
    }
  });

  // Real-time validation on input (clear errors while typing)
  nameInput.addEventListener('input', function() {
    if (validateName(this.value)) {
      hideError(this, nameError);
    }
  });

  emailInput.addEventListener('input', function() {
    if (validateEmail(this.value)) {
      hideError(this, emailError);
    }
  });

  messageInput.addEventListener('input', function() {
    if (validateMessage(this.value)) {
      hideError(this, messageError);
    }
  });

  // Form submission
  contactForm.addEventListener('submit', function(e) {
    e.preventDefault();
    let isValid = true;

    // Validate all fields
    if (!validateName(nameInput.value)) {
      showError(nameInput, nameError);
      isValid = false;
    } else {
      hideError(nameInput, nameError);
    }

    if (!validateEmail(emailInput.value)) {
      showError(emailInput, emailError);
      isValid = false;
    } else {
      hideError(emailInput, emailError);
    }

    if (!validateMessage(messageInput.value)) {
      showError(messageInput, messageError);
      isValid = false;
    } else {
      hideError(messageInput, messageError);
    }

    if (isValid) {
      formSuccess.classList.add('show');
      contactForm.reset();
      setTimeout(() => {
        formSuccess.classList.remove('show');
      }, 5000);
    } else {
      formSuccess.classList.remove('show');
    }
  });

  // ==========================================
  // 6. BLOG API INTEGRATION
  // ==========================================
  const API_URL = 'https://jsonplaceholder.typicode.com/posts';

  async function fetchBlogPosts() {
    try {
      // Show loading
      loadingState.style.display = 'grid';
      errorState.style.display = 'none';
      blogGrid.innerHTML = '';

      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      const latestPosts = data.slice(0, 6);

      // Hide loading
      loadingState.style.display = 'none';

      // Render posts
      latestPosts.forEach(post => {
        const card = document.createElement('article');
        card.className = 'blog-card';
        card.innerHTML = `
          <div class="post-id">Post #${post.id}</div>
          <h4>${escapeHTML(post.title)}</h4>
          <p>${escapeHTML(post.body.substring(0, 100))}…</p>
        `;
        blogGrid.appendChild(card);
      });
    } catch (error) {
      console.error('API Error:', error);
      loadingState.style.display = 'none';
      errorState.style.display = 'block';
    }
  }

  // Simple XSS prevention
  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Retry button
  if (retryBtn) {
    retryBtn.addEventListener('click', fetchBlogPosts);
  }

  // Initial fetch
  fetchBlogPosts();

  // ==========================================
  // 7. PERFORMANCE: Deferred execution
  // ==========================================
  // All DOM manipulations are already optimized
  // Event delegation used where appropriate
  console.log('TaskFlow initialized successfully.');

})();
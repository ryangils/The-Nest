// ===== MOBILE NAV =====
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');
const navBar    = document.querySelector('.nav');

function setMenu(open) {
  if (!navLinks || !navToggle) return;
  if (open && navBar) {
    // Start the full-screen menu right under the menu bar
    const bottom = navBar.getBoundingClientRect().bottom;
    document.documentElement.style.setProperty('--nav-bottom', bottom + 'px');
  }
  navLinks.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('menu-open', open);
}

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));

  // Close the menu when a link is tapped or Escape is pressed
  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
}

// ===== SCROLL TO TOP =====
const scrollBtn = document.getElementById('scrollTop');

if (scrollBtn) {
  window.addEventListener('scroll', () => {
    scrollBtn.classList.toggle('visible', window.scrollY > 400);
  });

  scrollBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ===== CONTACT FORM =====
const form  = document.getElementById('contactForm');
const toast = document.getElementById('toast');

if (form) {
  // Required fields for custom validation
  const requiredFields = form.querySelectorAll('[required]');

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    // Clear previous errors
    form.querySelectorAll('.field-error').forEach(el => el.remove());
    form.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));

    requiredFields.forEach(field => {
      const value = field.value.trim();
      const empty = value === '';
      const invalidEmail = field.type === 'email' && value !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

      if (empty || invalidEmail) {
        valid = false;
        field.classList.add('input-error');
        const msg = document.createElement('span');
        msg.className = 'field-error';
        msg.setAttribute('role', 'alert');
        msg.textContent = empty
          ? 'This field is required.'
          : 'Please enter a valid email address.';
        field.insertAdjacentElement('afterend', msg);
      }
    });

    if (!valid) return;

    // Submit to Formspree
    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    })
      .then(response => {
        if (response.ok) {
          if (toast) {
            toast.textContent = 'Message sent! We\'ll be in touch soon.';
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 4000);
          }
          form.reset();
        } else {
          return response.json().then(data => {
            const msg = data.errors ? data.errors.map(e => e.message).join(', ') : 'Something went wrong.';
            throw new Error(msg);
          });
        }
      })
      .catch(_error => {
        if (toast) {
          toast.textContent = 'Sorry, that didn\'t go through. Please try again or email us directly.';
          toast.classList.add('show');
          setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => { toast.textContent = ''; }, 300);
          }, 4000);
        }
      });
  });

  // Clear error styling on input
  requiredFields.forEach(field => {
    field.addEventListener('input', () => {
      field.classList.remove('input-error');
      const err = field.nextElementSibling;
      if (err && err.classList.contains('field-error')) err.remove();
    });
  });
}

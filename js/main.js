const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-navigation');
const currentYear = document.querySelector('#current-year');

document.querySelectorAll('img.fade-in-image').forEach((image) => {
  const revealImage = () => image.classList.add('is-loaded');
  if (image.complete) {
    revealImage();
  } else {
    image.addEventListener('load', revealImage, { once: true });
    image.addEventListener('error', revealImage, { once: true });
  }
});

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

const currentPagePath = window.location.pathname.endsWith('/')
  ? `${window.location.pathname}index.html`
  : window.location.pathname;
document.querySelectorAll('.primary-navigation a[href], .site-footer a[href]').forEach((link) => {
  if (link.origin === window.location.origin && link.pathname === currentPagePath) {
    link.setAttribute('aria-current', 'page');
  }
});

if (menuToggle && navigation) {
  const setMenuOpen = (isOpen) => {
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    navigation.classList.toggle('is-open', isOpen);
  };

  menuToggle.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
  });

  navigation.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('click', (event) => {
    if (menuToggle.getAttribute('aria-expanded') === 'true'
      && event.target instanceof Node
      && !navigation.contains(event.target)
      && !menuToggle.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 800 && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
    }
  });
}




// MOBILE MENU TOGGLE
function toggleMenu() {
  document.querySelector('.nav-links').classList.toggle('show');
}

// SECTION FADE-IN ANIMATION
const sections = document.querySelectorAll('section');
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.2 });

sections.forEach(sec => observer.observe(sec));

// PRODUCT CHECKOUT REDIRECT
function goCheckout(product) {
  window.location.href =
    "https://www.premiumbeeftallowph.store/checkout?product=" +
    encodeURIComponent(product);
}


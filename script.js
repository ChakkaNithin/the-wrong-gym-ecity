/* ═══════════════════════════════════════════════════════════
   THE WRONG GYM E CITY — Interactive JavaScript
   Scroll animations, counters, carousel, FAQ, mobile menu
   ═══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  // ── Scroll Reveal Animation ──
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Also reveal children with stagger class
        if (entry.target.classList.contains('stagger')) {
          entry.target.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(child => {
            child.classList.add('visible');
          });
        }
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // Also observe stagger containers
  document.querySelectorAll('.stagger').forEach(el => revealObserver.observe(el));

  // ── Sticky Navigation ──
  const nav = document.querySelector('.nav');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
  }, { passive: true });

  // ── Mobile Menu ──
  const navToggle = document.querySelector('.nav__toggle');
  const navLinks = document.querySelector('.nav__links');
  const navOverlay = document.querySelector('.nav-overlay');

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navLinks.classList.toggle('open');
      navOverlay.classList.toggle('active');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });

    // Close on overlay click
    if (navOverlay) {
      navOverlay.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('open');
        navOverlay.classList.remove('active');
        document.body.style.overflow = '';
      });
    }

    // Close on link click
    navLinks.querySelectorAll('.nav__link').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('open');
        navOverlay.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  // ── Smooth Scrolling ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const navHeight = nav.offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // ── Animated Counters ──
  const counters = document.querySelectorAll('[data-counter]');
  let countersAnimated = false;

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !countersAnimated) {
        countersAnimated = true;
        animateCounters();
      }
    });
  }, { threshold: 0.3 });

  counters.forEach(counter => counterObserver.observe(counter));

  function animateCounters() {
    counters.forEach(counter => {
      const target = parseFloat(counter.getAttribute('data-counter'));
      const suffix = counter.getAttribute('data-suffix') || '';
      const prefix = counter.getAttribute('data-prefix') || '';
      const duration = 2000;
      const step = target / (duration / 16);
      let current = 0;
      const isDecimal = target % 1 !== 0;
      const decimalPlaces = isDecimal ? (target.toString().split('.')[1] || '').length : 0;

      const updateCounter = () => {
        current += step;
        if (current < target) {
          const displayValue = isDecimal ? current.toFixed(decimalPlaces) : Math.floor(current);
          counter.textContent = prefix + displayValue + suffix;
          requestAnimationFrame(updateCounter);
        } else {
          const displayValue = isDecimal ? target.toFixed(decimalPlaces) : target;
          counter.textContent = prefix + displayValue + suffix;
        }
      };

      updateCounter();
    });
  }

  // ── Testimonial Carousel ──
  const track = document.querySelector('.testimonial-track');
  const dots = document.querySelectorAll('.testimonial-dot');
  let currentSlide = 0;
  let slidesPerView = 3;
  let totalCards = 0;
  let autoplayInterval;

  if (track) {
    totalCards = track.children.length;

    function updateSlidesPerView() {
      if (window.innerWidth <= 768) {
        slidesPerView = 1;
      } else if (window.innerWidth <= 1024) {
        slidesPerView = 2;
      } else {
        slidesPerView = 3;
      }
    }

    function getMaxSlide() {
      return Math.max(0, totalCards - slidesPerView);
    }

    function goToSlide(index) {
      updateSlidesPerView();
      const maxSlide = getMaxSlide();
      currentSlide = Math.min(index, maxSlide);
      currentSlide = Math.max(0, currentSlide);

      const card = track.children[0];
      if (!card) return;
      const cardWidth = card.offsetWidth;
      const gap = 24;
      const offset = currentSlide * (cardWidth + gap);
      track.style.transform = `translateX(-${offset}px)`;

      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentSlide);
      });
    }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        goToSlide(i);
        resetAutoplay();
      });
    });

    function startAutoplay() {
      autoplayInterval = setInterval(() => {
        const maxSlide = getMaxSlide();
        currentSlide = currentSlide >= maxSlide ? 0 : currentSlide + 1;
        goToSlide(currentSlide);
      }, 4000);
    }

    function resetAutoplay() {
      clearInterval(autoplayInterval);
      startAutoplay();
    }

    // Touch/swipe support
    let startX = 0;
    let isDragging = false;

    track.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      isDragging = true;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      if (!isDragging) return;
      const endX = e.changedTouches[0].clientX;
      const diff = startX - endX;

      if (Math.abs(diff) > 50) {
        if (diff > 0) {
          goToSlide(currentSlide + 1);
        } else {
          goToSlide(currentSlide - 1);
        }
        resetAutoplay();
      }
      isDragging = false;
    }, { passive: true });

    window.addEventListener('resize', () => {
      goToSlide(currentSlide);
    });

    updateSlidesPerView();
    startAutoplay();
  }

  // ── FAQ Accordion ──
  const faqItems = document.querySelectorAll('.faq__item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq__question');

    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all items
      faqItems.forEach(i => i.classList.remove('active'));

      // Open clicked item if it wasn't active
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

  // ── Lead Capture Popup ──
  const popupOverlay = document.querySelector('.popup-overlay');
  const popupClose = document.querySelector('.popup__close');
  let popupShown = false;

  // Show popup after 25 seconds or on scroll 60%
  function showPopup() {
    if (popupShown || !popupOverlay) return;
    popupShown = true;
    popupOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closePopup() {
    if (!popupOverlay) return;
    popupOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  // Timer-based popup
  setTimeout(() => {
    showPopup();
  }, 25000);

  // Scroll-based popup
  window.addEventListener('scroll', () => {
    const scrollPercent = (window.scrollY + window.innerHeight) / document.body.scrollHeight;
    if (scrollPercent > 0.6) {
      showPopup();
    }
  }, { passive: true });

  if (popupClose) {
    popupClose.addEventListener('click', closePopup);
  }

  if (popupOverlay) {
    popupOverlay.addEventListener('click', (e) => {
      if (e.target === popupOverlay) closePopup();
    });
  }

  // ── Form Handling ──
  const contactForm = document.getElementById('contact-form');
  const popupForm = document.getElementById('popup-form');

  function handleFormSubmit(form, formName) {
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const formData = new FormData(form);
      const name = formData.get('name') || '';
      const phone = formData.get('phone') || '';
      const interest = formData.get('interest') || 'General Inquiry';
      const message = formData.get('message') || '';

      // Build WhatsApp message
      let waMessage = `Hi! I'm interested in joining THE WRONG GYM E CITY.%0A%0A`;
      waMessage += `*Name:* ${name}%0A`;
      if (phone) waMessage += `*Phone:* ${phone}%0A`;
      waMessage += `*Interest:* ${interest}%0A`;
      if (message) waMessage += `*Message:* ${message}%0A`;

      // Show success state
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = '✓ Redirecting to WhatsApp...';
      submitBtn.style.background = '#25D366';

      setTimeout(() => {
        window.open(`https://wa.me/919743463000?text=${waMessage}`, '_blank');
        submitBtn.textContent = originalText;
        submitBtn.style.background = '';
        form.reset();

        if (formName === 'popup') {
          closePopup();
        }
      }, 800);
    });
  }

  handleFormSubmit(contactForm, 'contact');
  handleFormSubmit(popupForm, 'popup');

  // ── Click-to-call tracking ──
  document.querySelectorAll('a[href^="tel:"]').forEach(link => {
    link.addEventListener('click', () => {
      console.log('Phone call initiated');
    });
  });

  // ── Parallax lite effect for CTA banner ──
  const ctaBanner = document.querySelector('.cta-banner__bg');
  if (ctaBanner) {
    window.addEventListener('scroll', () => {
      const section = ctaBanner.closest('.cta-banner');
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      if (rect.top < windowHeight && rect.bottom > 0) {
        const scrolled = (windowHeight - rect.top) / (windowHeight + rect.height);
        const parallaxOffset = (scrolled - 0.5) * 60;
        ctaBanner.style.transform = `translateY(${parallaxOffset}px)`;
      }
    }, { passive: true });
  }

  // ── Preload critical images ──
  const heroImg = document.querySelector('.hero__bg img');
  if (heroImg) {
    heroImg.addEventListener('load', () => {
      document.body.classList.add('loaded');
    });
  }
});

/*
 * OM GRAAND KESHAV – CORE SCRIPTS
 * Lenis Smooth Scroll, GSAP Animations, Custom Cursor, Carousels & Booking Validations
 */

// Register GSAP ScrollTrigger
if (window.gsap && window.ScrollTrigger) {
  window.gsap.registerPlugin(window.ScrollTrigger);
}

document.addEventListener('DOMContentLoaded', () => {
  initLenis();
  initCustomCursor();
  initHeader();
  initMobileNav();
  initInquiryModal();
  initRoomsCarousel();
  initTestimonialsCarousel();
  initGalleryLightbox();
  initScrollAnimations();
  initPreloader();
  initGalleryFilters();
});

/* 1. Preloader Handler */
function initPreloader() {
  window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (preloader) {
      setTimeout(() => {
        preloader.style.opacity = '0';
        preloader.style.visibility = 'hidden';
        
        // Trigger Hero entry animations if GSAP is available
        if (window.gsap) {
          const heroTl = window.gsap.timeline();
          heroTl.fromTo('.hero-tagline', 
            { opacity: 0, y: 30 }, 
            { opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: 0.5 }
          )
          .fromTo('.hero-title', 
            { opacity: 0, y: 40 }, 
            { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' },
            '-=0.75'
          )
          .fromTo('.hero-subtitle', 
            { opacity: 0, y: 30 }, 
            { opacity: 1, y: 0, duration: 1, ease: 'power3.out' },
            '-=0.75'
          )
          .fromTo('.hero-ctas .btn-primary, .hero-ctas .btn-secondary', 
            { opacity: 0, scale: 0.9 }, 
            { opacity: 1, scale: 1, duration: 0.8, stagger: 0.2, ease: 'back.out(1.5)' },
            '-=0.5'
          )
          .fromTo('.scroll-indicator', 
            { opacity: 0, y: 15 }, 
            { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' },
            '-=0.3'
          );
        }
      }, 2000); // Allow preloader animation to complete
    }
  });
}

/* 2. Lenis Smooth Scroll Engine */
function initLenis() {
  if (typeof Lenis !== 'undefined') {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    window.lenisInstance = lenis;

    // Connect Lenis to GSAP ScrollTrigger
    lenis.on('scroll', () => {
      if (window.ScrollTrigger) {
        window.ScrollTrigger.update();
      }
    });

    window.gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    window.gsap.ticker.lagSmoothing(0);

    // Dynamic hash scroll link integration
    document.querySelectorAll('a[href]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href.startsWith('#')) {
          e.preventDefault();
          const targetSection = document.getElementById(href.substring(1));
          if (targetSection) {
            lenis.scrollTo(targetSection);
          }
        } else if (href.includes('#')) {
          const pathParts = href.split('#');
          const pagePath = pathParts[0];
          const targetHash = pathParts[1];
          
          const currentFilename = window.location.pathname.split('/').pop() || 'index.html';
          if (currentFilename === pagePath || (currentFilename === '' && pagePath === 'index.html')) {
            e.preventDefault();
            const targetSection = document.getElementById(targetHash);
            if (targetSection) {
              lenis.scrollTo(targetSection);
            }
          }
        }
      });
    });

    // Handle scroll to hash on load
    window.addEventListener('load', () => {
      if (window.location.hash) {
        const target = document.querySelector(window.location.hash);
        if (target) {
          setTimeout(() => {
            lenis.scrollTo(target);
          }, 800);
        }
      }
    });
  }
}

/* 3. Custom Cursor Follower */
function initCustomCursor() {
  const cursor = document.getElementById('js-cursor');
  const follower = document.getElementById('js-cursor-follower');
  
  if (!cursor || !follower) return;

  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Render loop to add natural lag to follower
  function updateCursor() {
    // Standard cursor
    cursorX += (mouseX - cursorX) * 0.25;
    cursorY += (mouseY - cursorY) * 0.25;
    cursor.style.left = `${cursorX}px`;
    cursor.style.top = `${cursorY}px`;

    // Follower dot
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    follower.style.left = `${followerX}px`;
    follower.style.top = `${followerY}px`;

    requestAnimationFrame(updateCursor);
  }
  updateCursor();

  // Attach hover states to all interactive elements
  const interactiveSelector = 'a, button, .carousel-btn, .gallery-item, select, input, textarea, .dot';
  document.querySelectorAll(interactiveSelector).forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('active'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
  });
}

/* 4. Header Dynamic Styles */
function initHeader() {
  const header = document.getElementById('main-header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

/* 5. Mobile Navigation Overlay */
function initMobileNav() {
  const btn = document.getElementById('mobile-nav-btn');
  const closeBtn = document.getElementById('mobile-close-btn');
  const overlay = document.getElementById('mobile-overlay');
  
  if (!btn || !overlay || !closeBtn) return;

  btn.addEventListener('click', () => {
    overlay.classList.add('active');
    if (window.lenisInstance) window.lenisInstance.stop(); // Stop scroll when nav is open
  });

  const closeMenu = () => {
    overlay.classList.remove('active');
    if (window.lenisInstance) window.lenisInstance.start();
  };

  closeBtn.addEventListener('click', closeMenu);

  // Close when links are clicked
  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });
}

/* 6. Booking Inquiry Modal Handlers */
function initInquiryModal() {
  const modal = document.getElementById('inquiry-modal-container');
  const closeBtn = document.getElementById('modal-close-btn');
  const triggers = document.querySelectorAll('.js-open-inquiry');
  const form = document.getElementById('booking-inquiry-form');
  const modalForm = document.getElementById('booking-inquiry-form-modal');

  if (!modal || !closeBtn) return;

  // Open modal triggers
  triggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      modal.classList.add('active');
      if (window.lenisInstance) window.lenisInstance.stop();

      // Prefill inquiry selection type based on button meta attributes
      const type = trigger.getAttribute('data-event-type');
      const select = document.getElementById('inquiry-type') || document.getElementById('inquiry-type-m');
      if (type && select) {
        select.value = type;
      }
    });
  });

  // Close Modal
  const closeModal = () => {
    modal.classList.remove('active');
    if (window.lenisInstance) window.lenisInstance.start();
  };

  closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  const handleFormSubmit = (e, nameId, phoneId, emailId, dateId, typeId) => {
    e.preventDefault();
    
    const name = document.getElementById(nameId).value;
    const phone = document.getElementById(phoneId).value;
    const email = document.getElementById(emailId).value;
    const date = document.getElementById(dateId).value;
    const type = document.getElementById(typeId).value;

    if (!name || !phone || !email || !date || !type) {
      alert("Please fill in all required fields.");
      return;
    }

    // Visual Premium Success Alert
    const modalContent = modal.querySelector('.modal-content');
    if (modalContent) {
      modalContent.innerHTML = `
        <div style="text-align: center; padding: 2rem 0; display: flex; flex-direction: column; gap: 1.5rem; align-items: center;">
          <div style="width: 80px; height: 80px; border-radius: 50%; border: 2px solid var(--gold); display: flex; justify-content: center; align-items: center; font-size: 2.5rem; color: var(--gold); animation: scaleUp 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
            <i class="fa-solid fa-check"></i>
          </div>
          <h3 style="color: var(--gold); font-size: 2rem;">Inquiry Submitted</h3>
          <p style="color: var(--champagne-light); line-height: 1.8; max-width: 450px;">Thank you, ${name}. Your bespoke reservation request has been received. Our guest relationship director will contact you on ${phone} shortly.</p>
          <button class="btn-primary" id="success-close-btn" style="margin-top: 1rem; width: 200px;">Close</button>
        </div>
      `;

      // Set listener for the new success close button
      document.getElementById('success-close-btn').addEventListener('click', () => {
        closeModal();
        setTimeout(() => location.reload(), 300);
      });
    } else {
      // If submitted inline on contact page, show alert and reload
      alert(`Thank you, ${name}. Your inquiry has been submitted!`);
      setTimeout(() => location.reload(), 300);
    }
  };

  // Validate and submit form
  if (form) {
    form.addEventListener('submit', (e) => {
      handleFormSubmit(e, 'user-name', 'user-phone', 'user-email', 'event-date', 'inquiry-type');
    });
  }
  if (modalForm) {
    modalForm.addEventListener('submit', (e) => {
      handleFormSubmit(e, 'user-name-m', 'user-phone-m', 'user-email-m', 'event-date-m', 'inquiry-type-m');
    });
  }
}

/* 7. Rooms Slider/Carousel */
function initRoomsCarousel() {
  const track = document.getElementById('rooms-track');
  const prevBtn = document.getElementById('prev-room-btn');
  const nextBtn = document.getElementById('next-room-btn');
  
  if (!track || !prevBtn || !nextBtn) return;

  const slides = Array.from(track.children);
  let currentIndex = 0;

  const updateSlider = () => {
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
  };

  nextBtn.addEventListener('click', () => {
    if (currentIndex < slides.length - 1) {
      currentIndex++;
    } else {
      currentIndex = 0; // Loop back
    }
    updateSlider();
  });

  prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
      currentIndex--;
    } else {
      currentIndex = slides.length - 1; // Go to last
    }
    updateSlider();
  });
}

/* 8. Testimonials Carousel */
function initTestimonialsCarousel() {
  const cards = document.querySelectorAll('.testimonial-card');
  const dots = document.querySelectorAll('.testimonial-dots .dot');
  
  if (cards.length === 0) return;

  let currentIndex = 0;
  let autoTimer;

  const showTestimonial = (index) => {
    cards.forEach(card => card.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));

    cards[index].classList.add('active');
    dots[index].classList.add('active');
    currentIndex = index;
  };

  // Click on dots
  dots.forEach(dot => {
    dot.addEventListener('click', function() {
      const index = parseInt(this.getAttribute('data-index'));
      showTestimonial(index);
      resetAutoTimer();
    });
  });

  // Auto rotation
  const startAutoRotation = () => {
    autoTimer = setInterval(() => {
      let next = currentIndex + 1;
      if (next >= cards.length) next = 0;
      showTestimonial(next);
    }, 6000);
  };

  const resetAutoTimer = () => {
    clearInterval(autoTimer);
    startAutoRotation();
  };

  startAutoRotation();
}

/* 9. Photo Gallery Lightbox Modal */
function initGalleryLightbox() {
  const lightbox = document.getElementById('gallery-lightbox');
  const img = document.getElementById('lightbox-img');
  const caption = document.getElementById('lightbox-title');
  const closeBtn = document.getElementById('lightbox-close');
  const prevArrow = document.getElementById('lightbox-prev');
  const nextArrow = document.getElementById('lightbox-next');
  const items = document.querySelectorAll('.gallery-item');

  if (!lightbox || !img || !closeBtn) return;

  let currentIndex = 0;
  const galleryImages = [];

  // Parse gallery item sources and details
  items.forEach((item, idx) => {
    const itemImg = item.querySelector('img');
    const itemTitle = item.querySelector('h4');
    
    galleryImages.push({
      src: itemImg ? itemImg.src : '',
      title: itemTitle ? itemTitle.textContent : ''
    });

    item.addEventListener('click', () => {
      currentIndex = idx;
      openLightbox(currentIndex);
    });
  });

  const openLightbox = (index) => {
    const data = galleryImages[index];
    img.src = data.src;
    caption.textContent = data.title;
    lightbox.classList.add('active');
    if (window.lenisInstance) window.lenisInstance.stop();
  };

  const closeLightbox = () => {
    lightbox.classList.remove('active');
    if (window.lenisInstance) window.lenisInstance.start();
  };

  const navigate = (direction) => {
    currentIndex += direction;
    if (currentIndex < 0) currentIndex = galleryImages.length - 1;
    if (currentIndex >= galleryImages.length) currentIndex = 0;
    openLightbox(currentIndex);
  };

  closeBtn.addEventListener('click', closeLightbox);
  prevArrow.addEventListener('click', () => navigate(-1));
  nextArrow.addEventListener('click', () => navigate(1));

  // Close when outer dark area is clicked
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard support (escape, arrows)
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigate(-1);
    if (e.key === 'ArrowRight') navigate(1);
  });
}

/* 10. GSAP Scroll Trigger Animations */
function initScrollAnimations() {
  if (!window.gsap || !window.ScrollTrigger) return;

  // Reveal texts and container sections
  const reveals = document.querySelectorAll('.reveal-fade');
  reveals.forEach(reveal => {
    window.gsap.fromTo(reveal, 
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: reveal,
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      }
    );
  });

  // Dynamic zoom effect for image backdrops
  const zoomImages = document.querySelectorAll('.scroll-zoom img');
  zoomImages.forEach(img => {
    window.gsap.fromTo(img,
      { scale: 1 },
      {
        scale: 1.12,
        scrollTrigger: {
          trigger: img,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      }
    );
  });

  // Feature cards stagger reveal
  const featureCards = document.querySelectorAll('.feature-card');
  if (featureCards.length > 0) {
    window.gsap.fromTo(featureCards,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.features-grid',
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      }
    );
  }

  // Location/Map layout reveals
  const locationGrid = document.querySelector('.location-grid');
  if (locationGrid) {
    window.gsap.fromTo('.map-container',
      { opacity: 0, x: -50 },
      {
        opacity: 1,
        x: 0,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: locationGrid,
          start: 'top 80%'
        }
      }
    );
  }
}

/* 11. Gallery Filter Tabs Logic */
function initGalleryFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  
  if (filterBtns.length === 0 || galleryItems.length === 0) return;
  
  filterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      // Set active tab styling
      filterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      
      const filter = this.getAttribute('data-filter');
      
      // Filter gallery items
      galleryItems.forEach(item => {
        const category = item.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          item.classList.remove('hidden');
        } else {
          item.classList.add('hidden');
        }
      });
      
      // Refresh ScrollTrigger since layout changed
      if (window.ScrollTrigger) {
        window.ScrollTrigger.refresh();
      }
    });
  });
}

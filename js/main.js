document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // STICKY HEADER & MOBILE NAV
  // ==========================================
  const header = document.querySelector('.header-main');
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');
  
  // Header scroll class
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Mobile menu toggle
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      mobileToggle.classList.toggle('open');
      
      // Animate burger bars
      const spans = mobileToggle.querySelectorAll('span');
      if (navMenu.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(6px, -6px)';
      } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });
  }

  // ==========================================
  // STATS NUMBER COUNT UP ANIMATION
  // ==========================================
  const stats = document.querySelectorAll('.stat-number');
  if (stats.length > 0) {
    const observerOptions = {
      root: null,
      threshold: 0.5
    };

    const statsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = entry.target;
          const targetNum = parseInt(target.getAttribute('data-target'), 10);
          const suffix = target.getAttribute('data-suffix') || '';
          let count = 0;
          const speed = 2000 / targetNum; // Animates over ~2 seconds

          const updateCount = () => {
            const increment = Math.ceil(targetNum / 50);
            if (count < targetNum) {
              count += increment;
              if (count > targetNum) count = targetNum;
              target.innerText = count + suffix;
              setTimeout(updateCount, 30);
            } else {
              target.innerText = targetNum + suffix;
            }
          };

          updateCount();
          observer.unobserve(target);
        }
      });
    }, observerOptions);

    stats.forEach(stat => statsObserver.observe(stat));
  }

  // ==========================================
  // TESTIMONIALS SLIDER
  // ==========================================
  const slider = document.querySelector('.testimonials-slider');
  const slides = document.querySelectorAll('.testimonial-slide');
  const prevBtn = document.querySelector('.test-nav-btn.prev');
  const nextBtn = document.querySelector('.test-nav-btn.next');
  
  if (slider && slides.length > 0) {
    let currentSlide = 0;
    const slideCount = slides.length;

    const goToSlide = (index) => {
      currentSlide = (index + slideCount) % slideCount;
      slider.style.transform = `translateX(-${currentSlide * 100}%)`;
    };

    if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

    // Auto play every 6 seconds
    setInterval(() => {
      goToSlide(currentSlide + 1);
    }, 6000);
  }

  // ==========================================
  // APPOINTMENT BOOKING PROCESSOR
  // ==========================================
  const appointmentForm = document.getElementById('hospitalBookingForm');
  const modalOverlay = document.getElementById('bookingModalOverlay');
  const modalClose = document.getElementById('modalCloseBtn');
  
  if (appointmentForm && modalOverlay) {
    appointmentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Get field values
      const name = document.getElementById('bookingName').value;
      const email = document.getElementById('bookingEmail').value;
      const phone = document.getElementById('bookingPhone').value;
      const dept = document.getElementById('bookingDept').value;
      const doctor = document.getElementById('bookingDoctor').value;
      const date = document.getElementById('bookingDate').value;
      const time = document.getElementById('bookingTime').value;
      const msg = document.getElementById('bookingMessage').value;

      // Mock processing - generate reference number
      const randNum = Math.floor(1000 + Math.random() * 9000);
      const bookingRef = `SSP-${new Date().getFullYear()}-${randNum}`;

      // Store in LocalStorage
      const appointments = JSON.parse(localStorage.getItem('ssp_appointments') || '[]');
      const newBooking = {
        reference: bookingRef,
        name,
        email,
        phone,
        department: dept,
        doctor,
        date,
        time,
        message: msg,
        timestamp: new Date().toISOString()
      };
      appointments.push(newBooking);
      localStorage.setItem('ssp_appointments', JSON.stringify(appointments));

      // Populate Modal Content
      document.getElementById('modalRefNo').innerText = bookingRef;
      document.getElementById('modalDetails').innerText = `Appointment confirmed for ${name} in ${dept} with ${doctor} on ${date} at ${time}.`;

      // Show Modal
      modalOverlay.classList.add('active');
      appointmentForm.reset();
    });

    if (modalClose) {
      modalClose.addEventListener('click', () => {
        modalOverlay.classList.remove('active');
      });
    }

    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        modalOverlay.classList.remove('active');
      }
    });
  }

  // ==========================================
  // DOCTORS SEARCH & SPECIALTY FILTERING
  // ==========================================
  const docSearchInput = document.getElementById('doctorSearchInput');
  const docSpecialtySelect = document.getElementById('doctorSpecialtySelect');
  const docCards = document.querySelectorAll('.doc-card');

  if (docCards.length > 0) {
    const filterDoctors = () => {
      const searchTerm = docSearchInput ? docSearchInput.value.toLowerCase().trim() : '';
      const selectedDept = docSpecialtySelect ? docSpecialtySelect.value.toLowerCase() : 'all';

      docCards.forEach(card => {
        const name = card.querySelector('h3').innerText.toLowerCase();
        const specialty = card.getAttribute('data-specialty').toLowerCase();
        const matchesSearch = name.includes(searchTerm);
        const matchesDept = selectedDept === 'all' || specialty === selectedDept;

        if (matchesSearch && matchesDept) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    };

    if (docSearchInput) docSearchInput.addEventListener('input', filterDoctors);
    if (docSpecialtySelect) docSpecialtySelect.addEventListener('change', filterDoctors);
  }

  // ==========================================
  // GALLERY FILTER & LIGHTBOX MODAL
  // ==========================================
  const galleryFilters = document.querySelectorAll('.gallery-filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('galleryLightbox');
  
  if (galleryItems.length > 0) {
    // Category Filtering
    galleryFilters.forEach(btn => {
      btn.addEventListener('click', () => {
        // Toggle Active Class
        galleryFilters.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filterVal = btn.getAttribute('data-filter');

        galleryItems.forEach(item => {
          const category = item.getAttribute('data-category');
          if (filterVal === 'all' || category === filterVal) {
            item.style.display = 'block';
          } else {
            item.style.display = 'none';
          }
        });
      });
    });

    // Lightbox triggers
    if (lightbox) {
      const lightboxImg = lightbox.querySelector('.lightbox-content img');
      const lightboxCaption = lightbox.querySelector('.lightbox-caption');
      const lightboxClose = lightbox.querySelector('.lightbox-close');

      galleryItems.forEach(item => {
        item.addEventListener('click', () => {
          const img = item.querySelector('img');
          const captionText = item.querySelector('.gallery-overlay h4').innerText;

          if (img && lightboxImg) {
            lightboxImg.src = img.src;
            if (lightboxCaption) lightboxCaption.innerText = captionText;
            lightbox.classList.add('active');
          }
        });
      });

      if (lightboxClose) {
        lightboxClose.addEventListener('click', () => {
          lightbox.classList.remove('active');
        });
      }

      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
          lightbox.classList.remove('active');
        }
      });
    }
  }

  // ==========================================
  // DEPARTMENTS PAGE INNER TABS
  // ==========================================
  const tabBtns = document.querySelectorAll('.dept-tab-btn');
  const tabPanels = document.querySelectorAll('.dept-tab-content-panel');

  if (tabBtns.length > 0 && tabPanels.length > 0) {
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabPanels.forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        const targetPanelId = btn.getAttribute('data-target');
        const targetPanel = document.getElementById(targetPanelId);

        if (targetPanel) {
          targetPanel.classList.add('active');
        }
      });
    });
  }

  // ==========================================
  // FAQ ACCORDIONS
  // ==========================================
  const faqHeaders = document.querySelectorAll('.faq-header');

  faqHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const parent = header.parentElement;
      const body = parent.querySelector('.faq-body');
      
      // Close other open accordions
      document.querySelectorAll('.faq-item').forEach(item => {
        if (item !== parent && item.classList.contains('active')) {
          item.classList.remove('active');
          item.querySelector('.faq-body').style.maxHeight = '0px';
          item.querySelector('.faq-body').style.paddingBottom = '0px';
        }
      });

      parent.classList.toggle('active');

      if (parent.classList.contains('active')) {
        body.style.maxHeight = body.scrollHeight + 40 + 'px';
        body.style.paddingBottom = '20px';
      } else {
        body.style.maxHeight = '0px';
        body.style.paddingBottom = '0px';
      }
    });
  });

});

/**
 * ELCC Website - Gallery JavaScript
 * Handles lightbox, image filtering, and gallery interactions
 */

document.addEventListener('DOMContentLoaded', function() {

  // ============================================
  // Gallery Filtering
  // ============================================
  const filterButtons = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (filterButtons.length > 0) {
    filterButtons.forEach(button => {
      button.addEventListener('click', function() {
        const filter = this.getAttribute('data-filter');

        // Update active button
        filterButtons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');

        // Filter gallery items
        galleryItems.forEach(item => {
          const category = item.getAttribute('data-category');

          if (filter === 'all' || category === filter) {
            item.style.display = 'block';
            // Fade in animation
            item.style.opacity = '0';
            setTimeout(() => {
              item.style.transition = 'opacity 0.3s ease-in-out';
              item.style.opacity = '1';
            }, 10);
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }

  // ============================================
  // Lightbox Functionality
  // ============================================
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.querySelector('.lightbox-close');
  let currentImageIndex = 0;
  let visibleImages = [];

  // Function to open lightbox
  function openLightbox(index) {
    if (lightbox && lightboxImg) {
      currentImageIndex = index;
      const imgElement = visibleImages[index].querySelector('img');

      if (imgElement) {
        lightboxImg.src = imgElement.src;
        lightboxImg.alt = imgElement.alt || 'Gallery image';
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
      }
    }
  }

  // Function to close lightbox
  function closeLightbox() {
    if (lightbox) {
      lightbox.classList.remove('active');
      document.body.style.overflow = ''; // Restore scrolling
    }
  }

  // Function to show next image
  function nextImage() {
    currentImageIndex = (currentImageIndex + 1) % visibleImages.length;
    openLightbox(currentImageIndex);
  }

  // Function to show previous image
  function previousImage() {
    currentImageIndex = (currentImageIndex - 1 + visibleImages.length) % visibleImages.length;
    openLightbox(currentImageIndex);
  }

  // Get currently visible images
  function updateVisibleImages() {
    visibleImages = Array.from(galleryItems).filter(item => {
      return window.getComputedStyle(item).display !== 'none';
    });
  }

  // Add click event to gallery items
  galleryItems.forEach((item, index) => {
    item.addEventListener('click', function() {
      updateVisibleImages();
      const visibleIndex = visibleImages.indexOf(item);
      if (visibleIndex !== -1) {
        openLightbox(visibleIndex);
      }
    });

    // Add keyboard support (Enter/Space to open)
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        updateVisibleImages();
        const visibleIndex = visibleImages.indexOf(item);
        if (visibleIndex !== -1) {
          openLightbox(visibleIndex);
        }
      }
    });
  });

  // Close button
  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  // Click outside image to close
  if (lightbox) {
    lightbox.addEventListener('click', function(e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }

  // ============================================
  // Keyboard Navigation for Lightbox
  // ============================================
  document.addEventListener('keydown', function(e) {
    if (!lightbox || !lightbox.classList.contains('active')) return;

    switch(e.key) {
      case 'Escape':
        closeLightbox();
        break;
      case 'ArrowRight':
        nextImage();
        break;
      case 'ArrowLeft':
        previousImage();
        break;
    }
  });

  // ============================================
  // Touch Swipe Support for Mobile
  // ============================================
  if (lightbox) {
    let touchStartX = 0;
    let touchEndX = 0;

    lightbox.addEventListener('touchstart', function(e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', function(e) {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    function handleSwipe() {
      const swipeThreshold = 50;
      const diff = touchStartX - touchEndX;

      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          // Swiped left - show next image
          nextImage();
        } else {
          // Swiped right - show previous image
          previousImage();
        }
      }
    }
  }

  // ============================================
  // Image Loading Error Handler
  // ============================================
  const allImages = document.querySelectorAll('.gallery-item img');

  allImages.forEach(img => {
    img.addEventListener('error', function() {
      // Create a placeholder if image fails to load
      const placeholder = document.createElement('div');
      placeholder.style.cssText = `
        width: 100%;
        height: 100%;
        background-color: #e0e0e0;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #666;
        font-size: 14px;
      `;
      placeholder.textContent = 'Image not available';

      this.parentElement.appendChild(placeholder);
      this.style.display = 'none';
    });
  });

  // ============================================
  // Lazy Loading Observer (for future real images)
  // ============================================
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            imageObserver.unobserve(img);
          }
        }
      });
    }, {
      rootMargin: '50px 0px',
      threshold: 0.01
    });

    // Observe all images with data-src attribute
    document.querySelectorAll('img[data-src]').forEach(img => {
      imageObserver.observe(img);
    });
  }

  // ============================================
  // Gallery Stats (for debugging)
  // ============================================
  if (galleryItems.length > 0) {
    console.log(`Gallery initialized with ${galleryItems.length} images`);

    // Count images by category
    const categories = {};
    galleryItems.forEach(item => {
      const cat = item.getAttribute('data-category') || 'uncategorized';
      categories[cat] = (categories[cat] || 0) + 1;
    });

    console.log('Images by category:', categories);
  }

});

// ============================================
// Export functions for external use
// ============================================
window.galleryUtils = {
  /**
   * Programmatically open lightbox with specific image
   * @param {number} index - Image index to display
   */
  openImage: function(index) {
    const event = new CustomEvent('openLightbox', { detail: { index } });
    document.dispatchEvent(event);
  },

  /**
   * Get total number of gallery images
   * @returns {number}
   */
  getTotalImages: function() {
    return document.querySelectorAll('.gallery-item').length;
  }
};

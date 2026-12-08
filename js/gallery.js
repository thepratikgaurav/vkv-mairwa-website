const galleryGrid = document.querySelector('[data-gallery-grid]');
const galleryFilters = document.querySelector('.gallery-filters');

if (galleryGrid && galleryFilters) {
  const galleryStatus = document.querySelector('[data-gallery-status]');
  const categoryLabels = {
    campus: 'Campus & Classrooms',
    events: 'Events & Activities',
    sports: 'Sports & Trips',
    'patna-tour': 'Educational Tour: Patna (Feb 2026)',
    'annual-celebration': 'Annual Celebration 2025',
    'kushinagar-tour': 'Educational Tour: Kushinagar & Ramkola (Oct 2024)',
    'nalanda-rajgir-tour': 'Educational Tour: Nalanda & Rajgir (Sept 2023)'
  };
  let visiblePhotos = [];
  let currentPhoto = 0;
  let lightbox;
  let lightboxImage;
  let lightboxCaption;
  let previousButton;
  let nextButton;
  const optimizedImageUrls = [];
  const maxGalleryImageEdge = 1600;

  const optimizeGalleryImage = (image) => {
    if (image.dataset.optimizationAttempted === 'true') {
      return;
    }
    image.dataset.optimizationAttempted = 'true';

    const largestEdge = Math.max(image.naturalWidth, image.naturalHeight);
    if (!largestEdge || largestEdge <= maxGalleryImageEdge) {
      return;
    }

    const scale = maxGalleryImageEdge / largestEdge;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext('2d');
    if (!context) {
      canvas.width = 0;
      canvas.height = 0;
      return;
    }

    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      canvas.width = 0;
      canvas.height = 0;
      if (!blob) {
        return;
      }

      const optimizedUrl = URL.createObjectURL(blob);
      optimizedImageUrls.push(optimizedUrl);
      image.src = optimizedUrl;
    }, 'image/jpeg', 0.82);
  };

  window.addEventListener('pagehide', () => {
    optimizedImageUrls.forEach((url) => URL.revokeObjectURL(url));
  }, { once: true });

  const isGalleryItem = (item) => item
    && typeof item.imageUrl === 'string'
    && item.imageUrl.trim().length > 0
    && typeof item.title === 'string'
    && typeof item.category === 'string'
    && (item.eventDate == null || typeof item.eventDate === 'string')
    && (item.caption == null || typeof item.caption === 'string');

  const getCategoryLabel = (category) => categoryLabels[category]
    || category.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

  const getBadgeLabel = (item) => typeof item.caption === 'string'
    && item.caption.includes('Ek Ped Maa Ke Naam 2.0')
    ? 'Ek Ped Maa Ke Naam 2.0 (August 2025)'
    : getCategoryLabel(item.category);

  const createCaption = (item) => {
    const caption = document.createElement('figcaption');
    const category = document.createElement('span');
    category.textContent = getBadgeLabel(item);
    const title = document.createElement('strong');
    title.textContent = item.title;
    caption.append(category, title);
    return caption;
  };

  const createPlaceholder = (item) => {
    const placeholder = document.createElement('div');
    placeholder.className = 'gallery-placeholder-card';
    placeholder.setAttribute('role', 'img');
    placeholder.setAttribute('aria-label', `${item.title} photo placeholder`);
    const title = document.createElement('strong');
    title.textContent = 'Photo coming soon';
    placeholder.append(title);
    return placeholder;
  };

  const createPhotoCard = (item) => {
    const card = document.createElement('figure');
    card.className = 'gallery-card';
    card.dataset.galleryCategory = item.category;
    card.dataset.eventDate = item.eventDate || '';
    const caption = typeof item.caption === 'string' ? item.caption : '';

    if (!item.imageUrl) {
      card.append(createPlaceholder(item), createCaption(item));
      return card;
    }

    const button = document.createElement('button');
    button.className = 'gallery-image-button';
    button.type = 'button';
    button.dataset.galleryOpen = '';
    button.dataset.caption = caption;
    button.setAttribute('aria-label', `View photo: ${item.title}`);

    const image = document.createElement('img');
    image.className = 'fade-in-image';
    image.alt = caption || item.title;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.addEventListener('load', () => {
      image.classList.add('is-loaded');
      optimizeGalleryImage(image);
    });

    const placeholder = document.createElement('span');
    placeholder.className = 'gallery-placeholder';
    placeholder.hidden = true;
    placeholder.append('Photo coming soon');
    placeholder.setAttribute('role', 'img');
    placeholder.setAttribute('aria-label', `${item.title} photo unavailable`);

    image.addEventListener('error', () => {
      image.hidden = true;
      placeholder.hidden = false;
      button.disabled = true;
    });

    button.append(image, placeholder);
    card.append(button, createCaption(item));
    image.src = item.imageUrl;
    return card;
  };

  const createFilterButton = (category, label, active = false) => {
    const button = document.createElement('button');
    button.className = 'gallery-filter';
    button.type = 'button';
    button.dataset.galleryFilter = category;
    button.setAttribute('aria-pressed', String(active));
    button.textContent = label;
    return button;
  };

  const createLightbox = () => {
    const dialog = document.createElement('dialog');
    dialog.className = 'gallery-lightbox';
    dialog.id = 'gallery-lightbox';
    dialog.setAttribute('aria-label', 'Photo viewer');

    const closeButton = document.createElement('button');
    closeButton.className = 'lightbox-close';
    closeButton.type = 'button';
    closeButton.dataset.lightboxClose = '';
    closeButton.setAttribute('aria-label', 'Close photo viewer');
    closeButton.textContent = '×';

    const stage = document.createElement('div');
    stage.className = 'lightbox-stage';
    previousButton = document.createElement('button');
    previousButton.className = 'lightbox-control';
    previousButton.type = 'button';
    previousButton.dataset.lightboxPrevious = '';
    previousButton.setAttribute('aria-label', 'Previous photo');
    previousButton.textContent = '←';

    const figure = document.createElement('figure');
    figure.className = 'lightbox-figure';
    lightboxImage = document.createElement('img');
    lightboxImage.className = 'lightbox-image';
    lightboxImage.loading = 'lazy';
    lightboxImage.decoding = 'async';
    lightboxImage.classList.add('fade-in-image');
    lightboxImage.addEventListener('load', () => lightboxImage.classList.add('is-loaded'));
    lightboxCaption = document.createElement('figcaption');
    lightboxCaption.className = 'lightbox-caption';
    figure.append(lightboxImage, lightboxCaption);

    nextButton = document.createElement('button');
    nextButton.className = 'lightbox-control';
    nextButton.type = 'button';
    nextButton.dataset.lightboxNext = '';
    nextButton.setAttribute('aria-label', 'Next photo');
    nextButton.textContent = '→';

    stage.append(previousButton, figure, nextButton);
    dialog.append(closeButton, stage);
    document.body.append(dialog);
    return { dialog, closeButton };
  };

  const getVisiblePhotos = () => Array.from(
    galleryGrid.querySelectorAll('.gallery-card:not([hidden]) [data-gallery-open]')
  ).filter((trigger) => !trigger.disabled);

  const updateLightboxPhoto = (index) => {
    currentPhoto = (index + visiblePhotos.length) % visiblePhotos.length;
    const trigger = visiblePhotos[currentPhoto];
    const image = trigger.querySelector('img');
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightboxCaption.textContent = trigger.dataset.caption;
    previousButton.disabled = visiblePhotos.length < 2;
    nextButton.disabled = visiblePhotos.length < 2;
  };

  const initializeLightbox = () => {
    const modal = createLightbox();
    lightbox = modal.dialog;
    modal.closeButton.addEventListener('click', () => lightbox.close());
    previousButton.addEventListener('click', () => updateLightboxPhoto(currentPhoto - 1));
    nextButton.addEventListener('click', () => updateLightboxPhoto(currentPhoto + 1));
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });
    galleryGrid.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }
      const trigger = event.target.closest('[data-gallery-open]');
      if (!trigger || trigger.disabled) {
        return;
      }
      visiblePhotos = getVisiblePhotos();
      currentPhoto = visiblePhotos.indexOf(trigger);
      if (currentPhoto < 0) {
        return;
      }
      updateLightboxPhoto(currentPhoto);
      lightbox.showModal();
    });
    document.addEventListener('keydown', (event) => {
      if (!lightbox.open) {
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        lightbox.close();
      } else if (visiblePhotos.length > 1 && event.key === 'ArrowLeft') {
        event.preventDefault();
        updateLightboxPhoto(currentPhoto - 1);
      } else if (visiblePhotos.length > 1 && event.key === 'ArrowRight') {
        event.preventDefault();
        updateLightboxPhoto(currentPhoto + 1);
      }
    });
  };

  const renderGallery = (items) => {
    const categories = [...new Set(items.map((item) => item.category))];
    const preferredOrder = ['campus', 'events', 'sports', 'patna-tour', 'annual-celebration', 'kushinagar-tour', 'nalanda-rajgir-tour'];
    const orderedCategories = preferredOrder.filter((category) => categories.includes(category))
      .concat(categories.filter((category) => !preferredOrder.includes(category)));

    galleryFilters.replaceChildren(
      createFilterButton('all', 'All', true),
      ...orderedCategories.map((category) => createFilterButton(category, getCategoryLabel(category)))
    );
    galleryGrid.replaceChildren(...items.map(createPhotoCard));
    galleryStatus.hidden = true;
    initializeLightbox();

    galleryFilters.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }
      const button = event.target.closest('[data-gallery-filter]');
      if (!button) {
        return;
      }
      galleryFilters.querySelectorAll('[data-gallery-filter]').forEach((filterButton) => {
        filterButton.setAttribute('aria-pressed', String(filterButton === button));
      });
      galleryGrid.querySelectorAll('.gallery-card').forEach((card) => {
        card.hidden = button.dataset.galleryFilter !== 'all'
          && card.dataset.galleryCategory !== button.dataset.galleryFilter;
      });
    });
  };

  const loadGallery = async () => {
    try {
      const response = await fetch('data/gallery.json');
      if (!response.ok) {
        throw new Error(`Gallery request failed: ${response.status}`);
      }
      const items = await response.json();
      if (!Array.isArray(items) || !items.every(isGalleryItem)) {
        throw new Error('Gallery data has an invalid format.');
      }
      renderGallery(items);
    } catch (error) {
      console.error('Unable to load the school gallery.', error);
      galleryStatus.classList.add('gallery-error');
      galleryStatus.textContent = 'Gallery photos could not be loaded. Please try again later.';
    }
  };

  loadGallery();
}

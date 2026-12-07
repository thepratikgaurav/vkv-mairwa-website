const noticeList = document.querySelector('[data-notice-list]');

if (noticeList) {
  const noticeStatus = document.querySelector('[data-notice-status]');
  const noticeEmpty = document.querySelector('[data-notice-empty]');

  const isNotice = (notice) => notice
    && typeof notice.title === 'string'
    && typeof notice.date === 'string'
    && (notice.category == null || typeof notice.category === 'string')
    && (notice.summary == null || typeof notice.summary === 'string')
    && (notice.pdfUrl == null || typeof notice.pdfUrl === 'string');

  const formatNoticeDate = (date) => {
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(parsedDate);
  };

  const createNoticeCard = (notice) => {
    const card = document.createElement('article');
    card.className = 'notice-card';
    if (typeof notice.id === 'string') {
      card.dataset.noticeId = notice.id;
    }

    const meta = document.createElement('div');
    meta.className = 'notice-card-meta';
    const date = document.createElement('time');
    date.dateTime = notice.date;
    date.textContent = formatNoticeDate(notice.date);
    meta.append(date);
    if (typeof notice.category === 'string' && notice.category.trim()) {
      const category = document.createElement('span');
      category.className = 'notice-category';
      category.textContent = notice.category;
      meta.append(category);
    }

    const title = document.createElement('h3');
    title.className = 'notice-card-title';
    title.textContent = notice.title;
    card.append(meta, title);
    if (typeof notice.summary === 'string' && notice.summary.trim()) {
      const summary = document.createElement('p');
      summary.className = 'notice-card-summary';
      summary.textContent = notice.summary;
      card.append(summary);
    }

    if (typeof notice.pdfUrl === 'string' && notice.pdfUrl.trim()) {
      const link = document.createElement('a');
      link.className = 'notice-pdf-link';
      link.href = notice.pdfUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'View notice PDF';
      card.append(link);
    }

    return card;
  };

  const loadNotices = async () => {
    try {
      const response = await fetch('data/notices.json');
      if (!response.ok) {
        throw new Error(`Notices request failed: ${response.status}`);
      }

      const notices = await response.json();
      if (!Array.isArray(notices) || !notices.every(isNotice)) {
        throw new Error('Notices data has an invalid format.');
      }

      const newestFirst = notices.slice().sort((first, second) => {
        const firstDate = Date.parse(first.date);
        const secondDate = Date.parse(second.date);
        return (Number.isNaN(secondDate) ? -Infinity : secondDate)
          - (Number.isNaN(firstDate) ? -Infinity : firstDate);
      });

      noticeList.replaceChildren(...newestFirst.map(createNoticeCard));
      noticeStatus.hidden = true;
      noticeEmpty.hidden = newestFirst.length > 0;
    } catch (error) {
      console.error('Unable to load school notices.', error);
      noticeStatus.classList.add('notice-error');
      noticeStatus.textContent = 'Notices could not be loaded. Please try again later.';
      noticeEmpty.hidden = true;
    }
  };

  loadNotices();
}

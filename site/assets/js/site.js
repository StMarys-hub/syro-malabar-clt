const navbarFallback = `
<header class="site-header">
  <a class="site-brand" href="/" aria-label="St. Mary's Syro-Malabar Catholic Church home">
    <img src="/images/navbarImage.png" alt="St. Mary's Syro-Malabar Catholic Church">
  </a>
  <input class="menu-checkbox" type="checkbox" id="menu-toggle" aria-label="Open navigation menu">
  <label class="menu-button" for="menu-toggle"><span></span><span></span><span></span></label>
  <nav class="site-nav" aria-label="Main navigation">
    <a data-page="home" href="/">Home</a>
    <details class="nav-dropdown">
      <summary>About</summary>
      <div class="dropdown-menu">
        <a data-page="parish-history" data-section="about" href="/about/parish-history">Parish History</a>
        <a data-page="diocese-history" data-section="about" href="/about/diocese-history">Diocese History</a>
        <a data-page="syro-malabar-church" data-section="about" href="/about/syro-malabar-church">Syro-Malabar Church</a>
        <a data-page="our-parish-vicar" data-section="about" href="/about/our-parish-vicar">Our Parish Vicar</a>
        <a data-page="bulletins" data-section="about" href="/about/bulletins">Bulletins</a>
      </div>
    </details>
    <details class="nav-dropdown">
      <summary>Liturgy</summary>
      <div class="dropdown-menu">
        <a data-page="liturgical-books" data-section="liturgy" href="/liturgy/liturgical-books">Liturgical Books</a>
        <a data-page="sacraments" data-section="liturgy" href="/liturgy/sacraments">Sacraments</a>
      </div>
    </details>
    <a href="/#mass-times">Mass Schedule</a>
    <a data-page="ministries" href="/ministries">Ministries</a>
    <a data-page="apps" href="/apps">Apps</a>
    <a data-page="contact" href="/contact">Contact</a>
    <a class="nav-button" href="https://stthomas.parishon.net/charlotte/site/login" target="_blank" rel="noopener noreferrer">Parish On Net</a>
  </nav>
</header>`;

async function loadNavbar() {
  const navbarMount = document.getElementById('navbar');

  if (!navbarMount) {
    return;
  }

  try {
    const response = await fetch('/assets/partials/navbar.html');

    if (!response.ok) {
      throw new Error('Navbar file could not be loaded.');
    }

    navbarMount.innerHTML = await response.text();
  } catch {
    navbarMount.innerHTML = navbarFallback;
  }

  const currentPage = document.body.dataset.page;
  const currentSection = document.body.dataset.section;

  navbarMount.querySelectorAll('[data-page]').forEach((link) => {
    if (link.dataset.page === currentPage) {
      link.classList.add('active');
      link.closest('.nav-dropdown')?.classList.add('active');
    }
  });

  if (currentSection) {
    const sectionMenu = navbarMount.querySelector(`[data-section="${currentSection}"]`)?.closest('.nav-dropdown');
    sectionMenu?.classList.add('active');
  }

  initNavbarDropdowns(navbarMount);
}

function initNavbarDropdowns(navbarMount) {
  const dropdowns = navbarMount.querySelectorAll('.nav-dropdown');

  dropdowns.forEach((dropdown) => {
    dropdown.addEventListener('toggle', () => {
      if (!dropdown.open) {
        return;
      }

      dropdowns.forEach((otherDropdown) => {
        if (otherDropdown !== dropdown) {
          otherDropdown.removeAttribute('open');
        }
      });
    });
  });

  document.addEventListener('click', (event) => {
    if (navbarMount.contains(event.target)) {
      return;
    }

    dropdowns.forEach((dropdown) => {
      dropdown.removeAttribute('open');
    });
  });
}

function initRevealAnimations() {
  const revealItems = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const revealOnScroll = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealOnScroll.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: '0px 0px -8% 0px',
    threshold: 0.01
  });

  revealItems.forEach((item) => {
    revealOnScroll.observe(item);
  });
}

async function loadAnnouncementText() {
  const announcementText = document.getElementById('announcement-text');
  const announcementTicker = document.getElementById('announcements');

  if (!announcementText) {
    return;
  }

  try {
    const response = await fetch(`/announcements-scroll-homepage.txt?v=${Date.now()}`, {
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error('Announcement file could not be loaded.');
    }

    const text = (await response.text()).trim();

    if (text) {
      announcementText.textContent = text;
    } else {
      announcementTicker?.setAttribute('hidden', '');
    }
  } catch {
    announcementTicker?.setAttribute('hidden', '');
  }
}

function loadSyroCalendarScript() {
  const scriptSrc = 'https://syrocalendar.com/API/SyroCalendar.min.1.0.2.js';

  if (window.__syroCalendarScriptPromise) {
    return window.__syroCalendarScriptPromise;
  }

  const existingScript = document.querySelector(`script[src="${scriptSrc}"]`);

  window.__syroCalendarScriptPromise = new Promise((resolve, reject) => {
    if (window.SyroCalendar_GetEvents_TableForm) {
      resolve();
      return;
    }

    const script = existingScript || document.createElement('script');
    const loadingTimeout = window.setTimeout(() => {
      reject(new Error('SyroCalendar script timed out.'));
    }, 10000);

    script.addEventListener('load', () => {
      window.clearTimeout(loadingTimeout);
      script.dataset.syroCalendarLoaded = 'true';
      resolve();
    }, { once: true });

    script.addEventListener('error', () => {
      window.clearTimeout(loadingTimeout);
      reject(new Error('SyroCalendar script could not be loaded.'));
    }, { once: true });

    if (!existingScript) {
      script.src = scriptSrc;
      script.async = true;
      document.head.appendChild(script);
    } else if (script.dataset.syroCalendarLoaded === 'true') {
      window.clearTimeout(loadingTimeout);
      resolve();
    }
  });

  return window.__syroCalendarScriptPromise;
}

function initSyroCalendarWidgets() {
  const readingsWidget = document.getElementById('SyroCalendar_LiturgicalReadings_Eng');
  const eventsWidget = document.getElementById('SyroCalendar_Events_TableForm');

  if (!readingsWidget && !eventsWidget) {
    return;
  }

  const widgetLoadTimeout = 6000;
  const widgets = [readingsWidget, eventsWidget].filter(Boolean);
  const initialTextByWidget = new Map();
  const isAuthorizedDomain = ['stmarysyroclt.org', 'www.stmarysyroclt.org'].includes(window.location.hostname);

  widgets.forEach((widget) => {
    initialTextByWidget.set(widget, widget.textContent.trim());
    widget.classList.add('is-loading');
  });

  const hasLoadedContent = (widget) => {
    if (widget.dataset.fallbackRendered === 'true') {
      return false;
    }
    const text = widget.textContent.trim();
    return Boolean(text) && text !== initialTextByWidget.get(widget);
  };

  const createFallbackLink = (label, href, isPrimary) => {
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = isPrimary ? 'syro-fallback-btn syro-fallback-btn-primary' : 'syro-fallback-btn';
    link.textContent = label;
    return link;
  };

  const showUnavailable = (widget) => {
    if (!widget || hasLoadedContent(widget) || widget.dataset.fallbackRendered === 'true') {
      return;
    }

    widget.dataset.fallbackRendered = 'true';
    widget.classList.remove('is-loading');
    widget.classList.add('syro-widget-error', 'syro-widget-fallback');
    widget.textContent = '';

    const isReadings = widget === readingsWidget;
    const message = document.createElement('p');
    message.className = 'syro-fallback-message';
    if (isAuthorizedDomain) {
      message.textContent = isReadings
        ? 'Live SyroCalendar readings are temporarily unavailable. You can view today\'s readings directly below.'
        : 'Live Syro-Malabar calendar events are temporarily unavailable. You can view today\'s calendar directly below.';
    } else {
      message.textContent = isReadings
        ? 'Live SyroCalendar readings activate automatically on stmarysyroclt.org (domain-authorized by SyroCalendar). Open today\'s readings directly:'
        : 'Live Syro-Malabar calendar events activate automatically on stmarysyroclt.org (domain-authorized by SyroCalendar). Open today\'s calendar directly:';
    }

    const actions = document.createElement('div');
    actions.className = 'syro-fallback-actions';
    actions.appendChild(
      createFallbackLink(
        isReadings ? 'View Today\'s Readings on SyroCalendar' : 'Open SyroCalendar.com',
        'https://syrocalendar.com/',
        true
      )
    );
    actions.appendChild(
      createFallbackLink(
        isReadings ? 'Open Ephphatha Bible' : 'Open Parish App',
        isReadings ? 'https://stmarys-hub.github.io/Ephphatha/' : 'https://parish-7tg.pages.dev/',
        false
      )
    );

    widget.appendChild(message);
    widget.appendChild(actions);
  };

  widgets.forEach((widget) => {
    const observer = new MutationObserver(() => {
      if (hasLoadedContent(widget)) {
        widget.classList.remove('is-loading', 'syro-widget-error');
        observer.disconnect();
      }
    });

    observer.observe(widget, {
      childList: true,
      characterData: true,
      subtree: true
    });
  });

  loadSyroCalendarScript()
    .then(() => {
      if (window.FetchData) {
        window.FetchData();
      }

      if (window.SyroCalendar_GetEvents_TableForm) {
        window.SyroCalendar_GetEvents_TableForm();
      } else {
        showUnavailable(eventsWidget);
      }

      window.setTimeout(() => {
        widgets.forEach(showUnavailable);
      }, widgetLoadTimeout);
    })
    .catch(() => {
      widgets.forEach(showUnavailable);
    });
}

loadNavbar();
initRevealAnimations();
loadAnnouncementText();
initSyroCalendarWidgets();

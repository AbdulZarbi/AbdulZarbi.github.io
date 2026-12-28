// Cookie banner + Google Analytics for every page.
// Loaded by index.html (homepage) and _includes/analytics.html (Quarto pages).
// Google Analytics is added to the page only after the visitor clicks "Allow".
(function () {
  const GA_ID = 'G-R3GPYRD854';
  const SITE = 'abdulzarbi.com';           // GA runs only here, so local previews don't count as visits
  const KEY = 'analytics-choice';          // where the choice is saved in the visitor's browser
  const ONE_YEAR = 365 * 24 * 60 * 60 * 1000;

  let gaLoaded = false;

  // Returns 'allow', 'deny', or null (no choice yet, or it is over a year old)
  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      return saved && Date.now() - saved.time < ONE_YEAR ? saved.choice : null;
    } catch (e) {
      return null;                         // storage blocked or damaged: treat as "not asked"
    }
  }

  function saveChoice(choice) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ choice: choice, time: Date.now() }));
    } catch (e) { /* storage blocked: the choice lasts for this page only */ }
  }

  function startAnalytics() {
    window['ga-disable-' + GA_ID] = false;
    if (gaLoaded || location.hostname !== SITE) return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    // Visit counts only: advertising features stay off
    gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(script);
  }

  function stopAnalytics() {
    window['ga-disable-' + GA_ID] = true;  // Google's own off switch
    // Delete the cookies Google Analytics set (their names start with _ga)
    document.cookie.split('; ').forEach(function (cookie) {
      const name = cookie.split('=')[0];
      if (!name.startsWith('_ga')) return;
      ['', '; domain=' + location.hostname, '; domain=.' + location.hostname].forEach(function (domain) {
        document.cookie = name + '=; path=/; max-age=0' + domain;
      });
    });
  }

  function choose(choice) {
    saveChoice(choice);
    if (choice === 'allow') startAnalytics(); else stopAnalytics();
    document.getElementById('consent-banner').remove();
  }

  function showBanner() {
    if (document.getElementById('consent-banner')) return;
    const banner = document.createElement('section');
    banner.id = 'consent-banner';
    banner.setAttribute('aria-label', 'Cookie choice');
    banner.innerHTML = `
      <style>
        #consent-banner {
          position: fixed; left: 1rem; bottom: 1rem; z-index: 1100;   /* above the sticky header (1000) */
          box-sizing: border-box; width: calc(100% - 2rem); max-width: 25rem; padding: 1rem 1.25rem;
          background: #fff; color: #2C3E50; border: 1px solid #e5e7eb; border-radius: 8px;
          box-shadow: 0 8px 30px rgba(30, 58, 95, 0.2);
          font: 400 0.95rem/1.5 'Work Sans', sans-serif;
        }
        #consent-banner p { margin: 0 0 0.75rem; }
        #consent-banner a { color: #4169E1; text-decoration: underline; }
        #consent-banner div { display: flex; gap: 0.75rem; }
        #consent-banner button {   /* both buttons look the same, so neither answer is pushed */
          flex: 1; min-height: 44px; padding: 0.5rem 1rem; cursor: pointer;
          background: #4169E1; color: #fff; border: 0; border-radius: 4px; font: inherit; font-weight: 600;
        }
        #consent-banner button:hover { background: #1E3A5F; }
        #consent-banner button:focus-visible { outline: 3px solid #1E3A5F; outline-offset: 2px; }
      </style>
      <p>This site uses Google Analytics to count visits and see which pages people read. It runs, and sets cookies, only if you allow it. <a href="/privacy.html">Privacy page</a></p>
      <div>
        <button type="button" data-choice="deny">No thanks</button>
        <button type="button" data-choice="allow">Allow</button>
      </div>`;
    banner.querySelectorAll('button').forEach(function (button) {
      button.addEventListener('click', function () { choose(button.dataset.choice); });
    });
    document.body.prepend(banner);         // first in the page, so keyboard users reach it first
  }

  // The Privacy page has a button with this id to change the choice later
  function connectChangeButton() {
    const button = document.getElementById('change-cookie-choice');
    if (!button) return;
    button.addEventListener('click', function () {
      showBanner();
      document.querySelector('#consent-banner button').focus();
    });
  }

  // This file is loaded with "defer", so the page is ready by the time this runs
  connectChangeButton();
  const choice = readChoice();
  if (choice === 'allow') startAnalytics();
  if (choice === null) showBanner();
})();

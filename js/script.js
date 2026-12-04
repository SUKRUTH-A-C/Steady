/* =====================================================================
   STEADY LAUNCHER  -  script.js
   =====================================================================
   This file makes the page work. index.html only draws the empty phone;
   everything you see INSIDE the phone is built here.

   HOW THE FILE IS ORGANISED (top to bottom)
     1. Small helpers and saved data    (what the app remembers)
     2. Screen builders                 (functions that return the HTML of each screen)
     3. Moving between screens          (go, render, calibration taps)
     4. Button clicks                   (what happens when you press a button)
     5. Comfort features                (contacts, profiles, voice, undo)
     6. Touch modes and scroll buttons  (Release / Hold, on-screen scroll rail)
     7. Start-up                        (the last lines that switch everything on)

   A FEW JAVASCRIPT WORDS USED IN THIS FILE
     const   a name whose value is set once (it never points to something else)
     let     a name whose value can change later
     function name(a, b) { ... }   a reusable block of code; "return" sends a value back
     `text ${value} text`          a "template string": ${...} is replaced by the value
     if / else                     do one thing or the other
     for (let i = 0; i < list.length; i++)   repeat once for every item in a list
     list.push(item)               add an item to the end of a list
     object.key                    read one value from an object, e.g. prefs.size
     try { ... } catch { ... }     try something; if it fails, run the catch part instead

   WHY IS EVERYTHING INSIDE ONE BIG FUNCTION?
   All the code below sits inside a function called startSteady().
   That keeps our variables private, so they cannot clash with anything
   else that lives in the browser window. The last line of the file calls it.
   ===================================================================== */

function startSteady() {
  try {

    /* ===================================================================
       1. SMALL HELPERS AND SAVED DATA
       =================================================================== */

    // $('#id') is a short name for document.querySelector('#id').
    // It finds ONE element on the page using a CSS selector.
    function $(selector) {
      return document.querySelector(selector);
    }

    // Makes a copy of an object, e.g. copyObject({ a: 1 }) gives a NEW { a: 1 }.
    // Changing the copy does not change the original.
    function copyObject(original) {
      return Object.assign({}, original);
    }

    // Makes a copy of a list of objects (each object is copied too).
    function copyList(list) {
      const result = [];
      for (let i = 0; i < list.length; i++) {
        result.push(copyObject(list[i]));
      }
      return result;
    }


    // ---- Icons --------------------------------------------------------
    // Each icon is just the "path" of a drawing (an SVG path).
    // icon('home') wraps one of these paths in an <svg> tag.
    const icons = {
      mic: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0V5ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8',
      plus: 'M12 4v16M4 12h16',
      minus: 'M4 12h16',
      down: 'm5 9 7 7 7-7',
      up: 'm5 15 7-7 7 7',
      sun: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5l1.5 1.5M5 19l1.5-1.5M17.5 6.5l1.5-1.5',
      volume: 'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 4q7 8 0 16',
      wifi: 'M2 8q10-10 20 0M5 12q7-7 14 0M8 16q4-4 8 0M12 20h.01',
      data: 'M7 3v18M3 7l4-4 4 4M17 21V3M13 17l4 4 4-4',
      arrow: 'M5 12h14m-5-5 5 5-5 5',
      back: 'm14 6-6 6 6 6',
      check: 'm5 12 4 4L19 6',
      shield: 'M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6l-8-3Zm-4 9 3 3 5-6',
      heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
      phone: 'M7 3H4c-1 0-2 1-2 2 0 10 7 17 17 17 1 0 2-1 2-2v-3l-5-2-2 2c-3-1-6-4-7-7l2-2-2-5Z',
      message: 'M21 11a9 9 0 0 1-9 9H4l-3 2 2-7a9 9 0 1 1 18-4ZM7 10h10M7 14h6',
      camera: 'M8 6 10 3h4l2 3h4a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
      photo: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 16l5-5 5 5 3-3 5 5M15 7h.01',
      map: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
      grid: 'M3 3h6v6H3ZM15 3h6v6h-6ZM3 15h6v6H3ZM15 15h6v6h-6Z',
      settings: 'M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1 1-3Zm7 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
      search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-1 5 6 6',
      home: 'm3 11 9-8 9 8v10h-6v-7H9v7H3Z',
      note: 'M5 3h14v18H5ZM9 8h6M9 12h6M9 16h3',
      calendar: 'M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2ZM7 2v6M17 2v6M3 11h18M8 15h.01M12 15h.01M16 15h.01',
      clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
      music: 'M9 18V5l11-2v13M9 17c0 4-6 5-6 2s6-4 6-2Zm11-2c0 4-6 5-6 2s6-4 6-2Z',
      target: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
      play: 'm8 4 12 8-12 8V4Z',
      pause: 'M8 5v14M16 5v14',
      delete: 'M9 5h12v14H9L3 12l6-7Zm4 5 4 4m0-4-4 4',
      expand: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
      info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v6M12 7h.01'
    };

    // Returns the HTML of one icon. If the name is unknown we use the "grid" icon.
    function icon(name) {
      return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name] || icons.grid}"/></svg>`;
    }


    // ---- Preferences (the user's comfort settings) ---------------------
    // These are the starting values. Anything the user changes is saved
    // in the browser (localStorage) under the name 'steady-prefs'.
    const defaults = {
      assist: true,            // repeat-tap guard on/off
      delay: 350,              // pause (ms) the guard waits between taps
      size: 'large',           // 'compact', 'large' or 'xl'
      contrast: false,         // stronger contrast
      motion: false,           // reduce motion
      scrollAssist: true,      // on-screen scroll buttons (the + and - Up/Down buttons). Now ON from the start; the original had false
      scrollSide: 'right',     // 'left' or 'right'
      scrollPosition: 'middle',// 'top', 'middle' or 'bottom'
      scrollStep: 'medium',    // 'small', 'medium' or 'large'
      touchMode: 'tap',        // 'tap', 'release' or 'hold'
      holdMs: 800,             // how long to hold (ms) in hold mode
      undoEnabled: true,       // show the Undo bar
      favourites: true,        // show favourite contacts on home
      confirmCalls: true,      // ask before a call preview
      voiceEnabled: false      // show the voice shortcut
    };

    let prefs = copyObject(defaults);   // the settings in use right now
    let note = '';                 // text typed in the Notes app
    let hasSetup = false;          // true if the user has used the app before


    // Takes saved settings and returns a CLEAN copy.
    // It throws away anything strange (wrong type, unknown value), so a
    // damaged save file can never break the app.
    function normalizePrefs(saved) {
      const result = copyObject(defaults);
      if (!saved || typeof saved !== 'object') return result;

      // Settings that must be true/false
      const yesNoKeys = ['assist', 'contrast', 'motion', 'scrollAssist', 'undoEnabled', 'favourites', 'confirmCalls', 'voiceEnabled'];
      for (const key of yesNoKeys) {
        if (typeof saved[key] === 'boolean') result[key] = saved[key];
      }

      // Settings that must be one of a short list of allowed values
      const allowedValues = {
        size: ['compact', 'large', 'xl'],
        delay: [350, 650],
        scrollSide: ['left', 'right'],
        scrollPosition: ['top', 'middle', 'bottom'],
        scrollStep: ['small', 'medium', 'large'],
        touchMode: ['tap', 'release', 'hold'],
        holdMs: [500, 800, 1200]
      };
      for (const key in allowedValues) {
        if (allowedValues[key].includes(saved[key])) result[key] = saved[key];
      }
      return result;
    }


    // Load saved settings + note from the browser (try/catch = "if storage is blocked, carry on").
    try {
      const storedPreferences = localStorage.getItem('steady-prefs');
      hasSetup = Boolean(storedPreferences);   // true if something was saved before
      prefs = normalizePrefs(JSON.parse(storedPreferences || '{}'));
      note = localStorage.getItem('steady-note') || '';
    } catch {
      // Storage is not available: keep the default settings.
    }


    // ---- App state (things that change while you use the app) ---------
    // ---- Which HTML file shows which screen ---------------------------
    // Every main screen now has its own HTML file. When a button asks for
    // one of these screens, the browser opens that file.
    // (The small sample apps, like Phone or Camera, still open inside the
    //  page you are on, so they are not in this list.)
    const PAGE_FILES = {
      'home':            'index.html',            // front page (home screen)
      'calibration':     'calibration.html',      // 6-tap touch exercise
      'results':         'results.html',          // layout chosen after the exercise
      'apps':            'apps.html',             // list of all apps
      'settings':        'settings.html',         // main settings
      'touch-settings':  'touch-settings.html',   // tap / release / hold
      'scroll-settings': 'scroll-settings.html',  // scroll buttons
      'people-settings': 'people-settings.html',  // favourite people
      'profiles':        'profiles.html',         // 3 comfort profiles
      'voice':           'voice.html',            // voice shortcuts
      'reset':           'reset.html'             // reset saved preferences
    };

    // Each HTML file says which screen it is in <body data-page="...">
    const thisPage = document.body.dataset.page || 'home';

    let view = thisPage;           // which screen is showing
    let step = 0;                  // how many calibration taps are finished
    let samples = [];              // the recorded calibration taps
    let busy = false;              // true for a moment after a calibration tap
    let calSkipped = false;        // true if the user pressed "Skip for now"
    let lastAction = -Infinity;    // time of the last button press (for the repeat-tap guard)
    let digits = '';               // numbers typed on the Phone keypad
    let chatSent = false;          // true after "Preview a quick reply"
    let calTimer = null;           // timer used between calibration taps
    let toastTimer = null;         // timer that hides the toast message
    let quickOpen = false;         // is the Quick controls panel open?


    // ---- Quick controls (brightness, volume, Wi-Fi, mobile data) ------
    const controlDefaults = { brightness: 70, volume: 50, wifi: false, data: false };
    let controls = copyObject(controlDefaults);

    try {
      const saved = JSON.parse(localStorage.getItem('steady-controls') || '{}');
      // brightness and volume: a number from 0 to 100, rounded to the nearest 10
      for (const key of ['brightness', 'volume']) {
        if (Number.isFinite(saved[key])) {
          controls[key] = Math.max(0, Math.min(100, Math.round(saved[key] / 10) * 10));
        }
      }
      // wifi and data: true or false
      for (const key of ['wifi', 'data']) {
        if (typeof saved[key] === 'boolean') controls[key] = saved[key];
      }
    } catch {
      // Ignore damaged or blocked storage.
    }

    function saveControls() {
      try {
        localStorage.setItem('steady-controls', JSON.stringify(controls));
      } catch {
        // Ignore: saving is optional.
      }
    }


    // ---- Calibration target positions (x% and y% inside the touch area) ----
    const positions = [[50, 45], [24, 28], [76, 70], [76, 28], [24, 70], [50, 45]];


    // ---- The sample apps ----------------------------------------------
    // bg = icon background colour, color = icon colour.
    const apps = [
      { id: 'phone', name: 'Phone', icon: 'phone', bg: '#dfede5', color: '#608a76' },
      { id: 'messages', name: 'Messages', icon: 'message', bg: '#e1e7f3', color: '#7389b5' },
      { id: 'whatsapp', name: 'WhatsApp', icon: 'message', bg: '#e0ece3', color: '#659475' },
      { id: 'camera', name: 'Camera', icon: 'camera', bg: '#e6e1ed', color: '#8a78a4' },
      { id: 'photos', name: 'Photos', icon: 'photo', bg: '#f1e3e5', color: '#b77d8c' },
      { id: 'maps', name: 'Maps', icon: 'map', bg: '#e8ebdd', color: '#909c6b' },
      { id: 'calendar', name: 'Calendar', icon: 'calendar', bg: '#f0e5da', color: '#b59875' },
      { id: 'clock', name: 'Clock', icon: 'clock', bg: '#e1e5f0', color: '#798aab' },
      { id: 'notes', name: 'Notes', icon: 'note', bg: '#efe8d9', color: '#ae9562' },
      { id: 'music', name: 'Music', icon: 'music', bg: '#ece0ef', color: '#a277ad' }
    ];

    // ---- Extra state used by the comfort features ----------------------
    let navigationHistory = [];   // screens visited, used by "Go back"
    let undoState = null;         // what Undo would restore
    let recognition = null;       // the active voice-recognition session (or null)
    let voiceTimer = null;        // stops listening after 15 seconds
    let voiceMessage = 'Ready when you are.';
    let touchAttempt = null;      // the press currently in progress (Release / Hold modes)
    let touchGate = null;         // remembers if the last press may become a click
    const SpeechEngine = window.SpeechRecognition || window.webkitSpeechRecognition;

    let profiles = [null, null, null];   // three saved comfort profiles
    const initialPeople = [
      { name: 'Alex', number: '', photo: '' },
      { name: 'Sam', number: '', photo: '' },
      { name: '', number: '', photo: '' }
    ];
    let people = copyList(initialPeople);   // favourite contacts (a copy, so the original list stays untouched)

    // Load saved comfort profiles
    try {
      const stored = JSON.parse(localStorage.getItem('steady-profiles') || 'null');
      if (Array.isArray(stored)) {
        // Check each of the 3 slots; keep only slots that look correct
        for (let i = 0; i < 3; i++) {
          const item = stored[i];
          if (item && typeof item.name === 'string' && item.prefs) {
            profiles[i] = { name: item.name.slice(0, 32), prefs: normalizePrefs(item.prefs) };
          } else {
            profiles[i] = null;
          }
        }
      }
    } catch {
      // Ignore damaged storage.
    }

    // Load saved favourite contacts
    try {
      const stored = JSON.parse(localStorage.getItem('steady-people') || 'null');
      if (Array.isArray(stored)) {
        // Rebuild each of the 3 people from what was saved
        for (let i = 0; i < people.length; i++) {
          const item = stored[i] || {};          // an empty object if nothing was saved here
          const name = String(item.name || '').slice(0, 32);
          const number = String(item.number || '').slice(0, 32);

          // Only accept a real picture (PNG, JPEG or WebP saved as text) that is not huge
          let photo = String(item.photo || '');
          const looksLikePicture = photo.startsWith('data:image/png;base64,') ||
                                   photo.startsWith('data:image/jpeg;base64,') ||
                                   photo.startsWith('data:image/webp;base64,');
          if (!looksLikePicture || photo.length >= 400000) {
            photo = '';
          }

          people[i] = { name: name, number: number, photo: photo };
        }
      }
    } catch {
      // Ignore damaged storage.
    }


    // ---- Small helper functions -----------------------------------------

    // Makes text safe to put inside HTML (so "<b>" shows as text, not as a tag).
    function safe(text) {
      let result = String(text);
      result = result.split('&').join('&amp;');   // do & first, so we don't change the others twice
      result = result.split('<').join('&lt;');
      result = result.split('>').join('&gt;');
      result = result.split('"').join('&quot;');
      result = result.split("'").join('&#39;');
      return result;
    }

    // Saves the current settings in the browser.
    function persist() {
      try {
        localStorage.setItem('steady-prefs', JSON.stringify(prefs));
      } catch {
        // Ignore: saving is optional.
      }
    }

    // Applies the settings to the page by switching CSS classes on <body>.
    // (The CSS file decides what each class looks like.)
    function appearance() {
      document.body.classList.toggle('compact-layout', prefs.size === 'compact');
      document.body.classList.toggle('extra-large', prefs.size === 'xl');
      document.body.classList.toggle('high-contrast', prefs.contrast);
      document.body.classList.toggle('reduce-motion', prefs.motion);
      syncScrollAssist();
    }

    // Shows a small message at the bottom of the page for 2.8 seconds.
    function toast(message) {
      const toastBox = $('#toast');
      toastBox.textContent = message;
      toastBox.classList.add('visible');
      clearTimeout(toastTimer);   // restart the countdown if a toast is already showing
      toastTimer = setTimeout(function () {
        toastBox.classList.remove('visible');
      }, 2800);
    }

    // The small "steady." logo + label shown at the top of a screen.
    function mini(label) {
      return `<div class="mini-brand"><span class="mini-word">steady.</span><span class="small-badge">${label}</span></div>`;
    }

    // A screen title with a Back button. "back" is the screen the button returns to.
    function heading(title, back) {
      if (back === undefined) back = 'home';   // no second value given: go back to home
      return `<div class="page-heading"><button class="back-button" data-view="${back}" aria-label="Back to ${back}">${icon('back')}</button><h2 tabindex="-1">${title}</h2></div>`;
    }

    // The big "Back to home" button at the bottom of many screens.
    function homeButton() {
      return `<button class="secondary sticky-home" data-view="home">${icon('home')} Back to home</button>`;
    }

    // The coloured square icon used for each app.
    function appIcon(app) {
      return `<span class="app-icon" style="--icon-bg:${app.bg};--icon-color:${app.color}">${icon(app.icon)}</span>`;
    }


    /* ===================================================================
       2. SCREEN BUILDERS
       -------------------------------------------------------------------
       Each function below RETURNS a piece of HTML (as text) for one screen.
       render() later puts that text inside the phone.
       The ${...} parts are filled in with real values. A line that starts
       with "+" simply joins on one more piece of text.
       =================================================================== */


    // ---- Screen 1: the touch exercise (calibration) ---------------------
    function calibration() {
      const target = positions[step];   // where the circle appears this time: [x%, y%]

      // The little progress dashes: one per tap, filled ("done") for finished taps
      let dashes = '';
      for (let i = 0; i < positions.length; i++) {
        if (i < step) {
          dashes += '<i class="done"></i>';
        } else {
          dashes += '<i class=""></i>';
        }
      }

      return (
        mini('LET’S GET COMFORTABLE') +
        `<h2 tabindex="-1">Let’s find<br>your rhythm.</h2>` +
        `<p class="subtext">Aim for the centre with your usual hand.<br>Touches outside the circle count too.</p>` +

        // progress text + dashes
        `<div class="progress-meta"><span id="cal-progress" role="status">${step} OF 6 TAPS COMPLETE</span><span>At your pace</span></div>` +
        `<div class="progress-track" aria-hidden="true">${dashes}</div>` +

        // the touch area with the target circle placed using left/top percentages
        `<div class="target-field" id="calibration-field" aria-label="Calibration touch area">` +
          `<div class="field-grid" aria-hidden="true"></div>` +
          `<button class="target" id="tap-target" style="left:${target[0]}%;top:${target[1]}%" aria-label="Calibration target ${step + 1} of 6"></button>` +
          `<span class="field-caption">Aim for the centre · Touch anywhere in this area</span>` +
        `</div>` +

        `<p class="calm-note">${icon('heart')}No perfect taps needed.<br>Just use your natural touch.</p>` +
        `<button class="secondary" data-action="skip">Skip for now ${icon('arrow')}</button>` +
        `<p class="micro-note">A short touch exercise, not a medical assessment.<br>Your preferences stay in this browser.</p>`
      );
    }


    // ---- Screen 2: the result after calibration -------------------------
    function results() {
      // The sentence under the title
      let explanation;
      if (calSkipped) {
        explanation = 'We’ve kept your current control size. You can try the touch exercise whenever you like.';
      } else {
        explanation = calibrationReason();
      }

      // "Skipped" or "6 taps completed"
      let tapsText;
      if (calSkipped) {
        tapsText = 'Skipped';
      } else {
        tapsText = `${samples.length} taps completed`;
      }

      // An extra summary row, only shown when the exercise was not skipped.
      // A tap is "outside the circle" when its distance is more than 1 (1 = the circle's edge).
      let outsideRow = '';
      if (!calSkipped) {
        let outsideCount = 0;
        let measuredCount = 0;
        for (let i = 0; i < samples.length; i++) {
          const distance = samples[i].distance;
          if (distance !== null) {
            measuredCount++;
            if (distance > 1) outsideCount++;
          }
        }
        outsideRow = `<div class="summary-row"><span>Outside the circle</span><strong>${outsideCount} of ${measuredCount} measured</strong></div>`;
      }

      return (
        mini('READY WHEN YOU ARE') +
        `<div class="success-visual"><div class="success-circle">${icon('check')}</div></div>` +
        `<h2 tabindex="-1">A little more<br>comfortable.</h2>` +
        `<p class="subtext">${explanation}</p>` +

        // the summary card
        `<div class="glass summary-card">` +
          `<div class="summary-row"><span>Touch exercise</span><strong>${tapsText}</strong></div>` +
          `<div class="summary-row"><span>Icons & controls</span><strong>${sizeLabel(prefs.size)}</strong></div>` +
          outsideRow +
          `<div class="summary-row"><span>Repeat-tap guard</span><strong>On · Gentle</strong></div>` +
        `</div>` +

        `<p class="calm-note">${icon('info')}This demo uses simple rules, not AI.<br>You can change every setting.</p>` +
        `<button class="primary" data-view="home">Try my home screen ${icon('arrow')}</button>` +
        `<button class="plain-button" data-action="recalibrate">Try the touch exercise again</button>`
      );
    }


    // ---- Screen 3: the home screen ----------------------------------------
    function home() {
      // Big tiles for the first 6 apps
      let appTiles = '';
      for (let i = 0; i < 6; i++) {
        const app = apps[i];
        appTiles += `<button class="app-tile" data-view="${app.id}" aria-label="Open ${app.name} demo">${appIcon(app)}<span>${app.name}</span></button>`;
      }

      // The voice button only appears when the voice setting is on
      let voiceButton = '';
      if (prefs.voiceEnabled) {
        voiceButton = `<button class="secondary" data-view="voice">${icon('mic')} Voice shortcuts</button>`;
      }

      // "Assist on" or "Assist off"
      let assistText = 'off';
      if (prefs.assist) assistText = 'on';

      return (
        mini('YOUR EVERYDAY, SIMPLIFIED') +
        quickPanel() +
        `<div class="home-head"><span class="greeting">A little room to breathe.</span><button class="assist-pill" data-view="settings">${icon('shield')}Assist ${assistText}</button></div>` +
        // the clock and date are filled in later by updateClock()
        `<h2 class="clock" id="home-time" tabindex="-1"></h2>` +
        `<p class="date" id="home-date"></p>` +
        `<p class="home-label">Your familiar favourites</p>` +
        `<div class="app-grid">${appTiles}</div>` +
        favouritePeople() +
        `<div class="home-shortcuts">${voiceButton}<button class="secondary" data-view="profiles">${icon('shield')} My comfort profiles</button></div>` +
        `<nav class="app-dock" aria-label="Launcher navigation"><button data-view="apps">${icon('grid')} All apps</button><button data-view="settings">${icon('settings')} Settings</button></nav>` +
        `<p class="footer-note">Launcher preview · Apps are demonstrations</p>`
      );
    }


    // ---- One brightness / volume card inside Quick controls ----------------
    // key = 'brightness' or 'volume', label = text shown, symbol = icon name
    function levelControl(key, label, symbol) {
      // Two buttons: "Less" (-10) and "More" (+10)
      // The "Less" button is turned off at 0%, the "More" button at 100%
      let lessDisabled = '';
      if (controls[key] === 0) lessDisabled = 'disabled';
      let moreDisabled = '';
      if (controls[key] === 100) moreDisabled = 'disabled';

      const lowerName = label.toLowerCase();
      const stepButtons =
        `<button class="step-button" data-level="${key}" data-delta="-10" aria-label="Decrease ${lowerName} by 10 percent" ${lessDisabled}>${icon('minus')}<span>Less</span></button>` +
        `<button class="step-button" data-level="${key}" data-delta="10" aria-label="Increase ${lowerName} by 10 percent" ${moreDisabled}>${icon('plus')}<span>More</span></button>`;

      return (
        `<section class="control-card" aria-label="${label} preview">` +
          `<div class="control-title"><span>${icon(symbol)}${label}</span><output id="${key}-value" aria-live="polite" aria-label="${label} level">${controls[key]}%</output></div>` +
          `<progress class="level-meter" id="${key}-meter" max="100" value="${controls[key]}" aria-label="${label} level">${controls[key]}%</progress>` +
          `<div class="step-buttons">${stepButtons}</div>` +
        `</section>`
      );
    }


    // ---- The "Quick controls" bar and the panel that opens below it ----------
    function quickPanel() {
      // Wi-Fi and Mobile data switches
      const connectionButtons = connectionButton('wifi', 'Wi-Fi') + connectionButton('data', 'Mobile data');

      // The words and arrow on the bar change when the panel is open
      let barHint = 'Tap or pull down to open';
      let barArrow = 'down';
      let hiddenAttribute = 'hidden';
      if (quickOpen) {
        barHint = 'Tap to close';
        barArrow = 'up';
        hiddenAttribute = '';
      }

      return (
        // the bar you tap (or pull down) to open the panel
        `<button class="quick-launch" id="quick-trigger" data-action="quick-panel" aria-expanded="${quickOpen}" aria-controls="quick-panel"><span><strong>Quick controls</strong><small>${barHint}</small></span>${icon(barArrow)}</button>` +

        // the panel itself (hidden until opened)
        `<section class="quick-panel" id="quick-panel" aria-label="Quick controls" tabindex="0" ${hiddenAttribute}>` +
          `<h3>Make yourself comfortable.</h3>` +
          `<p class="quick-description">${sizeLabel(prefs.size)} controls, matched to your touch. Scroll down for connections.</p>` +
          levelControl('brightness', 'Brightness', 'sun') +
          levelControl('volume', 'Volume', 'volume') +
          `<p class="home-label">Connections</p>` +
          `<div class="connection-grid">${connectionButtons}</div>` +
          `<p class="panel-help">Preview controls only. Your device brightness, volume and connections stay unchanged.</p>` +
          `<button class="secondary panel-close" data-action="close-panel">${icon('up')} Close controls</button>` +
        `</section>`
      );
    }


    // ---- One Wi-Fi / Mobile data switch inside Quick controls ---------------
    // key = 'wifi' or 'data', name = the words shown on the button
    function connectionButton(key, name) {
      let stateText = 'Off';
      if (controls[key]) stateText = 'On';
      return `<button class="connection-button" role="switch" aria-checked="${controls[key]}" aria-label="${name} preview" data-connection="${key}">${icon(key)}<span>${name}</span><span class="connection-state">${stateText}</span></button>`;
    }


    // ---- Screen 4: "All apps" list with a search box --------------------------
    function drawer() {
      return (
        heading('All apps') +
        `<label class="search-box">${icon('search')}<input id="search" type="search" placeholder="Find an app" aria-label="Search sample apps" autocomplete="off"></label>` +
        `<p class="home-label" id="app-count">${apps.length} SAMPLE APPS</p>` +
        `<div id="app-list" class="app-list">${listApps(apps)}</div>` +
        homeButton()
      );
    }

    // The rows of the app list (sorted A to Z). Shows a message when nothing matches.
    function listApps(items) {
      if (items.length === 0) {
        return '<div class="empty-state">No apps found.<br>Try a different name.</div>';
      }
      // Copy the list, then sort the copy from A to Z by name
      const sorted = items.slice();
      sorted.sort(function (a, b) {
        return a.name.localeCompare(b.name);
      });

      let rows = '';
      for (let i = 0; i < sorted.length; i++) {
        const app = sorted[i];
        rows += `<button class="app-row" data-view="${app.id}" aria-label="Open ${app.name} demo">${appIcon(app)}${app.name}${icon('arrow')}</button>`;
      }
      return rows;
    }


    // ---- An on/off switch row used in the settings screens ---------------------
    // key = the name of the setting in "prefs", title/desc = the text shown
    function toggle(key, title, desc) {
      return `<button class="setting-row" role="switch" aria-checked="${prefs[key]}" data-toggle="${key}"><span><strong>${title}</strong><small>${desc}</small></span><span class="switch" aria-hidden="true"></span></button>`;
    }


    // ---- Screen: "Start fresh" (reset) ----------------------------------------------
    function resetScreen() {
      return (
        heading('Start fresh', 'settings') +
        `<div class="glass demo-card"><h3>Your choice, always.</h3><p>This removes your saved settings, quick-control preview values, contacts, photos, comfort profiles, calibration summary and demo note from this browser. It will return you to the touch exercise.</p></div>` +
        `<button class="primary" data-action="confirm-reset">Reset and start again</button>` +
        `<button class="secondary sticky-home" data-view="settings">Keep my preferences</button>`
      );
    }


    // Looks through the apps list and returns the app with this id (or null if none).
    function findApp(id) {
      for (let i = 0; i < apps.length; i++) {
        if (apps[i].id === id) return apps[i];
      }
      return null;
    }

    // ---- Screens: the ten sample apps ------------------------------------------------
    // id is the app's id, for example 'phone'. Each app builds its own "body" below.
    function sampleApp(id) {
      const app = findApp(id);
      if (!app) return home();   // unknown app: show the home screen instead

      let body = '';

      if (id === 'phone') {
        // One button for each key: 1 2 3 4 5 6 7 8 9 * 0 #
        const keyLabels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
        let keys = '';
        for (let i = 0; i < keyLabels.length; i++) {
          const k = keyLabels[i];
          keys += `<button data-key="${k}" aria-label="Dial ${k}">${k}</button>`;
        }
        body = (
          `<div class="glass demo-card">` +
            `<p class="home-label">Try the spacious keypad</p>` +
            `<div id="dial-display" class="dial-display" aria-live="polite">${digits || 'Your number'}</div>` +   // "||" = if digits is empty, show 'Your number'
            `<div class="keypad">${keys}</div>` +
            `<button class="secondary" data-action="backspace">${icon('delete')} Delete digit</button>` +
            `<button class="primary sticky-home" data-action="call">${icon('phone')} Preview call</button>` +
          `</div>`
        );
      }

      if (id === 'messages' || id === 'whatsapp') {
        let sentReply = '';
        if (chatSent) sentReply = '<div class="chat-bubble sent">Sounds good. See you soon!</div>';
        body = (
          `<button class="message-row" data-action="chat" aria-expanded="false"><strong>Alex <span style="float:right;font-size:10px;color:#85758e">Sample</span></strong><p>Take your time. I’ll see you soon.</p></button>` +
          `<div id="chat-panel" hidden>` +
            `<p class="home-label">SAMPLE CONVERSATION</p>` +
            `<div class="chat-bubble">Take your time. I’ll see you soon.</div>` +
            `<div id="sent-message">${sentReply}</div>` +
            `<button class="secondary" data-action="reply">Preview a quick reply</button>` +
            `<p class="micro-note">No messages are sent.</p>` +
          `</div>`
        );
      }

      if (id === 'photos') {
        let pictures = '';
        for (let i = 1; i <= 4; i++) {
          pictures += `<button class="photo-art art-${i}" data-photo="${i}" aria-label="View sample artwork ${i}"></button>`;
        }
        body = `<p class="subtext">A few quiet moments.<br>Illustrative artwork for this demo.</p><div class="photo-grid">${pictures}</div>`;
      }

      if (id === 'camera') {
        body = (
          `<div class="camera-view"><span>Camera preview illustration</span></div>` +
          `<p class="micro-note">This demo does not access your camera.</p>` +
          `<button class="primary sticky-home" data-action="shutter">${icon('camera')} Try shutter feedback</button>`
        );
      }

      if (id === 'maps') {
        body = (
          `<div class="map-view" role="img" aria-label="Illustrative map with a location pin">${icon('map')}</div>` +
          `<div class="glass demo-card" style="margin-top:16px"><h3>Somewhere peaceful.</h3><p>A sample map view. Your location is not accessed.</p></div>`
        );
      }

      if (id === 'notes') {
        let noteStatus = 'Start typing to save a note';
        if (note) noteStatus = 'Saved in this browser';
        body = (
          `<p class="subtext">A little space for your thoughts.<br>Saved only in this browser.</p>` +
          `<textarea class="note-input" id="note" aria-label="Your demo note" placeholder="Something to remember…">${safe(note)}</textarea>` +
          `<p class="micro-note" id="note-status">${noteStatus}</p>`
        );
      }

      if (id === 'calendar') {
        const today = new Date();
        const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();   // day 0 of next month = last day of this month
        const firstWeekday = new Date(today.getFullYear(), today.getMonth(), 1).getDay();        // 0 = Sunday

        // The weekday letters along the top
        const letters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
        let weekdayLetters = '';
        for (let i = 0; i < letters.length; i++) {
          weekdayLetters += `<span>${letters[i]}</span>`;
        }

        // Empty boxes so that day 1 lines up under the right weekday
        let emptyBoxes = '';
        for (let i = 0; i < firstWeekday; i++) {
          emptyBoxes += '<span></span>';
        }

        // One box per day; today's box gets the class "today"
        let dayBoxes = '';
        for (let day = 1; day <= daysInMonth; day++) {
          if (day === today.getDate()) {
            dayBoxes += `<span class="today">${day}</span>`;
          } else {
            dayBoxes += `<span class="">${day}</span>`;
          }
        }

        body = (
          `<div class="glass demo-card"><h3>${today.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h3>` +
          `<div class="calendar-grid">${weekdayLetters}${emptyBoxes}${dayBoxes}</div></div>` +
          `<p class="micro-note">Calendar preview. No events connected.</p>`
        );
      }

      if (id === 'clock') {
        body = `<div class="glass demo-card" style="text-align:center;padding:50px 15px"><span class="clock" id="demo-time"></span><p class="subtext" style="margin:20px 0 0">One moment at a time.</p></div>`;
      }

      if (id === 'music') {
        body = (
          `<div class="music-art">${icon('music')}</div>` +
          `<h3 style="margin-top:25px;text-align:center">Quiet moments</h3>` +
          `<p class="micro-note">Player interface demo · No audio file</p>` +
          `<button class="primary sticky-home" data-action="music">${icon('play')} Preview play state</button>`
        );
      }

      return `${heading(app.name)}<div class="demo-banner">Sample app · browser preview</div>${body}${homeButton()}`;
    }


    // ---- A row of choice buttons (like "Left side | Right side") ---------------------------
    // key = setting name, label = heading, options = list of [value, text] pairs
    function choice(key, label, options) {
      // "easy" buttons always work with a normal tap (they ignore Release/Hold modes)
      let easyAttribute = '';
      if (key === 'touchMode') easyAttribute = 'data-easy="true"';

      let buttons = '';
      for (let i = 0; i < options.length; i++) {
        const value = options[i][0];   // e.g. 'left'
        const text = options[i][1];    // e.g. 'Left side'
        const isSelected = String(prefs[key]) === String(value);
        buttons += `<button data-pref="${key}" data-value="${value}" aria-pressed="${isSelected}" ${easyAttribute}>${text}</button>`;
      }

      return `<div class="choice-block"><p class="section-label">${label}</p><div class="segmented" role="group" aria-label="${label}">${buttons}</div></div>`;
    }


    // ---- A link row on the Settings screen ---------------------------------------------------
    function settingsLink(target, title, description, symbol) {
      return `<button class="settings-link" data-view="${target}"><span class="link-icon">${icon(symbol)}</span><span><strong>${title}</strong><small>${description}</small></span>${icon('arrow')}</button>`;
    }


    // ---- Screen: Settings menu --------------------------------------------------------------------
    function settings() {
      return (
        heading('Make it yours') +
        `<p class="subtext">Your comfort can change from day to day.<br>Keep the help you need within reach.</p>` +
        `<div class="settings-menu">` +
          settingsLink('scroll-settings', 'Scroll without swiping', 'Position, distance and watermark buttons', 'down') +
          settingsLink('touch-settings', 'Touch & display', 'Size, hold time, undo and tap protection', 'target') +
          settingsLink('people-settings', 'Favourite contacts', 'Photo shortcuts and call confirmation', 'heart') +
          settingsLink('voice', 'Voice shortcuts', 'Speak a command or try it by typing', 'mic') +
          settingsLink('profiles', 'Comfort profiles', 'Save and restore three personal setups', 'shield') +
        `</div>` +
        `<div class="settings-actions">` +
          `<button class="secondary" data-action="recalibrate">${icon('target')} Recalibrate touch</button>` +
          `<button class="secondary" data-action="fullscreen">${icon('expand')} Full-screen preview</button>` +
          `<button class="secondary" data-action="about">${icon('info')} About this prototype</button>` +
          `<button class="plain-button danger" data-view="reset">Reset saved preferences</button>` +
        `</div>` +
        homeButton()
      );
    }


    // ---- Screen: Scroll settings ------------------------------------------------------------------------
    function scrollSettings() {
      return (
        heading('Scroll your way', 'settings') +
        `<p class="subtext">One tap, one comfortable step.<br>+ moves up. − moves down.</p>` +
        `<div class="glass settings-card">${toggle('scrollAssist', 'On-screen scroll buttons', 'Large, transparent buttons that stay within reach.')}</div>` +
        choice('scrollSide', 'Hand comfort', [['left', 'Left side'], ['right', 'Right side']]) +
        choice('scrollPosition', 'Button height', [['top', 'Top'], ['middle', 'Middle'], ['bottom', 'Bottom']]) +
        choice('scrollStep', 'Distance per tap', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]) +
        `<div class="glass comfort-note">Small moves about a quarter of the screen; Medium moves about half; Large moves about three quarters. The buttons also scroll inside Quick controls.</div>` +
        `<button class="secondary sticky-home" data-action="scroll-test">${icon('down')} Try one downward step</button>` +
        homeButton()
      );
    }


    // ---- Screen: Touch & display settings -------------------------------------------------------------------
    function touchSettings() {
      return (
        heading('Touch & display', 'settings') +
        `<p class="subtext">Choose how a touch becomes an action.</p>` +
        choice('touchMode', 'How to activate', [['tap', 'Tap'], ['release', 'Release'], ['hold', 'Hold']]) +
        `<p class="scroll-setting-help">Tap works normally. Release highlights a button while touching it; sliding outside cancels. Hold fills a ring, then lets you lift your finger to activate. Keyboard controls keep working.</p>` +
        choice('holdMs', 'Hold duration', [[500, '0.5 sec'], [800, '0.8 sec'], [1200, '1.2 sec']]) +
        `<button class="secondary sticky-home" data-action="touch-test">${icon('target')} Try your touch setting</button>` +
        `<p id="touch-test-result" class="micro-note" role="status">A safe place to practise.</p>` +
        `<button class="plain-button" data-action="normal-taps" data-easy="true">Use normal taps now</button>` +
        `<div class="glass settings-card">` +
          toggle('undoEnabled', 'Undo accidental actions', 'Keep a large Undo button until you dismiss it.') +
          toggle('assist', 'Repeat-tap guard', 'Gently filters rapid repeat button taps.') +
          toggle('contrast', 'Stronger contrast', 'More solid surfaces. Clearer edges.') +
          toggle('motion', 'Reduce motion', 'Keep screen transitions still.') +
        `</div>` +
        choice('size', 'App icons & controls', [['compact', 'Compact'], ['large', 'Large'], ['xl', 'Extra large']]) +
        choice('delay', 'Repeat-tap pause', [[350, 'Gentle'], [650, 'Longer']]) +
        homeButton()
      );
    }


    // ---- A person's picture: their photo, or their first letter if there is no photo ------------------------------
    function avatar(person) {
      if (person.photo) {
        return `<img src="${person.photo}" alt="" class="person-photo">`;
      }
      const initial = safe(person.name.slice(0, 1).toUpperCase() || '+');
      return `<span class="person-initial" aria-hidden="true">${initial}</span>`;
    }


    // ---- The "Your people" section on the home screen -----------------------------------------------------------------
    function favouritePeople() {
      if (!prefs.favourites) return '';   // the user turned this section off

      // One tile per person who has a name
      let tiles = '';
      for (let i = 0; i < people.length; i++) {
        const person = people[i];
        if (person.name) {
          tiles += `<button class="person-tile" data-person="${i}" aria-label="Preview call to ${safe(person.name)}">${avatar(person)}<strong>${safe(person.name)}</strong><small>Call preview</small></button>`;
        }
      }

      // If nobody has a name, show a hint instead
      let tilesOrHint = tiles;
      if (tiles === '') {
        tilesOrHint = '<p class="subtext">Add a person in Settings to put them here.</p>';
      }

      return (
        `<section class="favourites">` +
          `<div class="section-heading"><p class="home-label">Your people</p><button class="text-action" data-view="people-settings">Edit</button></div>` +
          `<div class="people-grid">${tilesOrHint}</div>` +
        `</section>`
      );
    }


    // ---- Screen: edit favourite contacts ------------------------------------------------------------------------------------
    function peopleSettings() {
      // One editing card per person
      let editors = '';
      for (let i = 0; i < people.length; i++) {
        const person = people[i];

        let photoText = 'Initials appear until you add a photo.';
        if (person.photo) photoText = 'Photo saved locally.';

        editors +=
        `<section class="glass person-editor">` +
          `<h3>Person ${i + 1}</h3>` +
          `<div class="person-picture">${avatar(person)}</div>` +
          `<label class="field-label" for="person-name-${i}">Name</label>` +
          `<input class="comfort-input" id="person-name-${i}" maxlength="32" value="${safe(person.name)}" placeholder="Name">` +
          `<label class="field-label" for="person-number-${i}">Phone number (optional)</label>` +
          `<input class="comfort-input" id="person-number-${i}" type="tel" maxlength="32" value="${safe(person.number)}" placeholder="Number for the preview">` +
          `<label class="field-label" for="person-photo-${i}">Choose a photo</label>` +
          `<input class="photo-upload" id="person-photo-${i}" type="file" accept="image/png,image/jpeg,image/webp" data-photo-input="${i}">` +
          `<p class="micro-note" id="photo-status-${i}" role="status">${photoText}</p>` +
          `<div class="editor-actions"><button class="secondary" data-save-person="${i}">Save person</button><button class="plain-button" data-clear-person="${i}">Clear person ${i + 1}</button></div>` +
        `</section>`;
      }

      return (
        heading('Your people', 'settings') +
        `<p class="subtext">Familiar faces, fewer steps.<br>Contact buttons preview calls in this launcher.</p>` +
        `<div class="glass settings-card">${toggle('favourites', 'Show favourite contacts', 'Keep photo shortcuts on the home screen.')}${toggle('confirmCalls', 'Confirm before calling', 'Check the person before opening a call preview.')}</div>` +
        `<p class="micro-note">Names, numbers and photos stay in this browser. Nothing is imported from your address book.</p>` +
        editors +
        homeButton()
      );
    }


    // ---- Screen: comfort profiles --------------------------------------------------------------------------------------------------
    function profilesPage() {
      const defaultNames = ['Everyday', 'More support', 'My setup'];

      // One card per profile slot
      let cards = '';
      for (let i = 0; i < profiles.length; i++) {
        const profile = profiles[i];   // null if this slot is empty

        // The name shown in the box: the saved name, or a default name
        let shownName = defaultNames[i];
        if (profile && profile.name) shownName = profile.name;
        shownName = safe(shownName);

        // The buttons change a little when the slot already has a profile
        let useDisabled = 'disabled';
        let saveText = 'Save current settings';
        if (profile) {
          useDisabled = '';
          saveText = 'Replace with current settings';
        }

        // A one-line summary of what the profile contains
        let summary = 'No saved settings yet.';
        if (profile) {
          let touchText;
          if (profile.prefs.touchMode === 'hold') {
            touchText = 'Hold ' + profile.prefs.holdMs / 1000 + ' sec';
          } else if (profile.prefs.touchMode === 'release') {
            touchText = 'Release to select';
          } else {
            touchText = 'Normal taps';
          }
          summary = `${sizeLabel(profile.prefs.size)} · ${touchText} · ${profile.prefs.scrollSide} side`;
        }

        cards += (
          `<section class="glass profile-card">` +
            `<label class="field-label" for="profile-name-${i}">Profile ${i + 1}</label>` +
            `<input class="comfort-input" id="profile-name-${i}" maxlength="32" value="${shownName}">` +
            `<p class="profile-summary">${summary}</p>` +
            `<div class="profile-actions">` +
              `<button class="primary" data-apply-profile="${i}" ${useDisabled}>Use profile</button>` +
              `<button class="secondary" data-save-profile="${i}">${saveText}</button>` +
            `</div>` +
          `</section>`
        );
      }

      return (
        heading('Comfort profiles', 'settings') +
        `<p class="subtext">Save what feels good today.<br>Restore it later without recalibrating.</p>` +
        `<div class="glass comfort-note">Saves icon size, scroll controls, touch mode, hold time, tap protection, contrast, motion and shortcut preferences. Your contacts and demo volume are kept separately.</div>` +
        cards +
        homeButton()
      );
    }


    // ---- Screen: voice shortcuts -------------------------------------------------------------------------------------------------------
    function voicePage() {
      // The status line under the buttons
      let statusText;
      if (SpeechEngine) {
        statusText = safe(voiceMessage);
      } else {
        statusText = 'Speech recognition is unavailable here. Try a typed command below.';
      }

      // The Start button is turned off if this browser cannot listen
      let startDisabled = 'disabled';
      if (SpeechEngine) startDisabled = '';

      return (
        heading('Voice shortcuts', 'settings') +
        `<p class="subtext">A little less reaching.<br>One command at a time.</p>` +
        `<div class="glass settings-card">${toggle('voiceEnabled', 'Show voice shortcut', 'Add a voice button to the home screen.')}</div>` +
        `<div class="glass comfort-note">Microphone access starts only when you tap Start listening. Your browser may use an online speech service. Voice availability depends on the browser; typing commands works offline.</div>` +
        `<button class="primary sticky-home" data-action="start-voice" ${startDisabled}>${icon('mic')} Start listening</button>` +
        `<button class="secondary sticky-home" data-action="stop-voice" data-easy="true">Stop listening</button>` +
        `<p id="voice-status" class="voice-status" role="status">${statusText}</p>` +
        `<label class="field-label" for="voice-command">Try a command by typing</label>` +
        `<input class="comfort-input" id="voice-command" placeholder="Open Phone" autocomplete="off">` +
        `<button class="secondary sticky-home" data-action="run-command">Run command</button>` +
        `<p class="section-label">Things you can say</p>` +
        `<ul class="command-list"><li>Open Phone, Messages, Camera or another app</li><li>Go home · Open Settings · Go back</li><li>Scroll up · Scroll down</li><li>Open quick controls · Close quick controls</li></ul>` +
        homeButton()
      );
    }


    /* ===================================================================
       3. MOVING BETWEEN SCREENS
       =================================================================== */

    // Switches to another screen.
    //   next  = the name of the screen, e.g. 'home' or 'settings'
    //   focus = move the keyboard focus to the new title (helps screen readers)
    //   track = remember the screen we are leaving, so "Go back" works
    function go(next, focus, track) {
      // If these two were not given, use true
      if (focus === undefined) focus = true;
      if (track === undefined) track = true;

      // Stop the microphone if it is listening
      if (recognition) stopVoice();

      // Remember the screen we are leaving (but not the setup screens)
      const setupScreens = ['calibration', 'results', 'reset'];
      if (track && next !== view && setupScreens.indexOf(view) === -1) {   // indexOf = -1 means "not in the list"
        navigationHistory.push(view);
        if (navigationHistory.length > 30) navigationHistory.shift();   // keep only the last 30
      }

      // Is this screen in a different HTML file? Then open that file.
      if (PAGE_FILES[next] && next !== thisPage) {
        saveSession();                       // remember history, Undo and taps for the next page
        location.href = PAGE_FILES[next];
        return;
      }

      view = next;
      render();

      if (focus) {
        const title = $('#app h2');
        if (title) title.focus({ preventScroll: true });
      }
      // On narrow (phone-sized) windows, jump back to the top of the page
      if (innerWidth <= 720) window.scrollTo({ top: 0, behavior: 'instant' });
    }


    // Draws the current screen inside the phone.
    // Run again every time something changes.
    function render() {
      appearance();

      // The hint text on the left of the page depends on which screen we are on
      let guideText;
      if (view === 'calibration') {
        guideText = 'Start with a few gentle taps.<br>There’s no timer. Take your time.';
      } else if (view === 'results') {
        guideText = 'A few small adjustments.<br>A little more room to be you.';
      } else {
        guideText = 'Your familiar favourites.<br>Exactly where you left them.';
      }
      $('#guide-copy').innerHTML = guideText;

      // Ask the matching screen-builder function (section 2) for its HTML
      let content = '';
      if (view === 'calibration') content = calibration();
      else if (view === 'results') content = results();
      else if (view === 'home') content = home();
      else if (view === 'apps') content = drawer();
      else if (view === 'settings') content = settings();
      else if (view === 'scroll-settings') content = scrollSettings();
      else if (view === 'touch-settings') content = touchSettings();
      else if (view === 'people-settings') content = peopleSettings();
      else if (view === 'profiles') content = profilesPage();
      else if (view === 'voice') content = voicePage();
      else if (view === 'reset') content = resetScreen();
      else content = sampleApp(view);   // anything else is one of the sample apps

      // Put the HTML inside the phone. The home screen gets an extra CSS class.
      let pageClass = '';
      if (view === 'home') pageClass = 'home-page';
      $('#app').innerHTML = `<div class="page ${pageClass}">${content}</div>`;

      // The old buttons are gone, so connect the new ones
      wire();
      wireFeatures();
      updateClock();
    }


    // ---- Quick controls panel: open / close and change levels -----------------
    function setQuickOpen(open) {
      quickOpen = open;
      const trigger = $('#quick-trigger');
      trigger.setAttribute('aria-expanded', String(open));
      let barHint = 'Tap or pull down to open';
      let barArrow = 'down';
      if (open) {
        barHint = 'Tap to close';
        barArrow = 'up';
      }
      trigger.innerHTML = `<span><strong>Quick controls</strong><small>${barHint}</small></span>${icon(barArrow)}`;
      $('#quick-panel').hidden = !open;
      if (!open) trigger.focus({ preventScroll: true });
    }

    // Changes brightness or volume by "delta" (+10 or -10), keeping it between 0 and 100.
    function updateLevel(key, delta) {
      controls[key] = Math.max(0, Math.min(100, controls[key] + delta));
      saveControls();

      $('#' + key + '-value').textContent = controls[key] + '%';
      const meter = $('#' + key + '-meter');
      meter.value = controls[key];
      meter.textContent = controls[key] + '%';

      // Disable the Less button at 0 and the More button at 100
      const buttons = document.querySelectorAll('[data-level="' + key + '"]');
      for (let i = 0; i < buttons.length; i++) {
        const button = buttons[i];
        if (Number(button.dataset.delta) < 0) {
          button.disabled = controls[key] === 0;     // the Less button
        } else {
          button.disabled = controls[key] === 100;   // the More button
        }
      }
    }


    // ---- Connect the buttons and inputs of the screen that was just drawn -------
    // (render() replaces the whole screen, so this runs after every render.)
    function wire() {

      // (a) The Quick controls bar: tap it, or pull it down, to open the panel
      const trigger = $('#quick-trigger');
      if (trigger) {
        let pull = null;               // where the finger first touched
        let suppressClick = false;     // true after a pull, so the tap that follows is ignored

        trigger.addEventListener('pointerdown', function (e) {
          if (!e.isPrimary || e.button !== 0) return;   // only the main finger / left mouse button
          pull = { x: e.clientX, y: e.clientY, id: e.pointerId };
          suppressClick = false;
          trigger.setPointerCapture(e.pointerId);
        });

        trigger.addEventListener('pointerup', function (e) {
          if (!pull || pull.id !== e.pointerId) return;
          const movedDown = e.clientY - pull.y;
          const movedSideways = Math.abs(e.clientX - pull.x);
          pull = null;
          // A pull = moved down more than 45px, and more down than sideways
          if (movedDown > 45 && movedDown > movedSideways) {
            suppressClick = true;
            setQuickOpen(true);
          }
        });

        trigger.addEventListener('pointercancel', function () { pull = null; });

        trigger.addEventListener('click', function (e) {
          // e.detail is 0 for keyboard clicks; those are never ignored
          if (suppressClick && e.detail !== 0) {
            e.stopPropagation();
            suppressClick = false;
          }
        });

        // Escape closes the panel
        $('#quick-panel').addEventListener('keydown', function (e) {
          if (e.key === 'Escape') {
            e.preventDefault();
            setQuickOpen(false);
          }
        });
      }

      // (b) The calibration touch area
      const field = $('#calibration-field');
      if (field) {
        let active = null;   // details of the touch in progress

        field.addEventListener('pointerdown', function (e) {
          if (busy || !e.isPrimary || e.button !== 0) return;
          const circle = $('#tap-target').getBoundingClientRect();
          active = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            cx: circle.left + circle.width / 2,    // centre of the circle
            cy: circle.top + circle.height / 2,
            radius: circle.width / 2
          };
          field.setPointerCapture(e.pointerId);
        });

        field.addEventListener('pointerup', function (e) {
          if (!active || active.id !== e.pointerId) return;
          const tap = active;
          active = null;

          // Ignore the tap if the finger was lifted outside the touch area
          const bounds = field.getBoundingClientRect();
          const outside = e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom;
          if (outside) return;

          // distance = how far from the centre, measured in circle radii (1 = on the edge)
          takeTap({
            distance: Math.hypot(tap.x - tap.cx, tap.y - tap.cy) / tap.radius,
            x: tap.x - bounds.left,
            y: tap.y - bounds.top
          }, false);
        });

        field.addEventListener('pointercancel', function () { active = null; });

        // Pressing Enter / Space on the circle with a keyboard (e.detail is 0)
        $('#tap-target').addEventListener('click', function (e) {
          if (e.detail === 0) takeTap({ distance: null }, true);
        });
      }

      // (c) The search box on the All apps screen
      const searchBox = $('#search');
      if (searchBox) {
        searchBox.addEventListener('input', function (e) {
          const wanted = e.target.value.trim().toLowerCase();
          // Keep only the apps whose name contains the typed letters
          const filtered = [];
          for (let i = 0; i < apps.length; i++) {
            if (apps[i].name.toLowerCase().includes(wanted)) filtered.push(apps[i]);
          }
          $('#app-list').innerHTML = listApps(filtered);

          // "1 SAMPLE APP" or "5 SAMPLE APPS"
          if (filtered.length === 1) {
            $('#app-count').textContent = '1 SAMPLE APP';
          } else {
            $('#app-count').textContent = filtered.length + ' SAMPLE APPS';
          }
        });
      }

      // (d) The text box in the Notes app: save as you type
      const noteBox = $('#note');
      if (noteBox) {
        noteBox.addEventListener('input', function (e) {
          note = e.target.value;
          try {
            localStorage.setItem('steady-note', note);
            $('#note-status').textContent = 'Saved in this browser';
          } catch {
            $('#note-status').textContent = 'Storage unavailable. Keep this page open.';
          }
        });
      }
    }


    // ---- Calibration: working out the best size from the six taps ------------------
    // Returns the words for each size setting
    function sizeLabel(size) {
      if (size === 'compact') return 'Compact';
      if (size === 'large') return 'Large & spacious';
      if (size === 'xl') return 'Extra large';
      return undefined;
    }

    // Simple rules (no AI):
    //   - fewer than 4 measured taps       -> 'large'
    //   - any tap outside the circle       -> 'xl'
    //   - all 6 taps very close to centre  -> 'compact'
    //   - otherwise                        -> 'large'
    function chooseLayout(taps) {
      // Keep only taps that have a distance (keyboard taps have none)
      const measured = [];
      for (let i = 0; i < taps.length; i++) {
        if (Number.isFinite(taps[i].distance)) measured.push(taps[i].distance);
      }

      if (measured.length < 4) return 'large';

      // Add up the distances, and check two things while we go
      let total = 0;
      let anyOutside = false;      // was any tap outside the circle?
      let allVeryClose = true;     // were all taps very near the centre?
      for (let i = 0; i < measured.length; i++) {
        total += measured[i];
        if (measured[i] > 1) anyOutside = true;
        if (measured[i] > 0.5) allVeryClose = false;
      }

      if (anyOutside) return 'xl';

      const average = total / measured.length;
      if (measured.length === 6 && average <= 0.3 && allVeryClose) return 'compact';
      return 'large';
    }

    // The explanation sentence on the results screen
    function calibrationReason() {
      let measuredCount = 0;
      for (let i = 0; i < samples.length; i++) {
        if (Number.isFinite(samples[i].distance)) measuredCount++;
      }
      if (measuredCount < 4) {
        return 'Not enough measured touches to suggest a smaller layout. We’ll keep spacious controls; you can choose a size in Settings.';
      }
      if (prefs.size === 'compact') {
        return 'Your taps stayed close to the centre. We’ve made app icons smaller and matched your quick controls, while keeping comfortable touch areas.';
      }
      if (prefs.size === 'xl') {
        return 'We recorded touches outside the circle. Your app icons and quick controls now have extra-large touch areas and more space between them.';
      }
      return 'Your taps landed within the circle. We’ve kept a spacious layout with large icons and comfortable touch areas.';
    }

    // Called for every calibration tap.
    //   sample   = { distance, x, y } describing the tap
    //   keyboard = true if it came from the keyboard
    function takeTap(sample, keyboard) {
      if (busy || view !== 'calibration') return;   // ignore taps during the short pause
      busy = true;
      samples.push(sample);

      // Show a tick on the circle
      const targetButton = $('#tap-target');
      targetButton.innerHTML = icon('check');
      targetButton.style.background = '#7f9b8c';

      // Leave a small dot where the finger touched
      if (!keyboard) {
        const marker = document.createElement('span');
        marker.className = 'touch-marker';
        marker.style.left = sample.x + 'px';
        marker.style.top = sample.y + 'px';
        marker.setAttribute('aria-hidden', 'true');
        $('#calibration-field').appendChild(marker);
      }

      $('#cal-progress').textContent = `${samples.length} OF 6 TAPS RECORDED`;

      // After half a second: show the next target, or finish after the sixth tap
      calTimer = setTimeout(function () {
        step++;
        busy = false;

        if (step === 6) {
          // Done! Work out the size and save everything.
          prefs.size = chooseLayout(samples);
          prefs.assist = true;
          prefs.delay = 350;
          persist();
          try {
            localStorage.setItem('steady-calibration', JSON.stringify({ taps: 6, size: prefs.size, completedAt: new Date().toISOString() }));
          } catch {
            // Ignore: saving is optional.
          }
          calSkipped = false;
          go('results');
        } else {
          render();
          if (keyboard) $('#tap-target').focus();
        }
      }, 500);
    }

    // Starts the touch exercise again from the beginning.
    function restart() {
      navigationHistory = [];
      clearTimeout(calTimer);
      step = 0;
      samples = [];
      busy = false;
      go('calibration');
    }


    // ---- The pop-up window ("About", photos, call previews) -------------------------
    function showDialog(html) {
      $('#close-dialog').textContent = 'Got it';
      $('#dialog-content').innerHTML = html;
      $('#dialog').showModal();   // opens the <dialog> in front of everything
    }

    function openAbout() {
      showDialog('<span class="eyebrow">A THOUGHTFUL START</span><h2>A prototype with purpose.</h2><p>Steady explores a launcher interface for people who experience hand tremors. It uses HTML, CSS and JavaScript.</p><p>The apps are demonstrations. Calibration records taps in this browser and suggests a display preset using simple rules. The quick controls preview brightness, volume, Wi-Fi and mobile data; they cannot change device settings from this HTML file. It does not diagnose tremors, train AI, or change your Android home screen.</p><p>Settings and a calibration summary stay in this browser. You can clear them in Settings. Real-world accessibility benefits still need user testing.</p>');
    }

    // The footer "About" button opens the pop-up; "Got it" closes it.
    $('#about-button').onclick = openAbout;
    $('#close-dialog').onclick = function () {
      $('#dialog').close();
    };


    // ---- The clock ----------------------------------------------------------------------
    // Fills in the time in the status bar, and the time/date on the home and Clock screens.
    function updateClock() {
      const now = new Date();
      const time = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false });
      $('#status-time').textContent = time;

      // These elements only exist on some screens, so check first
      if ($('#home-time')) $('#home-time').textContent = time;
      if ($('#home-date')) $('#home-date').textContent = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
      if ($('#demo-time')) $('#demo-time').textContent = time;
    }


    /* ===================================================================
       4. BUTTON CLICKS
       -------------------------------------------------------------------
       Instead of giving every button its own listener, we listen ONCE on
       the whole phone screen (#app). When any button inside is clicked,
       the click "bubbles up" to us and e.target tells us which one it was.

       Buttons describe their job with data- attributes in the HTML:
         <button data-view="home">      -> go to the home screen
         <button data-toggle="motion">  -> flip the "motion" setting
         <button data-action="call">    -> do the named action
       =================================================================== */

    $('#app').addEventListener('click', handleAppClick);

    function handleAppClick(e) {
      // Which button was pressed? (closest() also works if an icon inside it was hit)
      const button = e.target.closest('button');

      // Ignore: no button, the calibration circle (it has its own code), or a disabled button
      if (!button || button.id === 'tap-target' || button.disabled) return;

      // REPEAT-TAP GUARD: ignore a press that comes too soon after the last one.
      // (e.detail is 0 for keyboard presses; those are never blocked.)
      const now = performance.now();
      if (prefs.assist && e.detail !== 0 && now - lastAction < prefs.delay) {
        toast('Repeat tap paused. Try again in a moment.');
        return;
      }
      lastAction = now;

      // Save a snapshot so the Undo button can restore things
      recordButtonUndo(button);

      // The order of the checks below matters: the first one that
      // recognises the button handles it, and we stop there.
      if (featureAction(button)) return;                 // comfort features (section 5)
      if (handleDataButton(button)) return;              // buttons with data-view, data-toggle ...
      handleActionButton(button);                        // buttons with data-action="..."
    }


    // Handles buttons that carry a "data-..." value. Returns true when it handled the button.
    function handleDataButton(button) {

      // Scroll-rail side: Left side / Right side
      if (button.dataset.scrollSide) {
        prefs.scrollSide = button.dataset.scrollSide;
        persist();
        syncScrollAssist();
        const sideButtons = document.querySelectorAll('[data-scroll-side]');
        for (let i = 0; i < sideButtons.length; i++) {
          const isChosen = sideButtons[i].dataset.scrollSide === prefs.scrollSide;
          sideButtons[i].setAttribute('aria-pressed', String(isChosen));
        }
        return true;
      }

      // Brightness / volume Less and More buttons
      if (button.dataset.level) {
        updateLevel(button.dataset.level, Number(button.dataset.delta));
        return true;
      }

      // Wi-Fi / Mobile data switches
      if (button.dataset.connection) {
        const key = button.dataset.connection;
        controls[key] = !controls[key];                               // flip true <-> false
        saveControls();
        button.setAttribute('aria-checked', String(controls[key]));
        if (controls[key]) {
          button.querySelector('.connection-state').textContent = 'On';
        } else {
          button.querySelector('.connection-state').textContent = 'Off';
        }
        return true;
      }

      // Any button that opens another screen
      if (button.dataset.view) {
        go(button.dataset.view);
        return true;
      }

      // On/off switches in Settings
      if (button.dataset.toggle) {
        const key = button.dataset.toggle;
        prefs[key] = !prefs[key];                                     // flip true <-> false
        persist();
        appearance();
        button.setAttribute('aria-checked', String(prefs[key]));
        if (key === 'undoEnabled' && !prefs.undoEnabled) clearUndo();
        return true;
      }

      // Icon size buttons
      if (button.dataset.size) {
        prefs.size = button.dataset.size;
        persist();
        render();
        const sameButton = $(`[data-size="${prefs.size}"]`);
        if (sameButton) sameButton.focus({ preventScroll: true });    // keep the keyboard focus where it was
        return true;
      }

      // Repeat-tap pause buttons
      if (button.dataset.delay) {
        prefs.delay = Number(button.dataset.delay);
        persist();
        render();
        const sameButton = $(`[data-delay="${prefs.delay}"]`);
        if (sameButton) sameButton.focus({ preventScroll: true });
        return true;
      }

      // Phone keypad digits (at most 16)
      if (button.dataset.key) {
        if (digits.length < 16) digits += button.dataset.key;
        $('#dial-display').textContent = digits;
        return true;
      }

      // A picture in the Photos app: open it in the pop-up
      if (button.dataset.photo) {
        showDialog(`<h2>Quiet moment ${button.dataset.photo}</h2><div class="photo-art art-${button.dataset.photo}" style="height:260px"></div><p>Sample artwork for the launcher demo.</p>`);
        return true;
      }

      return false;   // not one of the above
    }


    // Handles buttons that carry data-action="something".
    function handleActionButton(button) {
      const action = button.dataset.action;

      if (action === 'quick-panel') {
        setQuickOpen(!quickOpen);                         // open if closed, close if open

      } else if (action === 'close-panel') {
        setQuickOpen(false);

      } else if (action === 'skip') {
        // "Skip for now" in the touch exercise
        clearTimeout(calTimer);
        busy = false;
        calSkipped = true;
        prefs.assist = true;
        prefs.delay = 350;
        persist();
        go('results');

      } else if (action === 'recalibrate') {
        restart();

      } else if (action === 'about') {
        openAbout();

      } else if (action === 'fullscreen') {
        toggleFullscreen();

      } else if (action === 'confirm-reset') {
        resetEverything();

      } else if (action === 'backspace') {
        // Phone keypad: remove the last digit
        digits = digits.slice(0, -1);
        if (digits === '') {
          $('#dial-display').textContent = 'Your number';
        } else {
          $('#dial-display').textContent = digits;
        }

      } else if (action === 'call') {
        if (digits) {
          toast('Call preview only — no call was placed.');
        } else {
          toast('Enter a sample number first.');
        }

      } else if (action === 'chat') {
        // Messages app: show or hide the conversation
        const chatPanel = $('#chat-panel');
        chatPanel.hidden = !chatPanel.hidden;
        button.setAttribute('aria-expanded', String(!chatPanel.hidden));

      } else if (action === 'reply') {
        chatSent = true;
        $('#sent-message').innerHTML = '<div class="chat-bubble sent">Sounds good. See you soon!</div>';
        toast('Sample reply shown. No message sent.');

      } else if (action === 'shutter') {
        toast('Shutter preview — no photo taken.');

      } else if (action === 'music') {
        // Music app: switch between the play and pause look
        const wasPlaying = button.dataset.playing === 'true';
        button.dataset.playing = String(!wasPlaying);
        if (wasPlaying) {
          button.innerHTML = icon('play') + ' Preview play state';
        } else {
          button.innerHTML = icon('pause') + ' Preview pause state';
        }
        toast('Player animation only. No audio plays.');
      }
    }


    // Full-screen on / off
    function toggleFullscreen() {
      if (document.fullscreenElement) {
        // Already full screen: leave it
        if (document.exitFullscreen) document.exitFullscreen();
      } else if (document.documentElement.requestFullscreen) {
        // Ask the browser for full screen; if it refuses, tell the user
        document.documentElement.requestFullscreen().catch(function () {
          toast('Full screen is not available in this browser.');
        });
      } else {
        toast('Use your browser menu for a full-screen view.');
      }
    }

    // "Reset and start again": forgets everything and returns to the touch exercise
    function resetEverything() {
      clearUndo();
      stopVoice();
      profiles = [null, null, null];
      people = copyList(initialPeople);
      controls = copyObject(controlDefaults);
      quickOpen = false;
      prefs = copyObject(defaults);
      note = '';
      digits = '';
      chatSent = false;

      // Delete everything this app saved in the browser
      try {
        const savedNames = ['steady-prefs', 'steady-calibration', 'steady-note', 'steady-controls', 'steady-people', 'steady-profiles'];
        for (let i = 0; i < savedNames.length; i++) {
          localStorage.removeItem(savedNames[i]);
        }
      } catch {
        // Ignore: nothing to delete if storage is blocked.
      }

      restart();
      toast('Your saved preferences have been cleared.');
    }


    /* ===================================================================
       5. COMFORT FEATURES
       (favourite contacts, comfort profiles, voice, undo)
       =================================================================== */

    // ---- Favourite contacts -------------------------------------------------------

    // Saves the contact list. Returns true if it worked, false if the browser refused.
    function persistPeople(next) {
      try {
        localStorage.setItem('steady-people', JSON.stringify(next));
        people = next;
        return true;
      } catch {
        toast('Could not save this contact. Try a smaller photo or free browser storage.');
        return false;
      }
    }

    // Shows the "call preview" pop-up for one person. No real call is ever made.
    //   confirmed = true when the user already pressed the "Preview call" button in the pop-up
    function previewCall(index, confirmed) {
      if (confirmed === undefined) confirmed = false;
      const person = people[index];
      if (!person || !person.name) return;

      // The phone number line (or nothing if there is no number)
      let numberLine = '';
      if (person.number) numberLine = safe(person.number) + '<br>';

      if (prefs.confirmCalls && !confirmed) {
        // Step 1: ask "Call Alex?"
        showDialog(`<h2>Call ${safe(person.name)}?</h2><div class="call-person">${avatar(person)}</div><p>${numberLine}This opens a call preview. No call will be placed.</p><button class="primary" data-confirm-person="${index}">Preview call to ${safe(person.name)}</button>`);
        $('#close-dialog').textContent = 'Cancel';
        return;
      }

      // Step 2: show the preview
      showDialog(`<span class="eyebrow">CALL PREVIEW</span><h2>${safe(person.name)}</h2><div class="call-person">${avatar(person)}</div><p>${numberLine}Your contact shortcut works. No call was placed.</p>`);
    }


    // ---- Undo ----------------------------------------------------------------------------

    // Takes a snapshot of the app, so the Undo button can go back to it.
    function rememberUndo(label) {
      const setupScreens = ['calibration', 'results', 'reset'];
      if (!prefs.undoEnabled || setupScreens.indexOf(view) !== -1) return;

      // How far the Quick controls panel is scrolled (0 if it is not on screen)
      const panel = $('#quick-panel');
      let panelTop = 0;
      if (panel) panelTop = panel.scrollTop || 0;

      undoState = {
        history: navigationHistory.slice(),   // .slice() makes a copy of a list
        prefs: copyObject(prefs),
        controls: copyObject(controls),
        view: view,
        quickOpen: quickOpen,
        top: document.scrollingElement.scrollTop,
        panelTop: panelTop
      };

      $('#undo-message').textContent = label;
      $('#undo-bar').hidden = false;
      document.body.classList.add('has-undo');
    }

    // Hides the Undo bar and forgets the snapshot.
    function clearUndo() {
      undoState = null;
      $('#undo-bar').hidden = true;
      document.body.classList.remove('has-undo');
    }

    // Puts everything back the way the snapshot says.
    function undoLast() {
      if (!undoState) return;
      const old = undoState;
      clearUndo();
      stopVoice();

      navigationHistory = old.history.slice();
      prefs = copyObject(old.prefs);
      controls = copyObject(old.controls);
      quickOpen = old.quickOpen;
      persist();
      saveControls();

      if (PAGE_FILES[old.view] && old.view !== thisPage) {
        // The screen to go back to is in another HTML file
        undoState = null;
        saveSession('Undone. Your previous choice is restored.');
        location.href = PAGE_FILES[old.view];
        return;
      }
      go(old.view, true, false);
      document.scrollingElement.scrollTo({ top: old.top, behavior: 'instant' });
      if ($('#quick-panel')) $('#quick-panel').scrollTop = old.panelTop;
      toast('Undone. Your previous choice is restored.');
    }

    // Decides whether a button press should be undoable, and what to call it.
    function recordButtonUndo(button) {
      const data = button.dataset;
      const notUndoable = data.view === 'reset' || data.view === 'calibration';
      if (data.view && !notUndoable) {
        rememberUndo('Changed screen');
      } else if (data.pref || data.toggle || data.size || data.delay || data.level || data.connection || data.applyProfile !== undefined) {
        rememberUndo('Changed a setting');
      }
    }

    // Redraws a settings screen but keeps the scroll position and keyboard focus.
    function restoreSettingsFocus(selector) {
      const top = document.scrollingElement.scrollTop;
      render();
      document.scrollingElement.scrollTop = top;
      const element = $(selector);
      if (element) element.focus({ preventScroll: true });
    }


    // ---- Comfort-feature buttons ------------------------------------------------------------
    // Returns true when it handled the button (so handleAppClick stops there).
    function featureAction(button) {
      const data = button.dataset;

      // A choice button: set one preference (e.g. data-pref="scrollStep" data-value="large")
      if (data.pref) {
        const key = data.pref;
        // holdMs and delay are numbers; everything else stays text
        let value = data.value;
        if (key === 'holdMs' || key === 'delay') value = Number(data.value);

        const changed = copyObject(prefs);
        changed[key] = value;
        prefs = normalizePrefs(changed);   // normalizePrefs throws away anything not allowed
        persist();
        restoreSettingsFocus(`[data-pref="${key}"][data-value="${value}"]`);
        return true;
      }

      // A favourite person tile on the home screen
      if (data.person !== undefined) {
        previewCall(Number(data.person));
        return true;
      }

      // The "Preview call" button inside the confirm pop-up
      if (data.confirmPerson !== undefined) {
        previewCall(Number(data.confirmPerson), true);
        return true;
      }

      if (data.savePerson !== undefined) {
        savePerson(Number(data.savePerson));
        return true;
      }

      if (data.clearPerson !== undefined) {
        clearPerson(Number(data.clearPerson));
        return true;
      }

      if (data.saveProfile !== undefined) {
        saveProfile(Number(data.saveProfile));
        return true;
      }

      if (data.applyProfile !== undefined) {
        applyProfile(data.applyProfile);
        return true;
      }

      // Buttons with a data-action that belong to the comfort features
      switch (data.action) {
        case 'scroll-test':
          scrollWithButton(1);                       // scroll down one step
          return true;
        case 'touch-test':
          $('#touch-test-result').textContent = 'Touch accepted. You’re ready.';
          return true;
        case 'normal-taps':
          rememberUndo('Changed touch mode');
          prefs.touchMode = 'tap';
          persist();
          restoreSettingsFocus('[data-action="normal-taps"]');
          toast('Normal taps restored.');
          return true;
        case 'start-voice':
          startVoice();
          return true;
        case 'stop-voice':
          stopVoice();
          return true;
        case 'run-command':
          runCommand($('#voice-command').value);
          return true;
        case 'undo':
          undoLast();
          return true;
        case 'dismiss-undo':
          clearUndo();
          return true;
      }
      return false;   // not a comfort-feature button
    }

    // "Save person": store the name and number typed for person number i
    function savePerson(i) {
      const next = copyList(people);           // copy the list
      next[i].name = $('#person-name-' + i).value.trim();
      next[i].number = $('#person-number-' + i).value.trim();

      if (!next[i].name) {
        toast('Add a name before saving.');
        $('#person-name-' + i).focus();
        return;
      }
      if (persistPeople(next)) toast('Person saved.');
    }

    // "Clear person": empty one contact slot
    function clearPerson(i) {
      const next = copyList(people);
      next[i] = { name: '', number: '', photo: '' };
      if (persistPeople(next)) restoreSettingsFocus(`[data-save-person="${i}"]`);
    }

    // "Save current settings" in a comfort profile slot
    function saveProfile(i) {
      const name = $('#profile-name-' + i).value.trim() || 'Profile ' + (i + 1);
      const next = profiles.slice();                      // copy the list
      next[i] = { name: name, prefs: copyObject(prefs) };
      try {
        localStorage.setItem('steady-profiles', JSON.stringify(next));
        profiles = next;
        restoreSettingsFocus(`[data-save-profile="${i}"]`);
        toast('Comfort profile saved.');
      } catch {
        toast('Could not save the profile. Browser storage is full or unavailable.');
      }
    }

    // "Use profile": switch to the settings saved in that slot
    function applyProfile(slot) {
      const profile = profiles[Number(slot)];
      if (!profile) return;
      stopVoice();
      prefs = normalizePrefs(profile.prefs);
      persist();
      restoreSettingsFocus(`[data-apply-profile="${slot}"]`);
      if (!prefs.undoEnabled) clearUndo();
      toast(profile.name + ' applied.');
    }


    // ---- Extra connections made after each render (photo upload, voice box) --------------------
    function wireFeatures() {

      // Choosing a photo for a favourite contact
      const photoInputs = document.querySelectorAll('[data-photo-input]');
      for (let n = 0; n < photoInputs.length; n++) {
        const input = photoInputs[n];
        // "async" lets us use "await" below: wait for the picture to open before going on
        input.addEventListener('change', async function () {
          const file = input.files[0];
          const i = Number(input.dataset.photoInput);
          if (!file) return;

          const status = $('#photo-status-' + i);
          const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
          if (allowedTypes.indexOf(file.type) === -1 || file.size > 8 * 1024 * 1024) {   // wrong type, or bigger than 8 MB
            status.textContent = 'Choose a PNG, JPG or WebP image smaller than 8 MB.';
            return;
          }

          try {
            // Open the image, then crop the middle square and shrink it to 192 x 192 pixels
            const picture = await createImageBitmap(file);
            const canvas = document.createElement('canvas');
            canvas.width = 192;
            canvas.height = 192;
            const context = canvas.getContext('2d');
            const edge = Math.min(picture.width, picture.height);
            context.drawImage(picture, (picture.width - edge) / 2, (picture.height - edge) / 2, edge, edge, 0, 0, 192, 192);
            picture.close();

            const next = copyList(people);
            next[i].photo = canvas.toDataURL('image/jpeg', 0.82);   // the picture as text, so it can be saved

            if (persistPeople(next)) {
              status.textContent = 'Photo saved locally. Save person to keep name changes.';
              input.closest('.person-editor').querySelector('.person-picture').innerHTML = avatar(next[i]);
            }
          } catch {
            status.textContent = 'This image could not be opened. Try another photo.';
          }
        });
      }

      // Pressing Enter in the "type a command" box runs the command
      const commandBox = $('#voice-command');
      if (commandBox) {
        commandBox.addEventListener('keydown', function (event) {
          if (event.key === 'Enter') {
            event.preventDefault();
            runCommand(event.target.value);
          }
        });
      }
    }


    // ---- Voice shortcuts ------------------------------------------------------------------------------

    // Shows a status message on the Voice screen and on the floating "Listening" bar.
    function updateVoiceStatus(message) {
      voiceMessage = message;
      if ($('#voice-status')) $('#voice-status').textContent = message;
      const indicator = $('#voice-indicator');
      if (indicator) {
        indicator.hidden = !recognition;               // show the bar only while listening
        indicator.querySelector('span').textContent = message;
      }
    }

    function stopVoice(message) {
      if (message === undefined) message = 'Microphone stopped.';
      const current = recognition;
      recognition = null;
      clearTimeout(voiceTimer);
      if (current) {
        current.onresult = null;
        current.abort();
      }
      updateVoiceStatus(message);
    }

    function startVoice() {
      if (!SpeechEngine) {
        updateVoiceStatus('Speech recognition is unavailable. Use the typed command box.');
        return;
      }
      if (recognition) return;                        // already listening

      const session = new SpeechEngine();
      recognition = session;
      session.lang = 'en-US';
      session.continuous = false;                     // listen for one command only
      session.interimResults = false;
      session.maxAlternatives = 1;

      session.onstart = function () {
        if (recognition === session) updateVoiceStatus('Listening… say one command.');
      };

      // We heard something: stop listening, then run it as a command
      session.onresult = function (e) {
        if (recognition !== session) return;
        const text = e.results[0][0].transcript;
        stopVoice('Heard: ' + text);
        runCommand(text);
      };

      // Something went wrong: pick a friendly message for each kind of error
      session.onerror = function (e) {
        if (recognition !== session) return;
        const friendlyMessages = {
          'not-allowed': 'Microphone permission was not granted. You can type a command instead.',
          'audio-capture': 'No microphone is available. Try typing a command.',
          'no-speech': 'No speech heard. Tap Start listening to try again.',
          'network': 'Speech service unavailable. Typed commands still work.'
        };
        stopVoice(friendlyMessages[e.error] || 'Voice input stopped. Try again or type a command.');
      };

      session.onend = function () {
        if (recognition === session) {
          recognition = null;
          clearTimeout(voiceTimer);
          updateVoiceStatus('Listening ended. Tap Start listening to try again.');
        }
      };

      try {
        session.start();
        updateVoiceStatus('Starting microphone…');
        // Give up after 15 seconds
        voiceTimer = setTimeout(function () {
          stopVoice('Listening timed out. Tap Start listening to try again.');
        }, 15000);
      } catch {
        stopVoice('Could not start speech input here. Try a typed command.');
      }
    }

    // Understands a spoken or typed command. Returns true if it knew the command.
    function runCommand(raw) {
      // Tidy the text: lower case, no spaces at the ends, no final . ! ? and single spaces
      const command = raw.toLowerCase().trim().replace(/[.!?]+$/, '').replace(/\s+/g, ' ');

      // "open phone", "open camera" ...
      let app = null;
      for (let i = 0; i < apps.length; i++) {
        if (command === 'open ' + apps[i].name.toLowerCase()) app = apps[i];
      }
      if (app) {
        rememberUndo('Opened ' + app.name);
        go(app.id);
        return true;
      }

      if (command === 'go home' || command === 'open home') {
        rememberUndo('Opened home');
        go('home');
        return true;
      }

      if (command === 'open settings') {
        rememberUndo('Opened Settings');
        go('settings');
        return true;
      }

      if (command === 'go back') {
        rememberUndo('Went back');
        let previous = navigationHistory.pop();   // the last screen visited (taken off the list)
        if (!previous) previous = 'home';         // nothing visited yet: go home
        go(previous, true, false);
        return true;
      }

      if (command === 'scroll up' || command === 'scroll down') {
        if (command === 'scroll up') {
          scrollWithButton(-1);
          toast('Scrolled up.');
        } else {
          scrollWithButton(1);
          toast('Scrolled down.');
        }
        return true;
      }

      if (command === 'open quick controls') {
        rememberUndo('Opened quick controls');
        go('home');
        setQuickOpen(true);
        return true;
      }

      if (command === 'close quick controls') {
        if ($('#quick-panel')) setQuickOpen(false);
        return true;
      }

      // Nothing matched
      updateVoiceStatus('Command not recognised. Try “Open Phone” or “Go home”.');
      toast('Try “Open Phone”, “Go home”, or “Scroll down”.');
      return false;
    }


    /* ===================================================================
       6. TOUCH MODES AND SCROLL BUTTONS
       =================================================================== */

    // ---- "Release" and "Hold" touch modes ---------------------------------------------
    // In Tap mode a button works the moment you tap it (normal behaviour).
    //   Release mode: the button only works when you LIFT your finger while still on it.
    //                 Sliding off the button cancels the press.
    //   Hold mode:    you must keep pressing until a ring fills up, then lift.
    // The listeners below use "capture" (the final "true") so they run BEFORE the
    // normal click code and can cancel a click that should not count.

    // Forgets the press in progress and removes its highlight.
    function clearTouch() {
      if (touchAttempt) {
        cancelAnimationFrame(touchAttempt.frame);     // stop the ring animation
        touchAttempt.button.classList.remove('touch-preview', 'hold-preview', 'hold-ready');
        touchAttempt.button.style.removeProperty('--hold-progress');
      }
      touchAttempt = null;
    }

    // Is the pointer (finger/mouse) still inside the button's rectangle?
    function withinButton(button, event) {
      const box = button.getBoundingClientRect();
      return event.clientX >= box.left && event.clientX <= box.right &&
             event.clientY >= box.top && event.clientY <= box.bottom;
    }

    // 1) Finger goes DOWN
    document.addEventListener('pointerdown', function (event) {
      if (!event.isPrimary || event.button !== 0) return;
      clearTouch();
      touchGate = null;

      const button = event.target.closest('button');
      // Nothing to do for: no button, disabled buttons, the calibration circle,
      // "easy" buttons (always normal taps), or when the mode is plain Tap.
      if (!button || button.disabled || button.id === 'tap-target' || button.dataset.easy || prefs.touchMode === 'tap') return;

      touchAttempt = {
        button: button,
        id: event.pointerId,
        start: performance.now(),
        cancelled: false,
        mode: prefs.touchMode,
        frame: null
      };
      button.classList.add('touch-preview');

      if (prefs.touchMode === 'hold') {
        button.classList.add('hold-preview');

        // tick() runs again and again (about 60 times a second) to grow the ring
        function tick() {
          if (!touchAttempt || touchAttempt.button !== button) return;
          const progress = Math.min(1, (performance.now() - touchAttempt.start) / prefs.holdMs);   // 0 to 1
          button.style.setProperty('--hold-progress', progress * 360 + 'deg');
          button.classList.toggle('hold-ready', progress === 1);
          if (progress < 1) touchAttempt.frame = requestAnimationFrame(tick);
        }
        tick();
      }
    }, true);

    // 2) Finger MOVES: sliding off the button cancels the press
    document.addEventListener('pointermove', function (event) {
      if (touchAttempt && event.pointerId === touchAttempt.id && !withinButton(touchAttempt.button, event)) {
        touchGate = { button: touchAttempt.button, allow: false, until: performance.now() + 1000 };
        clearTouch();
      }
    }, true);

    // 3) Finger goes UP: decide whether the press counts
    document.addEventListener('pointerup', function (event) {
      if (!touchAttempt || event.pointerId !== touchAttempt.id) return;
      const state = touchAttempt;

      // It counts if the finger is still on the button, and (in Hold mode) it was held long enough
      const heldLongEnough = state.mode !== 'hold' || performance.now() - state.start >= prefs.holdMs;
      const allow = withinButton(state.button, event) && heldLongEnough;

      touchGate = { button: state.button, allow: allow, until: performance.now() + 1000 };
      clearTouch();
      if (!allow && state.mode === 'hold') toast('Hold until the ring fills, then release.');
    }, true);

    // The touch was interrupted (for example by a phone call): cancel it
    document.addEventListener('pointercancel', function () {
      if (touchAttempt) touchGate = { button: touchAttempt.button, allow: false, until: performance.now() + 1000 };
      clearTouch();
    }, true);

    // 4) The browser's normal "click" arrives: block it if the press did not count
    document.addEventListener('click', function (event) {
      const button = event.target.closest('button');
      const blocked = event.detail !== 0 && button && touchGate && touchGate.button === button &&
                      performance.now() < touchGate.until && !touchGate.allow;
      if (blocked) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      touchGate = null;
    }, true);

    // Switching tabs or windows cancels a press in progress (and stops the microphone)
    window.addEventListener('blur', clearTouch);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        clearTouch();
        if (recognition) stopVoice();
      }
    });


    // ---- The floating Undo bar, microphone bar and scroll buttons ---------------------------------
    // These three are written in index.html (look for "UNDO BAR", "LISTENING…" BAR and
    // "ON-SCREEN SCROLL BUTTONS"). Here we only FIND them and connect their clicks.
    function connectFeatureBars() {

      // Undo bar: the Undo and Dismiss buttons
      $('#undo-bar').addEventListener('click', function (e) {
        const button = e.target.closest('button');
        if (button) featureAction(button);
      });

      // "Listening…" bar: any click on it stops the microphone
      $('#voice-indicator').addEventListener('click', function () {
        stopVoice();
      });

      // Buttons inside the pop-up window (for example "Preview call to Alex")
      $('#dialog-content').addEventListener('click', function (e) {
        const button = e.target.closest('button');
        if (button) featureAction(button);
      });
    }

    connectFeatureBars();


    // ---- On-screen scroll buttons (the "rail" with Up and Down) ----------------------------------
    // The rail itself is in index.html. We find it here.
    const scrollRail = $('#scroll-assist');

    // Shows or hides the rail and places it on the left or right, and at the chosen height.
    function syncScrollAssist() {
      const rail = $('#scroll-assist');
      if (!rail) return;

      document.body.classList.toggle('scroll-assist-enabled', prefs.scrollAssist);
      rail.hidden = !prefs.scrollAssist;
      document.body.dataset.scrollSide = prefs.scrollSide;
      if (!prefs.scrollAssist) return;   // hidden: nothing more to place

      // Sideways position: just inside the left or right edge of the phone
      const phone = $('.phone').getBoundingClientRect();
      const width = rail.getBoundingClientRect().width;
      const inset = 8;
      let left;
      if (prefs.scrollSide === 'left') {
        left = phone.left + inset;
      } else {
        left = phone.right - width - inset;
      }
      // keep it inside the browser window
      rail.style.left = Math.max(inset, Math.min(innerWidth - width - inset, left)) + 'px';
      rail.dataset.side = prefs.scrollSide;

      // Height: top, middle or bottom part of the window
      const height = rail.getBoundingClientRect().height;
      let desired = innerHeight * 0.5;                                   // middle
      if (prefs.scrollPosition === 'top') desired = innerHeight * 0.25;
      if (prefs.scrollPosition === 'bottom') desired = innerHeight * 0.73;
      const centre = Math.max(height / 2 + 12, Math.min(innerHeight - height / 2 - 132, desired));
      rail.style.top = centre + 'px';
    }

    // Scrolls one step. direction is -1 (up) or 1 (down).
    // It scrolls the Quick controls panel if that is open and can still move; otherwise the page.
    function scrollWithButton(direction) {
      const page = document.scrollingElement;
      const panel = $('#quick-panel');
      let target = page;

      if (panel && !panel.hidden) {
        const box = panel.getBoundingClientRect();
        // Can the panel still scroll in this direction?
        let hasRoom;
        if (direction < 0) {
          hasRoom = panel.scrollTop > 1;
        } else {
          hasRoom = panel.scrollTop + panel.clientHeight < panel.scrollHeight - 1;
        }
        // ...and is it on screen (not off to the top or bottom)?
        if (hasRoom && box.top < innerHeight * 0.65 && box.bottom > innerHeight * 0.35) target = panel;
      }

      // Step size = a quarter, half or three quarters of what is visible (at least 80px)
      let visibleHeight = innerHeight;
      if (target !== page) visibleHeight = Math.min(target.clientHeight, innerHeight);

      let fraction = 0.5;                                   // medium
      if (prefs.scrollStep === 'small') fraction = 0.25;
      if (prefs.scrollStep === 'large') fraction = 0.75;
      const distance = Math.max(80, Math.round(visibleHeight * fraction));

      // One deliberate step per tap; never auto-repeat while held.
      target.scrollBy({ top: direction * distance, behavior: 'instant' });
    }

    // Clicking Up or Down on the rail (the repeat-tap guard applies here too)
    scrollRail.addEventListener('click', function (e) {
      const button = e.target.closest('button');
      if (!button) return;
      const now = performance.now();
      if (prefs.assist && e.detail !== 0 && now - lastAction < prefs.delay) return;
      lastAction = now;
      scrollWithButton(Number(button.dataset.scrollDirection));
    });

    // Re-place the rail when the window changes size
    window.addEventListener('resize', syncScrollAssist, { passive: true });


    /* ===================================================================
       7. START-UP
       =================================================================== */

    // ---- Carrying things over from one HTML page to the next ----------
    // sessionStorage = a small memory that lasts while this browser tab is open.
    // We use it so "Go back", the Undo bar and the calibration result still
    // work after the browser opens a new HTML file.
    function saveSession(message) {
      try {
        sessionStorage.setItem('steady-session', JSON.stringify({
          history: navigationHistory,
          undo: undoState,
          undoLabel: $('#undo-message').textContent,
          quickOpen: quickOpen,
          samples: samples,
          calSkipped: calSkipped,
          toast: message || ''
        }));
      } catch {
        // Storage blocked: the next page simply starts fresh.
      }
    }

    function loadSession() {
      let saved = null;
      try {
        saved = JSON.parse(sessionStorage.getItem('steady-session') || 'null');
        sessionStorage.removeItem('steady-session');
      } catch {
        return;
      }
      if (!saved) return;
      if (Array.isArray(saved.history)) navigationHistory = saved.history;
      if (Array.isArray(saved.samples)) samples = saved.samples;
      quickOpen = Boolean(saved.quickOpen);
      calSkipped = Boolean(saved.calSkipped);
      if (saved.undo && prefs.undoEnabled) {
        undoState = saved.undo;
        $('#undo-message').textContent = saved.undoLabel || 'Changed screen';
        $('#undo-bar').hidden = false;
        document.body.classList.add('has-undo');
      }
      if (saved.toast) {
        setTimeout(function () {
          toast(saved.toast);
        }, 300);
      }
    }

    // First visit to the front page with no saved settings:
    // open the touch exercise first (only once per tab, so "Skip" never loops).
    if (thisPage === 'home' && !hasSetup) {
      let shown = false;
      try {
        shown = sessionStorage.getItem('steady-first-run') === 'done';
        sessionStorage.setItem('steady-first-run', 'done');
      } catch {
        // Storage blocked: just show the home page.
        shown = true;
      }
      if (!shown) {
        location.replace('calibration.html');
        return;
      }
    }

    loadSession();                     // bring back history / Undo / taps from the last page
    setInterval(updateClock, 15000);   // refresh the clock every 15 seconds
    render();                          // draw the first screen!


  } catch (error) {
    // If anything above fails, show the reason in the browser console (press F12 to see it)
    console.error('Steady could not start:', error);
  }
}

// The file is loaded with "defer" (see index.html), so the page is ready now. Go!
startSteady();

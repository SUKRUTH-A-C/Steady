# Steady — At your pace

Every main screen has its own HTML file. Open **index.html** to start.

```
Steady/
├── index.html            ← FRONT PAGE (home screen)
├── calibration.html      ← 6-tap touch exercise
├── results.html          ← layout chosen after the exercise
├── apps.html             ← all apps (sample apps open inside this page)
├── settings.html         ← main settings
├── touch-settings.html   ← tap / release / hold
├── scroll-settings.html  ← scroll buttons
├── people-settings.html  ← favourite people
├── profiles.html         ← 3 comfort profiles
├── voice.html            ← voice shortcuts
├── reset.html            ← reset saved preferences
├── css/
│   ├── style.css         ← styles shared by every page
│   └── fonts.css         ← fonts used by old-snapshots/
├── js/
│   └── script.js         ← behaviour shared by every page
├── images/               ← favicon.svg, screenshots/
├── old-snapshots/        ← earlier plain HTML+CSS pictures of each screen (kept for reference)
└── presentation/         ← HTML deck, PowerPoint, Blender clips
```

How the pages work together:
- Each HTML file has `<body data-page="...">`; js/script.js reads it and draws that screen.
- Buttons that open another screen load that screen's HTML file (see PAGE_FILES in js/script.js).
- Settings are saved in the browser (localStorage), so every page sees the same settings.
- "Go back", the Undo bar and calibration taps carry over between pages (sessionStorage).

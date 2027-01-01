(() => {
  const THEME_KEY = 'outsplit-theme';
  const root = document.documentElement;
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function track(eventName, params) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
  }

  function getTheme() {
    return root.dataset.theme === 'light' ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', next === 'light' ? '#EEF2F6' : '#080A0D');
    }
    for (const btn of document.querySelectorAll('[data-theme-toggle]')) {
      const isLight = next === 'light';
      const aria = isLight ? 'Switch to dark theme' : 'Switch to light theme';
      btn.setAttribute('aria-pressed', String(isLight));
      const label = btn.querySelector('[data-theme-label]');
      if (label && btn.classList.contains('inline-action')) {
        label.textContent = isLight ? 'Switch back to dark mode' : 'Preview light mode';
        btn.removeAttribute('aria-label');
      } else {
        btn.setAttribute('aria-label', aria);
      }
      if (btn.classList.contains('theme-toggle') || btn.classList.contains('cockpit-ctrl--theme')) {
        btn.setAttribute('title', aria);
      }
    }
  }

  applyTheme(getTheme());

  for (const btn of document.querySelectorAll('[data-theme-toggle]')) {
    btn.addEventListener('click', () => {
      applyTheme(getTheme() === 'light' ? 'dark' : 'light');
    });
  }

  const cockpit = document.getElementById('cockpit');
  const cockpitWrap = cockpit ? cockpit.closest('.cockpit-wrap') : null;
  if (!cockpit || !cockpitWrap) {
    return;
  }

  const ROUTE_PROFILES = {
    ride: [
      { kind: 'flat', pct: 22 },
      { kind: 'descent', pct: 18 },
      { kind: 'flat', pct: 8 },
      { kind: 'climb', pct: 10 },
      { kind: 'steep', pct: 16 },
      { kind: 'flat', pct: 26 }
    ],
    spin: [{ kind: 'flat', pct: 100 }],
    run: [
      { kind: 'flat', pct: 20 },
      { kind: 'climb', pct: 16 },
      { kind: 'descent', pct: 14 },
      { kind: 'steep', pct: 14 },
      { kind: 'flat', pct: 36 }
    ],
    tread: [{ kind: 'flat', pct: 100 }],
    row: [{ kind: 'flat', pct: 100 }],
    hike: [
      { kind: 'descent', pct: 16 },
      { kind: 'steep', pct: 24 },
      { kind: 'climb', pct: 22 },
      { kind: 'steep', pct: 14 },
      { kind: 'flat', pct: 24 }
    ]
  };

  const RIDE_LOOP_MS = 2650;

  const SCENARIOS = {
    ride: {
      label: 'Ride',
      eyebrow: 'SPEED',
      target: 'Harbor Loop PR · Mile 14.2',
      horizonType: 'terrain',
      terrainCurve: 'M 0 72 L 76 72 C 110 72, 130 48, 162 48 C 192 48, 210 72, 240 72',
      curveY: (x) => {
        if (x <= 76) return 72;
        if (x >= 230) return 72;
        const t = (x - 76) / 154;
        return 72 - Math.sin(t * Math.PI) * 24;
      },
      axisStart: 'Start',
      axisEnd: '+0.8 mi',
      progressPct: 83,
      frames: [
        {
          state: 'behind',
          heroValue: '21.4',
          heroUnit: 'mph',
          remValue: '3.0',
          remUnit: 'mi',
          pill: '▲ PUSH',
          targetValue: '22.4',
          chaseReadout: '-126ft',
          chaseScale: '±328ft',
          chaseYouPct: 67,
          effortPct: 24,
          delta: '4.0s behind',
          finish: '44:44',
          dist: '14.2',
          distUnit: 'mi',
          elapsed: '36:52',
          third: { icon: 'heart', value: '160', unit: 'bpm', tone: 'hr' },
          youX: 50,
          ghostX: 64,
          context: 'Smart stops: Traffic · 11 mph headwind on ghost'
        },
        {
          state: 'behind',
          heroValue: '22.2',
          heroUnit: 'mph',
          remValue: '2.9',
          remUnit: 'mi',
          pill: '▲ CLOSING',
          targetValue: '22.4',
          chaseReadout: '-39ft',
          chaseScale: '±328ft',
          chaseYouPct: 56,
          effortPct: 46,
          delta: '1.2s behind',
          finish: '44:41',
          dist: '14.3',
          distUnit: 'mi',
          elapsed: '37:08',
          third: { icon: 'heart', value: '163', unit: 'bpm', tone: 'hr' },
          youX: 57,
          ghostX: 63,
          context: 'Smart stops: Traffic · Closing the gap over the crest'
        },
        {
          state: 'ahead',
          heroValue: '23.1',
          heroUnit: 'mph',
          remValue: '2.8',
          remUnit: 'mi',
          pill: '✓ LEADING',
          targetValue: '22.4',
          chaseReadout: '+68ft',
          chaseScale: '±328ft',
          chaseYouPct: 40,
          effortPct: 72,
          delta: '2.0s ahead',
          finish: '44:38',
          dist: '14.4',
          distUnit: 'mi',
          elapsed: '37:24',
          third: { icon: 'heart', value: '165', unit: 'bpm', tone: 'hr' },
          youX: 68,
          ghostX: 58,
          context: 'Smart stops: Traffic · 11 mph headwind on ghost'
        }
      ]
    },
    spin: {
      label: 'Spin',
      eyebrow: 'POWER',
      target: '45m Climb Block · 28:10',
      horizonType: 'wave',
      progressPct: 63,
      data: {
        state: 'ahead',
        heroValue: '272',
        heroUnit: 'W',
        remValue: '6.15',
        remUnit: 'mi',
        pill: '✓ LEADING',
        targetValue: '268 W',
        chaseReadout: '+79ft',
        chaseScale: '±328ft',
        chaseYouPct: 39,
        effortPct: 58,
        delta: '2.6s ahead',
        finish: '44:57',
        stats: [
          { icon: 'gauge', value: '20.8', unit: 'mph', tone: 'neutral' },
          { icon: 'pulse', value: '90', unit: 'rpm', tone: 'neutral' },
          { icon: 'heart', value: '156', unit: 'bpm', tone: 'ahead' }
        ],
        waveCurve: 'M 0 56 C 54 50, 120 42, 180 39 C 206 38, 222 38, 234 38',
        waveEndY: 38,
        targetY: 58,
        context: 'Smart trainer · Live watts & cadence'
      }
    },
    run: {
      label: 'Run',
      eyebrow: 'PACE',
      target: 'Riverfront 10K · Mile 4.6',
      horizonType: 'terrain',
      terrainCurve: 'M 0 76 C 46 76, 82 54, 132 58 C 174 62, 200 44, 240 46',
      curveY: (x) => {
        if (x < 100) return 76 - (x / 100) * 18;
        if (x < 160) return 58;
        return 58 - ((x - 160) / 80) * 12;
      },
      axisStart: 'Start',
      axisEnd: '+0.6 mi',
      progressPct: 74,
      data: {
        state: 'ahead',
        heroValue: '6:48',
        heroUnit: '/mi',
        remValue: '1.6',
        remUnit: 'mi',
        pill: '✓ LEADING',
        targetValue: '6:55',
        chaseReadout: '+110ft',
        chaseScale: '±328ft',
        chaseYouPct: 35,
        effortPct: 62,
        delta: '8.5s ahead',
        finish: '42:12',
        dist: '4.6',
        distUnit: 'mi',
        elapsed: '31:16',
        third: { icon: 'heart', value: '166', unit: 'bpm', tone: 'hr' },
        youX: 66,
        ghostX: 50,
        context: 'Grade & 9 mph headwind adjusted on ghost'
      }
    },
    tread: {
      label: 'Tread',
      eyebrow: 'PACE (/MI)',
      target: 'Tempo Progression · 18:40',
      horizonType: 'wave',
      progressPct: 62,
      data: {
        state: 'ahead',
        heroValue: '6:53',
        heroUnit: '',
        remValue: '1.6',
        remUnit: 'mi',
        pill: '✓ LEADING',
        targetValue: '6:58',
        chaseReadout: '+43ft',
        chaseScale: '±328ft',
        chaseYouPct: 44,
        effortPct: 57,
        delta: '3.4s ahead',
        finish: '29:56',
        stats: [
          { icon: 'incline', value: '2.0', unit: '%', tone: 'hr' },
          { icon: 'heart', value: '159', unit: 'bpm', tone: 'ahead' },
          { icon: 'gauge', value: '6:58', unit: '/mi', tone: 'neutral' }
        ],
        waveCurve: 'M 0 52 C 62 44, 128 36, 186 30 C 208 28, 222 27, 234 26',
        waveEndY: 26,
        targetY: 58,
        context: '2.0% incline adjusted on ghost · Zero sensors required'
      }
    },
    row: {
      label: 'Row',
      eyebrow: 'PACE /500M',
      target: '5000m Benchmark · 3,150m',
      horizonType: 'wave',
      progressPct: 63,
      data: {
        state: 'ahead',
        heroValue: '1:52.1',
        heroUnit: '',
        remValue: '1,850',
        remUnit: 'm',
        pill: '✓ ON PACE',
        targetValue: '1:52.4',
        chaseReadout: '+8m',
        chaseScale: '±100m',
        chaseYouPct: 46,
        effortPct: 54,
        delta: '1.8s ahead',
        finish: '18:41',
        stats: [
          { icon: 'bolt', value: '248', unit: 'W', tone: 'power' },
          { icon: 'pulse', value: '28', unit: 'spm', tone: 'neutral' },
          { icon: 'heart', value: '162', unit: 'bpm', tone: 'ahead' }
        ],
        waveCurve: 'M 0 52 C 62 46, 128 42, 188 40 C 210 39, 224 39, 234 39',
        waveEndY: 39,
        targetY: 56,
        context: 'Concept2 PM5 · Live /500m splits & watts'
      }
    },
    hike: {
      label: 'Hike',
      eyebrow: 'PACE',
      target: 'Ridge Loop · Mile 2.8',
      horizonType: 'terrain',
      terrainCurve: 'M 0 82 C 50 80, 96 64, 146 46 C 186 32, 214 36, 240 42',
      curveY: (x) => {
        if (x < 96) return 82 - (x / 96) * 18;
        if (x < 186) return 64 - ((x - 96) / 90) * 30;
        return 34 + ((x - 186) / 54) * 8;
      },
      axisStart: 'Start',
      axisEnd: '+0.5 mi',
      progressPct: 64,
      data: {
        state: 'ahead',
        heroValue: '11:08',
        heroUnit: '/mi',
        remValue: '1.6',
        remUnit: 'mi',
        pill: '✓ LEADING',
        targetValue: '11:32',
        chaseReadout: '+100ft',
        chaseScale: '±328ft',
        chaseYouPct: 37,
        effortPct: 63,
        delta: '12.6s ahead',
        finish: '58:52',
        dist: '2.8',
        distUnit: 'mi',
        elapsed: '38:12',
        third: { icon: 'heart', value: '141', unit: 'bpm', tone: 'hr' },
        youX: 66,
        ghostX: 48,
        context: 'Steep grade adjusted on ghost · Smart stops: All'
      }
    }
  };

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeMode = 'ride';
  let rideFrameIndex = reducedMotionQuery.matches ? 2 : 0;
  let pauseReason = reducedMotionQuery.matches ? 'reduced-motion' : 'none';
  const isLoopPaused = () => pauseReason !== 'none';
  let loopTimer = null;
  const lastGroupMode = { cycling: 'ride', running: 'run' };

  const tabs = Array.from(cockpitWrap.querySelectorAll('[data-mode]'));
  const sportGroups = Array.from(cockpitWrap.querySelectorAll('[data-sport-group]'));
  const panelEl = document.getElementById('cockpit-panel');
  const targetEl = document.getElementById('cockpit-target');
  const loopStatusBtn = document.getElementById('cockpit-loop-status');
  const loopLabelEl = document.getElementById('cockpit-loop-label');
  const chaseReadoutEl = document.getElementById('chase-readout');
  const chaseScaleEl = document.getElementById('chase-scale');
  const chaseBridgeEl = document.getElementById('chase-bridge');
  const chaseYouDotEl = document.getElementById('chase-you-dot');
  const eyebrowEl = document.getElementById('cockpit-eyebrow');
  const heroValEl = document.getElementById('cockpit-hero-val');
  const heroUnitEl = document.getElementById('cockpit-hero-unit');
  const remValEl = document.getElementById('cockpit-rem-val');
  const remUnitEl = document.getElementById('cockpit-rem-unit');
  const pillEl = document.getElementById('cockpit-pill');
  const targetValEl = document.getElementById('cockpit-target-val');
  const effortDotEl = document.getElementById('effort-dot');
  const horizonSvgEl = document.getElementById('horizon-svg');
  const horizonAxisEl = document.getElementById('horizon-axis');
  const horizonStartEl = document.getElementById('horizon-start');
  const horizonEndEl = document.getElementById('horizon-end');
  const routeSegmentsEl = document.getElementById('route-segments');
  const routeTrailEl = document.getElementById('route-trail');
  const routeDotEl = document.getElementById('route-dot');
  const routePctEl = document.getElementById('route-pct');
  const deltaEl = document.getElementById('cockpit-delta');
  const finishEl = document.getElementById('cockpit-finish');
  const statsRowCells = Array.from(cockpitWrap.querySelectorAll('#stats-row-bot .stats-sub-cell'));
  const contextEl = document.getElementById('cockpit-context');
  const liveEl = document.getElementById('cockpit-live');
  const pauseBtn = document.getElementById('btn-cockpit-pause');

  const STAT_ICONS = {
    route: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="4" cy="4" r="1.8"></circle><circle cx="12" cy="12" r="1.8"></circle><path d="M5.8 4h3.7a2 2 0 0 1 0 4H6.5a2 2 0 0 0 0 4h3.7"></path></svg>',
    clock: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"></circle><path d="M8 4.6V8l2.2 1.4"></path></svg>',
    heart: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 13.7s-5.3-3.4-5.3-7A3.2 3.2 0 0 1 8 4.5a3.2 3.2 0 0 1 5.3 2.2c0 3.6-5.3 7-5.3 7z"></path></svg>',
    bolt: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M9.1 1.6L3.4 9h4.1l-.7 5.4L12.6 7H8.5l.6-5.4z"></path></svg>',
    pulse: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 8.5h3l1.6-4.2 2.4 7.4 1.8-4.2h4.2"></path></svg>',
    gauge: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.6 11.4a6 6 0 1 1 10.8 0"></path><path d="M8 9.2l2.6-2.8"></path></svg>',
    incline: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 11.5l4-4 2.5 2 4.5-5"></path><path d="M10.2 4.5h3.3v3.3"></path></svg>'
  };

  function getActiveFrame() {
    const mode = SCENARIOS[activeMode];
    if (mode.frames) {
      return mode.frames[rideFrameIndex % mode.frames.length];
    }
    return mode.data;
  }

  function renderRouteSegments(modeKey) {
    if (!routeSegmentsEl) return;
    const segments = ROUTE_PROFILES[modeKey] || ROUTE_PROFILES.ride;
    routeSegmentsEl.innerHTML = '';
    for (const seg of segments) {
      const div = document.createElement('div');
      div.className = `route-seg route-seg--${seg.kind}`;
      div.style.flex = `${seg.pct} 0 0%`;
      routeSegmentsEl.appendChild(div);
    }
  }

  function renderHorizon(mode, data) {
    if (!horizonSvgEl) return;
    const W = 240;
    const H = 115;

    if (mode.horizonType === 'terrain') {
      const youX = data.youX;
      const youY = Math.round(mode.curveY(youX));
      const ghostX = data.ghostX;
      const ghostY = Math.round(mode.curveY(ghostX));
      const fillPath = `${mode.terrainCurve} L ${W} ${H} L 0 ${H} Z`;
      const ghostLabelX = Math.abs(ghostX - youX) < 16 ? youX : ghostX;
      const ghostLabelY = Math.min(H - 6, ghostY + 15);

      horizonSvgEl.innerHTML = `
        <path d="${fillPath}" fill="var(--terrain-fill)"></path>
        <path d="${mode.terrainCurve}" fill="none" stroke="var(--terrain-stroke)" stroke-width="2" stroke-linecap="round"></path>
        <line x1="${youX}" y1="6" x2="${youX}" y2="${H}" stroke="var(--horizon-grid)" stroke-width="1" stroke-dasharray="2.5 3.5"></line>
        <circle cx="${ghostX}" cy="${ghostY}" r="3.2" fill="var(--ghost)" stroke="var(--bezel-bg)" stroke-width="1.5"></circle>
        <text x="${ghostLabelX}" y="${ghostLabelY}" text-anchor="middle" fill="var(--ghost)" font-family="var(--font-sans)" font-size="8.5" font-weight="800" letter-spacing="0.04em">GHOST</text>
        <circle cx="${youX}" cy="${youY}" r="4.6" fill="var(--athlete)" stroke="#FFFFFF" stroke-width="2"></circle>
        <text x="${youX}" y="${Math.max(14, youY - 10)}" text-anchor="middle" fill="var(--athlete)" font-family="var(--font-sans)" font-size="8.5" font-weight="800" letter-spacing="0.04em">YOU</text>
      `;
      return;
    }

    const targetY = data.targetY;
    const waveFill = `${data.waveCurve} L 234 ${H} L 0 ${H} Z`;
    horizonSvgEl.innerHTML = `
      <defs>
        <linearGradient id="indoorWaveGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--athlete)" stop-opacity="0.34"></stop>
          <stop offset="100%" stop-color="var(--athlete)" stop-opacity="0.0"></stop>
        </linearGradient>
      </defs>
      <path d="${waveFill}" fill="url(#indoorWaveGrad)"></path>
      <line x1="0" y1="${targetY}" x2="234" y2="${targetY}" stroke="var(--ghost)" stroke-width="1.3" stroke-dasharray="4 3.5" opacity="0.88"></line>
      <text x="2" y="${Math.max(12, targetY - 5)}" fill="var(--ghost)" font-family="var(--font-sans)" font-size="8.5" font-weight="800" letter-spacing="0.06em">TARGET</text>
      <path d="${data.waveCurve}" fill="none" stroke="var(--athlete)" stroke-width="2.4" stroke-linecap="round"></path>
      <circle cx="234" cy="${data.waveEndY}" r="4.4" fill="var(--athlete)" stroke="#FFFFFF" stroke-width="2"></circle>
    `;
  }

  function syncSportSwitcher() {
    if (activeMode === 'ride' || activeMode === 'spin') {
      lastGroupMode.cycling = activeMode;
    } else if (activeMode === 'run' || activeMode === 'tread') {
      lastGroupMode.running = activeMode;
    }

    for (const group of sportGroups) {
      const groupName = group.dataset.sportGroup;
      const isGroupActive =
        (groupName === 'cycling' && (activeMode === 'ride' || activeMode === 'spin')) ||
        (groupName === 'running' && (activeMode === 'run' || activeMode === 'tread'));
      group.dataset.active = String(isGroupActive);

      const groupTabs = Array.from(group.querySelectorAll('[data-mode]'));
      for (const tab of groupTabs) {
        const showWhenInactive = tab.dataset.mode === lastGroupMode[groupName];
        tab.hidden = !isGroupActive && !showWhenInactive;
      }
    }

    for (const tab of tabs) {
      const selected = tab.dataset.mode === activeMode;
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('tabindex', selected ? '0' : '-1');
    }
  }

  function syncPauseUI() {
    const hasLoop = Boolean(SCENARIOS[activeMode].frames);
    const paused = isLoopPaused();
    if (pauseBtn) {
      const pauseIcon = pauseBtn.querySelector('.icon-pause');
      const playIcon = pauseBtn.querySelector('.icon-play');
      pauseBtn.disabled = !hasLoop;
      if (!hasLoop) {
        pauseBtn.setAttribute('aria-pressed', 'false');
        pauseBtn.setAttribute('aria-label', 'Static mode preview');
        pauseBtn.setAttribute('title', 'Static mode preview');
        if (pauseIcon) pauseIcon.hidden = false;
        if (playIcon) playIcon.hidden = true;
      } else {
        const label = paused ? 'Resume workout preview' : 'Pause workout preview';
        pauseBtn.setAttribute('aria-pressed', String(paused));
        pauseBtn.setAttribute('aria-label', label);
        pauseBtn.setAttribute('title', label);
        if (pauseIcon) pauseIcon.hidden = paused;
        if (playIcon) playIcon.hidden = !paused;
      }
    }
    if (loopStatusBtn && loopLabelEl) {
      loopStatusBtn.disabled = !hasLoop;
      if (!hasLoop) {
        loopStatusBtn.dataset.static = 'true';
        loopStatusBtn.setAttribute('aria-pressed', 'false');
        loopLabelEl.textContent = `${SCENARIOS[activeMode].label} preview`;
      } else {
        loopStatusBtn.dataset.static = 'false';
        loopStatusBtn.setAttribute('aria-pressed', String(paused));
        loopLabelEl.textContent = paused ? 'Paused' : 'Live race loop';
      }
    }
  }

  function stopLoop() {
    if (loopTimer !== null) {
      window.clearInterval(loopTimer);
      loopTimer = null;
    }
  }

  function startLoop() {
    stopLoop();
    if (isLoopPaused() || !SCENARIOS[activeMode].frames) return;
    loopTimer = window.setInterval(() => {
      if (isLoopPaused() || !SCENARIOS[activeMode].frames) {
        stopLoop();
        return;
      }
      rideFrameIndex = (rideFrameIndex + 1) % SCENARIOS[activeMode].frames.length;
      render(false);
    }, RIDE_LOOP_MS);
  }

  function togglePause() {
    if (!SCENARIOS[activeMode].frames) return;
    pauseReason = isLoopPaused() ? 'none' : 'user';
    syncPauseUI();
    if (isLoopPaused()) {
      stopLoop();
    } else {
      startLoop();
    }
  }

  function render(announce) {
    const mode = SCENARIOS[activeMode];
    const data = getActiveFrame();

    cockpit.dataset.state = data.state;

    syncSportSwitcher();
    syncPauseUI();

    if (panelEl) {
      panelEl.setAttribute('aria-labelledby', `tab-${activeMode}`);
    }

    if (targetEl) targetEl.textContent = mode.target;

    if (chaseReadoutEl) chaseReadoutEl.textContent = data.chaseReadout;
    if (chaseScaleEl) chaseScaleEl.textContent = data.chaseScale;
    const youPct = data.chaseYouPct;
    const topPct = Math.min(youPct, 50);
    const heightPct = Math.abs(youPct - 50);
    if (chaseBridgeEl) {
      chaseBridgeEl.style.top = `${topPct}%`;
      chaseBridgeEl.style.height = `${heightPct}%`;
    }
    if (chaseYouDotEl) {
      chaseYouDotEl.style.top = `${youPct}%`;
    }

    if (eyebrowEl) {
      eyebrowEl.textContent = mode.eyebrow || '\u00a0';
      eyebrowEl.classList.toggle('is-empty', !mode.eyebrow);
    }
    if (heroValEl) heroValEl.textContent = data.heroValue;
    if (heroUnitEl) {
      heroUnitEl.textContent = data.heroUnit;
      heroUnitEl.hidden = !data.heroUnit;
    }
    if (remValEl) remValEl.textContent = data.remValue;
    if (remUnitEl) remUnitEl.textContent = data.remUnit;
    if (pillEl) pillEl.textContent = data.pill;
    if (targetValEl) targetValEl.textContent = data.targetValue;
    if (effortDotEl) effortDotEl.style.left = `${data.effortPct}%`;

    renderHorizon(mode, data);
    if (horizonAxisEl) horizonAxisEl.classList.toggle('is-empty', mode.horizonType === 'wave');
    if (horizonStartEl && mode.axisStart) horizonStartEl.textContent = mode.axisStart;
    if (horizonEndEl && mode.axisEnd) horizonEndEl.textContent = mode.axisEnd;

    renderRouteSegments(activeMode);
    if (routeTrailEl) routeTrailEl.style.height = `${mode.progressPct}%`;
    if (routeDotEl) routeDotEl.style.bottom = `${mode.progressPct}%`;
    if (routePctEl) routePctEl.textContent = `${mode.progressPct}%`;

    if (deltaEl) deltaEl.textContent = data.delta;
    if (finishEl) finishEl.textContent = data.finish;

    const statsItems = data.stats || [
      { icon: 'route', value: data.dist, unit: data.distUnit, tone: 'dist' },
      { icon: 'clock', value: data.elapsed, unit: '', tone: 'time' },
      { icon: data.third.icon, value: data.third.value, unit: data.third.unit, tone: data.third.tone }
    ];
    for (const [idx, cell] of statsRowCells.entries()) {
      const item = statsItems[idx];
      if (!item) continue;
      cell.className = `stats-sub-cell stats-sub-cell--${item.tone}`;
      const iconSlot = cell.querySelector('.stats-sub-icon-slot');
      const valEl = cell.querySelector('.stats-sub-val');
      const unitEl = cell.querySelector('.stats-sub-unit');
      if (iconSlot) iconSlot.innerHTML = STAT_ICONS[item.icon] || '';
      if (valEl) valEl.textContent = item.value;
      if (unitEl) {
        unitEl.textContent = item.unit || '';
        unitEl.hidden = !item.unit;
      }
    }

    if (contextEl) contextEl.textContent = data.context;

    if (announce && liveEl) {
      liveEl.textContent = `${mode.label}: ${data.heroValue} ${data.heroUnit}, ${data.delta}, ${data.pill}.`;
    }
  }

  function selectMode(nextMode, announce) {
    if (!SCENARIOS[nextMode]) return;
    activeMode = nextMode;
    render(announce);
    for (const demoLink of document.querySelectorAll('[data-demo-link]')) {
      demoLink.setAttribute('href', `https://app.outsplit.amod.io/?demo=${nextMode}`);
    }
    for (const cell of document.querySelectorAll('[data-select-mode]')) {
      const isMatch = cell.dataset.selectMode === nextMode;
      cell.classList.toggle('is-active', isMatch);
      if (isMatch) {
        cell.setAttribute('aria-current', 'true');
      } else {
        cell.removeAttribute('aria-current');
      }
      const actionEl = cell.querySelector('[data-mode-action]');
      if (actionEl) {
        actionEl.textContent = isMatch ? 'Active in cockpit' : 'Load in cockpit \u2191';
      }
    }
    if (announce) {
      track('mode_select', { mode: nextMode });
    }
    if (SCENARIOS[activeMode].frames && !isLoopPaused()) {
      startLoop();
    } else {
      stopLoop();
    }
  }

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      selectMode(tab.dataset.mode, true);
    });

    tab.addEventListener('keydown', (event) => {
      const visibleTabs = tabs.filter((t) => !t.hidden);
      const idx = visibleTabs.indexOf(tab);
      let nextIdx = -1;
      if (event.key === 'ArrowRight') nextIdx = (idx + 1) % visibleTabs.length;
      else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + visibleTabs.length) % visibleTabs.length;
      else if (event.key === 'Home') nextIdx = 0;
      else if (event.key === 'End') nextIdx = visibleTabs.length - 1;
      if (nextIdx === -1) return;
      event.preventDefault();
      const target = visibleTabs[nextIdx];
      selectMode(target.dataset.mode, true);
      target.focus();
    });
  }

  const audioBtn = document.getElementById('btn-cockpit-audio');
  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      const on = audioBtn.getAttribute('aria-pressed') !== 'true';
      audioBtn.setAttribute('aria-pressed', String(on));
      audioBtn.setAttribute('aria-label', on ? 'Audio cues enabled' : 'Audio cues muted');
      audioBtn.setAttribute('title', on ? 'Mute audio cues' : 'Enable audio cues');
    });
  }

  const coachBtn = document.getElementById('btn-cockpit-coach');
  if (coachBtn) {
    coachBtn.addEventListener('click', () => {
      const on = coachBtn.getAttribute('aria-pressed') !== 'true';
      coachBtn.setAttribute('aria-pressed', String(on));
      coachBtn.setAttribute('aria-label', on ? 'Voice coach enabled' : 'Voice coach muted');
      coachBtn.setAttribute('title', on ? 'Mute voice coach' : 'Enable voice coach');
    });
  }

  if (pauseBtn) {
    pauseBtn.addEventListener('click', togglePause);
  }
  if (loopStatusBtn) {
    loopStatusBtn.addEventListener('click', () => {
      if (!SCENARIOS[activeMode].frames) return;
      togglePause();
    });
  }

  for (const link of document.querySelectorAll('[data-select-mode]')) {
    link.addEventListener('click', (event) => {
      const next = link.dataset.selectMode;
      if (!SCENARIOS[next]) return;
      event.preventDefault();
      selectMode(next, true);
      const reduced = reducedMotionQuery.matches;
      cockpitWrap.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      const activeTab = tabs.find((t) => t.dataset.mode === next);
      if (activeTab) activeTab.focus({ preventScroll: true });
    });
  }

  const tpCard = document.getElementById('tp-card');
  const tpResultEl = document.getElementById('tp-result');
  const tpHeroDeltaEl = document.getElementById('tp-hero-delta');
  const tpBtns = Array.from(document.querySelectorAll('[data-tp-mode]'));
  const tpStepBtns = Array.from(document.querySelectorAll('button[data-tp-step]'));

  const TP_STATES = {
    clock: { view: 'clock', mode: 'clock', step: 'clock', result: 'You: 40s behind', heroDelta: '40s behind', heroTone: 'behind', badge: 'cmp-result-badge--behind' },
    stops: { view: 'stops', mode: 'true', step: 'stops', result: 'You: 5s ahead', heroDelta: '5s ahead', heroTone: 'ahead', badge: 'cmp-result-badge--ahead' },
    wind: { view: 'true', mode: 'true', step: 'wind', result: 'You: 17s ahead', heroDelta: '17s ahead', heroTone: 'ahead', badge: 'cmp-result-badge--ahead' },
    true: { view: 'true', mode: 'true', step: 'wind', result: 'You: 17s ahead', heroDelta: '17s ahead', heroTone: 'ahead', badge: 'cmp-result-badge--ahead' }
  };

  function setTruePaceView(key, trackEvent) {
    const next = TP_STATES[key] || TP_STATES.true;
    if (tpCard) tpCard.dataset.tpView = next.view;
    for (const btn of tpBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.tpMode === next.mode));
    }
    for (const stepBtn of tpStepBtns) {
      stepBtn.setAttribute('aria-pressed', String(stepBtn.dataset.tpStep === next.step));
    }
    if (tpResultEl) {
      tpResultEl.textContent = next.result;
      tpResultEl.className = `cmp-result-badge ${next.badge}`;
    }
    if (tpHeroDeltaEl) {
      tpHeroDeltaEl.textContent = next.heroDelta;
      tpHeroDeltaEl.className = `tp-hero-delta tp-hero-delta--${next.heroTone}`;
    }
    if (trackEvent) {
      track('true_pace_view', { view: key });
    }
  }

  for (const btn of tpBtns) {
    btn.addEventListener('click', () => {
      setTruePaceView(btn.dataset.tpMode, true);
    });
  }

  for (const stepBtn of tpStepBtns) {
    stepBtn.addEventListener('click', () => {
      setTruePaceView(stepBtn.dataset.tpStep, true);
    });
  }

  const PERSONAS = {
    supportive: { label: 'Supportive', rate: 1.0, pitch: 1.05 },
    direct: { label: 'Direct', rate: 1.05, pitch: 1.0 },
    intense: { label: 'Intense', rate: 1.12, pitch: 1.04 },
    savage: { label: 'Savage', rate: 1.14, pitch: 0.96 }
  };

  const URGENCY_DELTAS = {
    calm: { rate: -0.14, pitch: -0.09 },
    neutral: { rate: 0, pitch: 0 },
    push: { rate: 0.09, pitch: 0.06 },
    urgent: { rate: 0.16, pitch: 0.1 }
  };

  function resolveSpeechProsody(personaKey, urgency) {
    const base = PERSONAS[personaKey] || PERSONAS.direct;
    const delta = URGENCY_DELTAS[urgency] || URGENCY_DELTAS.neutral;
    const rate = Math.max(0.78, Math.min(1.45, Math.round((base.rate + delta.rate) * 100) / 100));
    const pitch = Math.max(0.8, Math.min(1.25, Math.round((base.pitch + delta.pitch) * 100) / 100));
    return { rate, pitch };
  }

  function scoreVoice(voice) {
    const lang = (voice.lang || '').toLowerCase();
    if (!lang.startsWith('en')) return -1;
    const id = (voice.voiceURI || '').toLowerCase();
    const name = (voice.name || '').toLowerCase();
    let score = 0;
    if (lang === 'en-us' || lang === 'en_us') score += 10;
    if (/en-us-x-(tpf|sfg|iob|iom|tpc|tpd|iol)-local/i.test(id)) score += 35;
    if (/natural|neural|enhanced|premium/.test(id) || /natural|neural|enhanced|premium/.test(name)) {
      score += 30;
    }
    if (name.includes('multilingual') || id.includes('multilingual')) score -= 6;
    if (/^microsoft\s+eric\b/.test(name)) score += 4;
    if (/^google\s+u[sk]\s+english/.test(name)) score += 15;
    if (id.includes('local')) score += 8;
    if (id.includes('network') || name.includes('network')) score -= 12;
    if (id.includes('compact') || name.includes('compact')) score -= 20;
    return score;
  }

  const MOMENTS = {
    overtaken: {
      meta: 'Overtaken · 4s back',
      tone: 'behind',
      urgency: 'push',
      lines: {
        supportive: 'You’re just 4\u00A0seconds back — breathe, stay smooth, you’ve got this.',
        direct: 'Overtaken. Push harder. Ghost is 4\u00A0seconds ahead.',
        intense: 'Gap gone! Refuse to fold — hunt them down! 4\u00A0seconds back!',
        savage: 'Smoked by your shadow! Call an Uber! 4\u00A0seconds back!'
      }
    },
    redline: {
      meta: 'Heart rate redline · 184 bpm',
      tone: 'amber',
      urgency: 'urgent',
      lines: {
        supportive: 'Easy now — heart rate is high. Deep breath, protect your legs.',
        direct: 'Heart rate at limit. Ease back five percent.',
        intense: 'Redline! Discipline now! Ease off — do not blow up!',
        savage: 'Ego wrote checks your lungs can’t cash! Ease off!'
      }
    },
    final: {
      meta: 'Final kick · 0.2 mi to go',
      tone: 'ahead',
      urgency: 'push',
      lines: {
        supportive: 'Almost home! You’ve done the hard part — bring it in strong!',
        direct: 'Final stretch. Hold full effort to the line.',
        intense: 'Empty the tank! All out to the line — go, go, go!',
        savage: 'Your past self already showered! Show some spine and sprint!'
      }
    }
  };

  let activePersona = 'savage';
  let activeMoment = 'overtaken';
  let isSpeaking = false;
  let speakToken = 0;
  const personaBtns = Array.from(document.querySelectorAll('[data-persona]'));
  const momentBtns = Array.from(document.querySelectorAll('[data-moment]'));
  const voiceStageEl = document.getElementById('voice-stage');
  const momentLabelEl = document.getElementById('persona-moment-label');
  const personaQuoteEl = document.getElementById('persona-quote');
  const personaSpeakBtn = document.getElementById('btn-persona-speak');
  const personaSpeakLabelEl = personaSpeakBtn ? personaSpeakBtn.querySelector('span') : null;
  const hasSpeech = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  let cachedPreferredVoice;

  function pickPreferredVoiceFromList(voices) {
    let best = null;
    let bestScore = Number.NEGATIVE_INFINITY;
    for (const voice of voices) {
      if (!(voice.lang || '').toLowerCase().startsWith('en')) continue;
      const score = scoreVoice(voice);
      if (score > bestScore) {
        bestScore = score;
        best = voice;
      }
    }
    return best;
  }

  function getCachedPreferredVoice() {
    if (!hasSpeech) return null;
    if (cachedPreferredVoice !== undefined) return cachedPreferredVoice;
    let voices = [];
    try {
      voices = window.speechSynthesis.getVoices() || [];
    } catch {
      return null;
    }
    if (voices.length === 0) return undefined;
    cachedPreferredVoice = pickPreferredVoiceFromList(voices);
    return cachedPreferredVoice;
  }

  function waitForVoices(timeoutMs = 400) {
    const synth = window.speechSynthesis;
    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        synth.removeEventListener?.('voiceschanged', done);
        cachedPreferredVoice = undefined;
        resolve(getCachedPreferredVoice() || null);
      };
      const timer = setTimeout(done, timeoutMs);
      synth.addEventListener?.('voiceschanged', done);
    });
  }

  if (hasSpeech) {
    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        cachedPreferredVoice = undefined;
        getCachedPreferredVoice();
      });
    } catch {
    }
  }

  if (personaSpeakBtn && !hasSpeech) {
    personaSpeakBtn.hidden = true;
  }

  function syncSpeakButton(speaking) {
    isSpeaking = speaking;
    const p = PERSONAS[activePersona];
    if (personaSpeakBtn) {
      personaSpeakBtn.dataset.speaking = String(speaking);
      personaSpeakBtn.setAttribute('aria-pressed', String(speaking));
      if (p) {
        personaSpeakBtn.setAttribute(
          'aria-label',
          speaking ? `Stop ${p.label} voice cue` : `Listen to ${p.label} voice cue`
        );
      }
    }
    if (personaSpeakLabelEl) {
      personaSpeakLabelEl.textContent = speaking ? 'Stop' : 'Listen';
    }
    if (voiceStageEl) {
      voiceStageEl.classList.toggle('is-speaking', speaking);
    }
  }

  function stopSpeaking() {
    speakToken += 1;
    if (hasSpeech) {
      try {
        window.speechSynthesis.cancel();
      } catch {
      }
    }
    syncSpeakButton(false);
  }

  function renderVoiceConsole() {
    const p = PERSONAS[activePersona];
    const m = MOMENTS[activeMoment];
    if (!p || !m) return;
    const text = m.lines[activePersona];
    for (const btn of personaBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.persona === activePersona));
    }
    for (const btn of momentBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.moment === activeMoment));
    }
    if (voiceStageEl) voiceStageEl.dataset.tone = m.tone;
    if (momentLabelEl) momentLabelEl.textContent = m.meta;
    if (personaQuoteEl) personaQuoteEl.textContent = `“${text}”`;
    syncSpeakButton(isSpeaking);
  }

  function speakActivePersona() {
    if (!hasSpeech) return;
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    const p = PERSONAS[activePersona];
    const m = MOMENTS[activeMoment];
    if (!p || !m) return;
    const synth = window.speechSynthesis;
    const needsCancelDelay = Boolean(synth.speaking || synth.pending);
    stopSpeaking();
    const token = ++speakToken;
    track('voice_cue_play', { persona: activePersona, moment: activeMoment });
    const prosody = resolveSpeechProsody(activePersona, m.urgency);
    const spokenText = m.lines[activePersona]
      .replace(/\u00A0/g, ' ')
      .replace(/\s*—\s*/g, ', ')
      .replace(/\b4\s+seconds\b/gi, 'four seconds');

    const runSpeak = (voice) => {
      if (token !== speakToken) return;
      const utterance = new SpeechSynthesisUtterance(spokenText);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang || 'en-US';
      } else {
        utterance.lang = 'en-US';
      }
      utterance.rate = prosody.rate;
      utterance.pitch = prosody.pitch;
      utterance.onstart = () => {
        if (token !== speakToken) return;
        syncSpeakButton(true);
      };
      utterance.onend = () => {
        if (token !== speakToken) return;
        syncSpeakButton(false);
      };
      utterance.onerror = () => {
        if (token !== speakToken) return;
        syncSpeakButton(false);
      };
      syncSpeakButton(true);
      try {
        synth.speak(utterance);
      } catch {
        if (token === speakToken) {
          syncSpeakButton(false);
        }
      }
    };

    const syncVoice = getCachedPreferredVoice();
    syncSpeakButton(true);
    if (!needsCancelDelay && syncVoice !== undefined) {
      runSpeak(syncVoice);
      return;
    }
    const delayPromise = needsCancelDelay
      ? new Promise((resolve) => setTimeout(resolve, 40))
      : Promise.resolve();
    const voicePromise =
      syncVoice !== undefined ? Promise.resolve(syncVoice) : waitForVoices(400);
    Promise.all([delayPromise, voicePromise]).then(([, voice]) => {
      runSpeak(voice);
    });
  }

  for (const btn of personaBtns) {
    btn.addEventListener('click', () => {
      const key = btn.dataset.persona;
      if (!PERSONAS[key]) return;
      activePersona = key;
      stopSpeaking();
      renderVoiceConsole();
    });
  }

  for (const btn of momentBtns) {
    btn.addEventListener('click', () => {
      const key = btn.dataset.moment;
      if (!MOMENTS[key]) return;
      activeMoment = key;
      stopSpeaking();
      renderVoiceConsole();
    });
  }

  if (personaSpeakBtn && hasSpeech) {
    personaSpeakBtn.addEventListener('click', speakActivePersona);
    window.addEventListener('pagehide', () => {
      if (isSpeaking) stopSpeaking();
    });
  }

  function handleReducedMotionChange(event) {
    if (event.matches) {
      if (pauseReason === 'none') {
        pauseReason = 'reduced-motion';
      }
      stopLoop();
      if (activeMode === 'ride' && SCENARIOS.ride.frames) {
        rideFrameIndex = 2;
      }
      render(false);
    } else if (pauseReason === 'reduced-motion') {
      pauseReason = 'none';
      syncPauseUI();
      if (SCENARIOS[activeMode].frames) {
        startLoop();
      }
    }
  }

  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);
  }

  renderVoiceConsole();
  render(false);
  startLoop();

  for (const link of document.querySelectorAll('[data-beta-link]')) {
    link.addEventListener('click', () => {
      track('beta_click', { location: link.closest('.hero') ? 'hero' : 'cta' });
    });
  }

  for (const link of document.querySelectorAll('[data-demo-link]')) {
    link.addEventListener('click', () => {
      track('demo_click', { mode: activeMode, location: link.closest('.hero') ? 'hero' : 'cta' });
    });
  }
})();

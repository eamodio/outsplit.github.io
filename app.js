(() => {
  const THEME_KEY = 'outsplit-theme';
  const root = document.documentElement;
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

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
      btn.setAttribute('aria-label', aria);
      if (btn.classList.contains('theme-toggle') || btn.classList.contains('cockpit-ctrl--theme')) {
        btn.setAttribute('title', aria);
      }
      const label = btn.querySelector('[data-theme-label]');
      if (label && btn.classList.contains('inline-action')) {
        label.textContent = isLight ? 'Switch back to dark mode' : 'Test Daylight Sunlight mode';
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

  const SCENARIOS = {
    ride: {
      label: 'Ride',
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
      raw: {
        state: 'behind',
        heroValue: '21.4',
        heroUnit: 'mph',
        remValue: '3.0',
        remUnit: 'mi',
        pill: '▲ PUSH',
        targetValue: '22.4',
        chaseReadout: '-151ft',
        chaseScale: '±328ft',
        chaseYouPct: 73,
        effortPct: 32,
        delta: '↓ +4.8s',
        finish: '48:14',
        dist: '14.2',
        distUnit: 'mi',
        elapsed: '39:48',
        third: { icon: 'heart', value: '162', unit: 'bpm', tone: 'hr' },
        youX: 52,
        ghostX: 66,
        context: 'Smart Stops: Off · 11 mph headwind & 2 lights unadjusted'
      },
      true: {
        state: 'ahead',
        heroValue: '23.1',
        heroUnit: 'mph',
        remValue: '3.0',
        remUnit: 'mi',
        pill: '✓ LEADING',
        targetValue: '22.4',
        chaseReadout: '+210ft',
        chaseScale: '±328ft',
        chaseYouPct: 18,
        effortPct: 60,
        delta: '↑ -6.2s',
        finish: '44:38',
        dist: '14.2',
        distUnit: 'mi',
        elapsed: '36:48',
        third: { icon: 'heart', value: '162', unit: 'bpm', tone: 'hr' },
        youX: 62,
        ghostX: 48,
        context: 'Smart Stops: Traffic · 11 mph headwind normalized'
      }
    },
    spin: {
      label: 'Spin',
      eyebrow: 'POWER',
      target: '45m Climb Block · 28:10',
      paceLabels: { raw: 'Match PR', true: 'Smart PR +2%' },
      horizonType: 'wave',
      progressPct: 63,
      raw: {
        state: 'ahead',
        heroValue: '272',
        heroUnit: 'W',
        remValue: '6.15',
        remUnit: 'mi',
        pill: '✓ ON PACE',
        targetValue: '268 W',
        chaseReadout: '+79ft',
        chaseScale: '±328ft',
        chaseYouPct: 38,
        effortPct: 54,
        delta: '↑ -2.6s',
        finish: '44:57',
        stats: [
          { icon: 'gauge', value: '20.8', unit: 'mph', tone: 'neutral' },
          { icon: 'pulse', value: '90', unit: 'rpm', tone: 'neutral' },
          { icon: 'heart', value: '156', unit: 'bpm', tone: 'ahead' }
        ],
        waveCurve: 'M 0 56 C 54 50, 120 42, 180 39 C 206 38, 222 38, 234 38',
        waveEndY: 38,
        targetY: 58,
        context: 'BLE FTMS trainer · Exact indoor telemetry (no wind or traffic stops)'
      },
      true: {
        state: 'ahead',
        heroValue: '284',
        heroUnit: 'W',
        remValue: '6.15',
        remUnit: 'mi',
        pill: '✓ LEADING',
        targetValue: '278 W',
        chaseReadout: '+132ft',
        chaseScale: '±328ft',
        chaseYouPct: 30,
        effortPct: 58,
        delta: '↑ -4.2s',
        finish: '44:06',
        stats: [
          { icon: 'gauge', value: '21.4', unit: 'mph', tone: 'neutral' },
          { icon: 'pulse', value: '92', unit: 'rpm', tone: 'neutral' },
          { icon: 'heart', value: '158', unit: 'bpm', tone: 'ahead' }
        ],
        waveCurve: 'M 0 54 C 58 44, 124 34, 184 30 C 208 29, 222 29, 234 29',
        waveEndY: 29,
        targetY: 58,
        context: 'BLE FTMS trainer · Smart PR +2% pacing · Best Splits ghost'
      }
    },
    run: {
      label: 'Run',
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
      raw: {
        state: 'behind',
        heroValue: '6:56',
        heroUnit: '/mi',
        remValue: '1.6',
        remUnit: 'mi',
        pill: '▲ PUSH',
        targetValue: '6:51',
        chaseReadout: '-93ft',
        chaseScale: '±328ft',
        chaseYouPct: 64,
        effortPct: 34,
        delta: '↓ +7.3s',
        finish: '42:58',
        dist: '4.6',
        distUnit: 'mi',
        elapsed: '31:52',
        third: { icon: 'heart', value: '167', unit: 'bpm', tone: 'hr' },
        youX: 54,
        ghostX: 68,
        context: 'Raw GPS pace · +3.2% climb & 9 mph headwind'
      },
      true: {
        state: 'ahead',
        heroValue: '6:48',
        heroUnit: '/mi',
        remValue: '1.6',
        remUnit: 'mi',
        pill: '✓ LEADING',
        targetValue: '6:55',
        chaseReadout: '+110ft',
        chaseScale: '±328ft',
        chaseYouPct: 33,
        effortPct: 61,
        delta: '↑ -8.5s',
        finish: '42:12',
        dist: '4.6',
        distUnit: 'mi',
        elapsed: '31:16',
        third: { icon: 'heart', value: '166', unit: 'bpm', tone: 'hr' },
        youX: 66,
        ghostX: 50,
        context: 'Minetti grade + Pugh/Davies wind normalized'
      }
    },
    tread: {
      label: 'Tread',
      eyebrow: 'PACE (/MI)',
      target: 'Tempo Progression · 18:40',
      horizonType: 'wave',
      progressPct: 62,
      raw: {
        state: 'behind',
        heroValue: '7:05',
        heroUnit: '',
        remValue: '1.6',
        remUnit: 'mi',
        pill: '▲ PUSH',
        targetValue: '6:58',
        chaseReadout: '-113ft',
        chaseScale: '±328ft',
        chaseYouPct: 67,
        effortPct: 30,
        delta: '↓ +9.1s',
        finish: '30:09',
        stats: [
          { icon: 'incline', value: '2.0', unit: '%', tone: 'hr' },
          { icon: 'heart', value: '159', unit: 'bpm', tone: 'ahead' },
          { icon: 'gauge', value: '7:05', unit: '/mi', tone: 'neutral' }
        ],
        waveCurve: 'M 0 58 C 60 62, 130 68, 190 70 C 210 71, 224 71, 234 71',
        waveEndY: 71,
        targetY: 50,
        context: 'Manual Belt · 2.0% incline unadjusted vs 0% PR'
      },
      true: {
        state: 'ahead',
        heroValue: '6:53',
        heroUnit: '',
        remValue: '1.6',
        remUnit: 'mi',
        pill: '✓ LEADING',
        targetValue: '6:58',
        chaseReadout: '+43ft',
        chaseScale: '±328ft',
        chaseYouPct: 43,
        effortPct: 55,
        delta: '↑ -3.4s',
        finish: '29:56',
        stats: [
          { icon: 'incline', value: '2.0', unit: '%', tone: 'hr' },
          { icon: 'heart', value: '159', unit: 'bpm', tone: 'ahead' },
          { icon: 'gauge', value: '6:58', unit: '/mi', tone: 'neutral' }
        ],
        waveCurve: 'M 0 52 C 62 44, 128 36, 186 30 C 208 28, 222 27, 234 26',
        waveEndY: 26,
        targetY: 58,
        context: 'Incline energy cost normalized · Zero sensors required'
      }
    },
    row: {
      label: 'Row',
      eyebrow: 'PACE /500M',
      target: '5000m Benchmark · 3,150m',
      paceLabels: { raw: 'Match PR', true: 'Smart PR +2%' },
      horizonType: 'wave',
      progressPct: 63,
      raw: {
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
        effortPct: 53,
        delta: '↑ -1.8s',
        finish: '18:41',
        stats: [
          { icon: 'bolt', value: '248', unit: 'W', tone: 'power' },
          { icon: 'pulse', value: '28', unit: 'spm', tone: 'neutral' },
          { icon: 'heart', value: '162', unit: 'bpm', tone: 'ahead' }
        ],
        waveCurve: 'M 0 52 C 62 46, 128 42, 188 40 C 210 39, 224 39, 234 39',
        waveEndY: 39,
        targetY: 56,
        context: 'Concept2 PM5 · Direct erg telemetry (no wind or traffic stops)'
      },
      true: {
        state: 'behind',
        heroValue: '1:51.4',
        heroUnit: '',
        remValue: '1,850',
        remUnit: 'm',
        pill: '▲ PUSH',
        targetValue: '1:50.8',
        chaseReadout: '-11m',
        chaseScale: '±100m',
        chaseYouPct: 56,
        effortPct: 38,
        delta: '↓ +2.4s',
        finish: '18:34',
        stats: [
          { icon: 'bolt', value: '253', unit: 'W', tone: 'power' },
          { icon: 'pulse', value: '28', unit: 'spm', tone: 'neutral' },
          { icon: 'heart', value: '164', unit: 'bpm', tone: 'ahead' }
        ],
        waveCurve: 'M 0 54 C 60 59, 126 64, 186 66 C 208 67, 222 67, 234 67',
        waveEndY: 67,
        targetY: 46,
        context: 'Concept2 PM5 · Smart PR +2% pacing · Direct erg telemetry'
      }
    },
    hike: {
      label: 'Hike',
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
      raw: {
        state: 'behind',
        heroValue: '14:20',
        heroUnit: '/mi',
        remValue: '1.6',
        remUnit: 'mi',
        pill: '▲ PUSH',
        targetValue: '13:45',
        chaseReadout: '-113ft',
        chaseScale: '±328ft',
        chaseYouPct: 67,
        effortPct: 28,
        delta: '↓ +18.4s',
        finish: '1:02:44',
        dist: '2.8',
        distUnit: 'mi',
        elapsed: '40:08',
        third: { icon: 'heart', value: '141', unit: 'bpm', tone: 'hr' },
        youX: 54,
        ghostX: 72,
        context: 'Raw trail pace · +8.4% steep switchback section'
      },
      true: {
        state: 'ahead',
        heroValue: '11:08',
        heroUnit: '/mi',
        remValue: '1.6',
        remUnit: 'mi',
        pill: '✓ LEADING',
        targetValue: '11:32',
        chaseReadout: '+100ft',
        chaseScale: '±328ft',
        chaseYouPct: 35,
        effortPct: 63,
        delta: '↑ -12.6s',
        finish: '58:52',
        dist: '2.8',
        distUnit: 'mi',
        elapsed: '38:12',
        third: { icon: 'heart', value: '141', unit: 'bpm', tone: 'hr' },
        youX: 66,
        ghostX: 48,
        context: 'Tobler grade pacing · Smart Stops: All'
      }
    }
  };

  let activeMode = 'ride';
  let activePace = 'true';
  const lastGroupMode = { cycling: 'ride', running: 'run' };

  const tabs = Array.from(cockpitWrap.querySelectorAll('[data-mode]'));
  const sportGroups = Array.from(cockpitWrap.querySelectorAll('[data-sport-group]'));
  const paceBtns = Array.from(cockpitWrap.querySelectorAll('[data-pace-mode]'));
  const panelEl = document.getElementById('cockpit-panel');
  const targetEl = document.getElementById('cockpit-target');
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

  const STAT_ICONS = {
    route: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="4" cy="4" r="1.8"></circle><circle cx="12" cy="12" r="1.8"></circle><path d="M5.8 4h3.7a2 2 0 0 1 0 4H6.5a2 2 0 0 0 0 4h3.7"></path></svg>',
    clock: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"></circle><path d="M8 4.6V8l2.2 1.4"></path></svg>',
    heart: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 13.7s-5.3-3.4-5.3-7A3.2 3.2 0 0 1 8 4.5a3.2 3.2 0 0 1 5.3 2.2c0 3.6-5.3 7-5.3 7z"></path></svg>',
    bolt: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M9.1 1.6L3.4 9h4.1l-.7 5.4L12.6 7H8.5l.6-5.4z"></path></svg>',
    pulse: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 8.5h3l1.6-4.2 2.4 7.4 1.8-4.2h4.2"></path></svg>',
    gauge: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.6 11.4a6 6 0 1 1 10.8 0"></path><path d="M8 9.2l2.6-2.8"></path></svg>',
    incline: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 11.5l4-4 2.5 2 4.5-5"></path><path d="M10.2 4.5h3.3v3.3"></path></svg>'
  };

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

  function render(announce) {
    const mode = SCENARIOS[activeMode];
    const data = mode[activePace];

    cockpit.dataset.state = data.state;

    syncSportSwitcher();

    if (panelEl) {
      panelEl.setAttribute('aria-labelledby', `tab-${activeMode}`);
    }

    const paceLabels = mode.paceLabels || { raw: 'Raw', true: 'True Pace' };
    for (const btn of paceBtns) {
      const pMode = btn.dataset.paceMode;
      btn.setAttribute('aria-pressed', String(pMode === activePace));
      if (paceLabels[pMode]) {
        btn.textContent = paceLabels[pMode];
      }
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
      const modeName = paceLabels[activePace] || (activePace === 'true' ? 'True Pace' : 'Raw');
      liveEl.textContent = `${mode.label}, ${modeName}: ${data.heroValue} ${data.heroUnit}, ${data.delta}, ${data.pill}.`;
    }
  }

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      activeMode = tab.dataset.mode;
      render(true);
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
      activeMode = target.dataset.mode;
      render(true);
      target.focus();
    });
  }

  for (const btn of paceBtns) {
    btn.addEventListener('click', () => {
      activePace = btn.dataset.paceMode;
      render(true);
    });
  }

  const audioBtn = document.getElementById('btn-cockpit-audio');
  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      const on = audioBtn.getAttribute('aria-pressed') !== 'true';
      audioBtn.setAttribute('aria-pressed', String(on));
      audioBtn.setAttribute('aria-label', on ? 'Audio cues enabled' : 'Audio cues muted');
    });
  }

  const coachBtn = document.getElementById('btn-cockpit-coach');
  if (coachBtn) {
    coachBtn.addEventListener('click', () => {
      const on = coachBtn.getAttribute('aria-pressed') !== 'true';
      coachBtn.setAttribute('aria-pressed', String(on));
      coachBtn.setAttribute('aria-label', on ? 'Voice coach enabled' : 'Voice coach muted');
    });
  }

  const pauseBtn = document.getElementById('btn-cockpit-pause');
  if (pauseBtn) {
    const pauseIcon = pauseBtn.querySelector('.icon-pause');
    const playIcon = pauseBtn.querySelector('.icon-play');
    pauseBtn.addEventListener('click', () => {
      const paused = pauseBtn.getAttribute('aria-pressed') !== 'true';
      pauseBtn.setAttribute('aria-pressed', String(paused));
      pauseBtn.setAttribute('aria-label', paused ? 'Resume workout preview' : 'Pause workout preview');
      if (pauseIcon) pauseIcon.hidden = paused;
      if (playIcon) playIcon.hidden = !paused;
    });
  }

  for (const link of document.querySelectorAll('[data-select-mode]')) {
    link.addEventListener('click', (event) => {
      const next = link.dataset.selectMode;
      if (!SCENARIOS[next]) return;
      event.preventDefault();
      activeMode = next;
      render(true);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      cockpitWrap.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      const activeTab = tabs.find((t) => t.dataset.mode === next);
      if (activeTab) activeTab.focus({ preventScroll: true });
    });
  }

  const PERSONA_QUOTES = {
    supportive: '“Six seconds ahead of your PR into a headwind — smooth rhythm, hold this effort over the crest.”',
    direct: '“Minus six seconds. Headwind normalized. Hold 268 watts to the turn.”',
    intense: '“Six seconds up! Don’t give it back on the false flat — lock in and bury this split!”',
    savage: '“Your past self is fading in the rearview. Six seconds up into a headwind — keep stepping on the gas.”'
  };

  const personaBtns = Array.from(document.querySelectorAll('[data-persona]'));
  const personaQuoteEl = document.getElementById('persona-quote');
  for (const btn of personaBtns) {
    btn.addEventListener('click', () => {
      const key = btn.dataset.persona;
      if (!PERSONA_QUOTES[key]) return;
      for (const other of personaBtns) {
        other.setAttribute('aria-pressed', String(other === btn));
      }
      if (personaQuoteEl) personaQuoteEl.textContent = PERSONA_QUOTES[key];
    });
  }

  render(false);
})();

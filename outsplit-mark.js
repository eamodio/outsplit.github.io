(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const VIEWBOX = '0 0 200 200';
  const TIP = [170, 35];
  const ANIM_DURATION_MS = 1040;

  const PATHS = {
    riderBody:
      'M 81 169 C 48 160 31 140 31.5 117 C 32 82 68 50 170 35 C 123 50 87 73 66 102 C 51 126 53 152 81 169 Z',
    riderRidgeLeft:
      'M 81 169 C 48 160 31 140 31.5 117 C 32 82 68 50 170 35 C 118 48 77 69 54 99 C 39 122 44 151 81 169 Z',
    riderOuterEdge:
      'M 32.5 117 C 33 83 69 51 168 35.5 C 94 48 53 71 39 102 C 33.5 115 34.5 131 41 145 C 33 135 32 126 32.5 117 Z',
    riderInnerRim:
      'M 170 35 C 123 50 87 73 66 102 C 51 126 53 152 81 169 C 56 152 54 127 68.5 103.5 C 89 75 124 51 170 35 Z',
    ghostBody:
      'M 153.0 151.0 C 128.0 170.0 99.0 172.0 79.3 158.8 C 67.9 150.8 61.4 135.9 65.3 122.2 C 69.3 105.7 80.7 95.2 93.1 83.8 C 80.0 104.0 80.0 130.0 97.0 146.0 C 112.0 160.0 133.0 160.0 153.0 151.0 Z',
    ghostInnerSlope:
      'M 93.1 83.8 C 80.0 104.0 80.0 130.0 97.0 146.0 C 112.0 160.0 133.0 160.0 153.0 151.0 C 131.9 166.6 96.7 166.2 81.8 142.5 C 69.5 123.5 79.6 99.2 93.1 83.8 Z',
    ghostInnerGlow:
      'M 94 106 C 87 125 96 142 117 150 C 124 152 130 153 134 152 C 124 152 114 148 105 141 C 93 132 89 119 94 106 Z',
    slipstreamInner:
      'M 25.5 107 C 28 80 50 56 103 42 C 54 60 31 82 26.5 107 Z',
    slipstreamOuter:
      'M 35 73 C 46 59 61 50 74 46 C 60 52 46 61 36 74 Z',
  };

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function phase(t, start, end) {
    return clamp01((t - start) / (end - start));
  }

  function easeOutCubic(p) {
    const k = 1 - p;
    return 1 - k * k * k;
  }

  function easeInOutQuad(p) {
    return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  }

  function easeOutBalanced(p) {
    return 0.5 * p + 0.5 * easeOutCubic(p);
  }

  function easeInOutCubic(p) {
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  }

  function easeOutExpo(p) {
    return p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  function evalCubic(seg, t) {
    const mt = 1 - t;
    const x =
      mt * mt * mt * seg[0][0] +
      3 * mt * mt * t * seg[1][0] +
      3 * mt * t * t * seg[2][0] +
      t * t * t * seg[3][0];
    const y =
      mt * mt * mt * seg[0][1] +
      3 * mt * mt * t * seg[1][1] +
      3 * mt * t * t * seg[2][1] +
      t * t * t * seg[3][1];
    return [x, y];
  }

  function sampleArcLength(segs, count) {
    const dense = [];
    const perSeg = 48;
    for (let s = 0; s < segs.length; s++) {
      const start = s === 0 ? 0 : 1;
      for (let i = start; i <= perSeg; i++) {
        dense.push(evalCubic(segs[s], i / perSeg));
      }
    }
    const cum = [0];
    for (let i = 1; i < dense.length; i++) {
      cum.push(
        cum[i - 1] +
          Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1])
      );
    }
    const total = cum[cum.length - 1];
    const out = [];
    let cursor = 0;
    for (let i = 0; i < count; i++) {
      const target = (i / (count - 1)) * total;
      while (cursor < cum.length - 2 && cum[cursor + 1] < target) {
        cursor++;
      }
      const span = cum[cursor + 1] - cum[cursor];
      const f = span > 0 ? (target - cum[cursor]) / span : 0;
      out.push([
        dense[cursor][0] + (dense[cursor + 1][0] - dense[cursor][0]) * f,
        dense[cursor][1] + (dense[cursor + 1][1] - dense[cursor][1]) * f,
      ]);
    }
    return out;
  }

  function lerpPt(table, s) {
    const clamped = s < 0 ? 0 : s > 1 ? 1 : s;
    const fIdx = clamped * (table.length - 1);
    const i0 = Math.floor(fIdx);
    const i1 = Math.min(table.length - 1, i0 + 1);
    const f = fIdx - i0;
    return [
      table[i0][0] + (table[i1][0] - table[i0][0]) * f,
      table[i0][1] + (table[i1][1] - table[i0][1]) * f,
    ];
  }

  function buildBladeTable(outerSegs, innerSegs, ridgeSegs, samples) {
    const n = samples || 64;
    return {
      outer: sampleArcLength(outerSegs, n),
      inner: sampleArcLength(innerSegs, n),
      ridge: sampleArcLength(ridgeSegs, n),
    };
  }

  function buildRibbonTable(outerSegs, innerSegs, samples) {
    const n = samples || 40;
    return {
      outer: sampleArcLength(outerSegs, n),
      inner: sampleArcLength(innerSegs, n),
    };
  }

  function polyPath(pts) {
    if (pts.length === 0) return '';
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      d += ` L ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
    }
    return `${d} Z`;
  }

  function buildGrowingBlade(table, p, slopeSide) {
    const steps = Math.max(12, Math.round(44 * p));
    const outerPts = [];
    const innerPts = [];
    const ridgePts = [];
    const midPts = [];
    const tipBlend = smoothstep(0.84, 1.0, p);

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const s = u * p;
      const o = lerpPt(table.outer, s);
      const inn = lerpPt(table.inner, s);
      const r = lerpPt(table.ridge, s);
      const mx = (o[0] + inn[0]) * 0.5;
      const my = (o[1] + inn[1]) * 0.5;
      midPts.push([mx, my]);

      const headRaw =
        u <= 0.62
          ? 1
          : Math.pow(
              Math.max(0, Math.cos(((u - 0.62) / 0.38) * (Math.PI / 2))),
              0.78
            );
      const scale = headRaw + (1 - headRaw) * tipBlend;
      outerPts.push([mx + (o[0] - mx) * scale, my + (o[1] - my) * scale]);
      innerPts.push([mx + (inn[0] - mx) * scale, my + (inn[1] - my) * scale]);
      ridgePts.push([mx + (r[0] - mx) * scale, my + (r[1] - my) * scale]);
    }

    const bodyPts = [...outerPts, ...innerPts.slice().reverse()];
    const slopePts =
      slopeSide === 'inner'
        ? [...ridgePts, ...innerPts.slice().reverse()]
        : [...outerPts, ...ridgePts.slice().reverse()];

    const trailStart = Math.max(
      0,
      midPts.length - Math.max(4, Math.round(midPts.length * 0.42))
    );
    let trailPath = '';
    if (midPts.length - trailStart >= 2) {
      trailPath = `M ${outerPts[trailStart][0].toFixed(1)} ${outerPts[trailStart][1].toFixed(1)}`;
      for (let i = trailStart + 1; i < outerPts.length; i++) {
        trailPath += ` L ${outerPts[i][0].toFixed(1)} ${outerPts[i][1].toFixed(1)}`;
      }
    }

    return {
      bodyPath: polyPath(bodyPts),
      slopePath: polyPath(slopePts),
      tipPt: midPts[midPts.length - 1],
      trailPath,
    };
  }

  function buildGrowingRibbon(table, p) {
    const steps = Math.max(10, Math.round(28 * p));
    const outerPts = [];
    const innerPts = [];
    const tipBlend = smoothstep(0.84, 1.0, p);

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const s = u * p;
      const o = lerpPt(table.outer, s);
      const inn = lerpPt(table.inner, s);
      const mx = (o[0] + inn[0]) * 0.5;
      const my = (o[1] + inn[1]) * 0.5;
      const headRaw =
        u <= 0.55
          ? 1
          : Math.pow(
              Math.max(0, Math.cos(((u - 0.55) / 0.45) * (Math.PI / 2))),
              0.8
            );
      const scale = headRaw + (1 - headRaw) * tipBlend;
      outerPts.push([mx + (o[0] - mx) * scale, my + (o[1] - my) * scale]);
      innerPts.push([mx + (inn[0] - mx) * scale, my + (inn[1] - my) * scale]);
    }
    return polyPath([...outerPts, ...innerPts.slice().reverse()]);
  }

  let tablesCache = null;
  function getTables() {
    if (tablesCache) return tablesCache;
    tablesCache = {
      ghost: buildBladeTable(
        [
          [[153.0, 151.0], [128.0, 170.0], [99.0, 172.0], [79.3, 158.8]],
          [[79.3, 158.8], [67.9, 150.8], [61.4, 135.9], [65.3, 122.2]],
          [[65.3, 122.2], [69.3, 105.7], [80.7, 95.2], [93.1, 83.8]],
        ],
        [
          [[153.0, 151.0], [133.0, 160.0], [112.0, 160.0], [97.0, 146.0]],
          [[97.0, 146.0], [80.0, 130.0], [80.0, 104.0], [93.1, 83.8]],
        ],
        [
          [[153.0, 151.0], [131.9, 166.6], [96.7, 166.2], [81.8, 142.5]],
          [[81.8, 142.5], [69.5, 123.5], [79.6, 99.2], [93.1, 83.8]],
        ]
      ),
      rider: buildBladeTable(
        [
          [[81, 169], [48, 160], [31, 140], [31.5, 117]],
          [[31.5, 117], [32, 82], [68, 50], [170, 35]],
        ],
        [
          [[81, 169], [53, 152], [51, 126], [66, 102]],
          [[66, 102], [87, 73], [123, 50], [170, 35]],
        ],
        [
          [[81, 169], [44, 151], [39, 122], [54, 99]],
          [[54, 99], [77, 69], [118, 48], [170, 35]],
        ]
      ),
      ghostGlow: buildRibbonTable(
        [
          [[134, 152], [130, 153], [124, 152], [117, 150]],
          [[117, 150], [96, 142], [87, 125], [94, 106]],
        ],
        [
          [[134, 152], [124, 152], [114, 148], [105, 141]],
          [[105, 141], [93, 132], [89, 119], [94, 106]],
        ]
      ),
      riderInnerRim: buildRibbonTable(
        [
          [[81, 169], [53, 152], [51, 126], [66, 102]],
          [[66, 102], [87, 73], [123, 50], [170, 35]],
        ],
        [
          [[81, 169], [56, 152], [54, 127], [68.5, 103.5]],
          [[68.5, 103.5], [89, 75], [124, 51], [170, 35]],
        ],
        64
      ),
      riderOuterEdge: buildRibbonTable(
        [
          [[41, 145], [33, 135], [32, 126], [32.5, 117]],
          [[32.5, 117], [33, 83], [69, 51], [168, 35.5]],
        ],
        [
          [[41, 145], [34.5, 131], [33.5, 115], [39, 102]],
          [[39, 102], [53, 71], [94, 48], [168, 35.5]],
        ],
        64
      ),
      slipInner: buildRibbonTable(
        [[[25.5, 107], [28, 80], [50, 56], [103, 42]]],
        [[[26.5, 107], [31, 82], [54, 60], [103, 42]]]
      ),
      slipOuter: buildRibbonTable(
        [[[35, 73], [46, 59], [61, 50], [74, 46]]],
        [[[36, 74], [46, 61], [60, 52], [74, 46]]]
      ),
    };
    return tablesCache;
  }

  function svgEl(tag, attrs, parent) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        el.setAttribute(k, String(v));
      }
    }
    if (parent) parent.appendChild(el);
    return el;
  }

  function addLinearGradient(defs, id, x1, y1, x2, y2, stops) {
    const grad = svgEl(
      'linearGradient',
      { id, x1, y1, x2, y2, gradientUnits: 'userSpaceOnUse' },
      defs
    );
    for (const s of stops) {
      const attrs = { offset: s.offset, 'stop-color': s.color };
      if (s.opacity !== undefined) attrs['stop-opacity'] = s.opacity;
      svgEl('stop', attrs, grad);
    }
    return grad;
  }

  function addRadialBloom(defs, id, color) {
    const grad = svgEl('radialGradient', { id, cx: '50%', cy: '50%', r: '50%' }, defs);
    const s0 = svgEl('stop', { offset: '0', 'stop-color': color, 'stop-opacity': '0' }, grad);
    const s1 = svgEl('stop', { offset: '0.45', 'stop-color': color, 'stop-opacity': '0' }, grad);
    svgEl('stop', { offset: '0.82', 'stop-color': color, 'stop-opacity': '0' }, grad);
    svgEl('stop', { offset: '1', 'stop-color': color, 'stop-opacity': '0' }, grad);
    return [s0, s1];
  }

  function setVisiblePath(el, d) {
    if (d) {
      el.setAttribute('d', d);
      el.style.display = '';
    } else {
      el.style.display = 'none';
    }
  }

  let instanceCounter = 0;

  function mountMark(host) {
    const idPrefix = `om${++instanceCounter}`;
    const size = Number(host.dataset.size) || 40;
    const animated = host.dataset.animated === 'true';
    const startDelayMs = Number(host.dataset.delay) || 0;
    const renderSlipstream = host.dataset.slipstream !== 'false' && size >= 28;
    const renderBloom = host.dataset.bloom !== 'false' && size >= 40;

    const ids = {
      ghostBase: `${idPrefix}-gb`,
      ghostBevel: `${idPrefix}-gv`,
      ghostGlow: `${idPrefix}-gg`,
      riderBase: `${idPrefix}-rb`,
      riderBevel: `${idPrefix}-rv`,
      streak: `${idPrefix}-st`,
      emBloom: `${idPrefix}-eb`,
      amBloom: `${idPrefix}-ab`,
    };

    const svg = svgEl('svg', {
      width: size,
      height: size,
      viewBox: VIEWBOX,
      fill: 'none',
      'aria-hidden': 'true',
      focusable: 'false',
    });
    svg.style.overflow = 'visible';
    svg.style.display = 'block';

    const defs = svgEl('defs', null, svg);

    addLinearGradient(defs, ids.ghostBase, 72, 88, 148, 164, [
      { offset: 0, color: '#F59E0B' },
      { offset: 0.52, color: '#D97706' },
      { offset: 1, color: '#B45309' },
    ]);
    addLinearGradient(defs, ids.ghostBevel, 88, 84, 142, 156, [
      { offset: 0, color: '#FEF08A' },
      { offset: 0.45, color: '#FBBF24' },
      { offset: 1, color: '#F59E0B' },
    ]);
    addLinearGradient(defs, ids.ghostGlow, 92, 106, 132, 152, [
      { offset: 0, color: '#F59E0B', opacity: 0.06 },
      { offset: 0.55, color: '#FEF08A', opacity: 0.92 },
      { offset: 1, color: '#F59E0B', opacity: 0.05 },
    ]);
    addLinearGradient(defs, ids.riderBase, 50, 158, 158, 38, [
      { offset: 0, color: '#065F46' },
      { offset: 0.48, color: '#0F766E' },
      { offset: 1, color: '#14B8A6' },
    ]);
    addLinearGradient(defs, ids.riderBevel, 34, 142, 166, 35, [
      { offset: 0, color: '#059669' },
      { offset: 0.38, color: '#10E59A' },
      { offset: 0.72, color: '#5EEAD4' },
      { offset: 1, color: '#99F6E4' },
    ]);
    addLinearGradient(defs, ids.streak, 25, 110, 103, 42, [
      { offset: 0, color: '#0EA5E9', opacity: 0.16 },
      { offset: 0.5, color: '#38BDF8', opacity: 0.88 },
      { offset: 1, color: '#67E8F9', opacity: 0.28 },
    ]);

    let emBloomStops = null;
    let amBloomStops = null;
    if (renderBloom) {
      emBloomStops = addRadialBloom(defs, ids.emBloom, '#10E59A');
      amBloomStops = addRadialBloom(defs, ids.amBloom, '#FFB020');
      svgEl('circle', { cx: 82, cy: 98, r: 92, fill: `url(#${ids.emBloom})` }, svg);
      svgEl('circle', { cx: 108, cy: 130, r: 80, fill: `url(#${ids.amBloom})` }, svg);
    }

    const ghostGroup = svgEl('g', null, svg);
    const ghostBody = svgEl('path', { fill: `url(#${ids.ghostBase})` }, ghostGroup);
    const ghostSlope = svgEl('path', { fill: `url(#${ids.ghostBevel})` }, ghostGroup);
    const ghostGlow = svgEl('path', { fill: `url(#${ids.ghostGlow})` }, ghostGroup);
    const ghostTrail = svgEl(
      'path',
      { stroke: '#FEF08A', 'stroke-width': 2.2, 'stroke-linecap': 'round' },
      ghostGroup
    );
    const ghostHalo = svgEl('circle', { r: 4.2, fill: '#FEF08A' }, ghostGroup);
    const ghostCore = svgEl('circle', { r: 2.0, fill: '#FFFBEB' }, ghostGroup);

    const riderGroup = svgEl('g', null, svg);
    const riderBody = svgEl('path', { fill: `url(#${ids.riderBase})` }, riderGroup);
    const riderSlope = svgEl('path', { fill: `url(#${ids.riderBevel})` }, riderGroup);
    const riderOuterEdge = svgEl(
      'path',
      { fill: '#CFFAFE', 'fill-opacity': 0.46 },
      riderGroup
    );
    const riderInnerRim = svgEl(
      'path',
      { fill: '#5EEAD4', 'fill-opacity': 0.44 },
      riderGroup
    );
    const riderTrail = svgEl(
      'path',
      { stroke: '#ECFEFF', 'stroke-width': 2.8, 'stroke-linecap': 'round' },
      riderGroup
    );
    const riderHalo = svgEl('circle', { r: 5.8, fill: '#67E8F9' }, riderGroup);
    const riderCore = svgEl('circle', { r: 2.4, fill: '#ECFEFF' }, riderGroup);

    let slipInner = null;
    let slipOuter = null;
    if (renderSlipstream) {
      const slipGroup = svgEl('g', null, svg);
      slipInner = svgEl('path', { fill: `url(#${ids.streak})` }, slipGroup);
      slipOuter = svgEl(
        'path',
        { fill: `url(#${ids.streak})`, 'fill-opacity': 0.86 },
        slipGroup
      );
    }

    const sparkGroup = svgEl('g', null, svg);
    const sparkRing = svgEl(
      'circle',
      { cx: TIP[0], cy: TIP[1], stroke: '#67E8F9', 'stroke-width': 1.6 },
      sparkGroup
    );
    const sparkStarGroup = svgEl('g', null, sparkGroup);
    svgEl(
      'path',
      {
        d: 'M 0 -14 L 2.2 -2.2 L 14 0 L 2.2 2.2 L 0 14 L -2.2 2.2 L -14 0 L -2.2 -2.2 Z',
        fill: '#ECFEFF',
        'fill-opacity': 0.95,
      },
      sparkStarGroup
    );

    function render(t) {
      const isSettled = t >= 0.999;
      const tables = isSettled ? null : getTables();

      const ghostP = easeOutBalanced(phase(t, 0.0, 0.56));
      const ghostDone = isSettled || ghostP >= 0.998;
      const ghostGlowP = easeOutCubic(phase(t, 0.18, 0.58));
      const ghostGlowDone = isSettled || ghostGlowP >= 0.998;
      const ghostDyn =
        !ghostDone && ghostP > 0.02
          ? buildGrowingBlade(tables.ghost, ghostP, 'inner')
          : null;
      const ghostGlowDyn =
        !ghostGlowDone && ghostGlowP > 0.03
          ? buildGrowingRibbon(tables.ghostGlow, ghostGlowP)
          : null;
      const ghostTipOpacity =
        !ghostDone && ghostP > 0.04 && ghostP < 0.96
          ? Math.sin(phase(ghostP, 0.04, 0.96) * Math.PI)
          : 0;

      if (ghostDone) {
        setVisiblePath(ghostBody, PATHS.ghostBody);
        setVisiblePath(ghostSlope, PATHS.ghostInnerSlope);
        setVisiblePath(ghostGlow, ghostGlowDone ? PATHS.ghostInnerGlow : ghostGlowDyn);
        ghostTrail.style.display = 'none';
        ghostHalo.style.display = 'none';
        ghostCore.style.display = 'none';
      } else if (ghostDyn) {
        setVisiblePath(ghostBody, ghostDyn.bodyPath);
        setVisiblePath(ghostSlope, ghostDyn.slopePath);
        setVisiblePath(ghostGlow, ghostGlowDone ? PATHS.ghostInnerGlow : ghostGlowDyn);
        if (ghostTipOpacity > 0.02) {
          setVisiblePath(ghostTrail, ghostDyn.trailPath);
          ghostTrail.setAttribute('stroke-opacity', (ghostTipOpacity * 0.72).toFixed(3));
          ghostHalo.setAttribute('cx', ghostDyn.tipPt[0].toFixed(1));
          ghostHalo.setAttribute('cy', ghostDyn.tipPt[1].toFixed(1));
          ghostHalo.setAttribute('fill-opacity', (ghostTipOpacity * 0.45).toFixed(3));
          ghostHalo.style.display = '';
          ghostCore.setAttribute('cx', ghostDyn.tipPt[0].toFixed(1));
          ghostCore.setAttribute('cy', ghostDyn.tipPt[1].toFixed(1));
          ghostCore.setAttribute('fill-opacity', (ghostTipOpacity * 0.9).toFixed(3));
          ghostCore.style.display = '';
        } else {
          ghostTrail.style.display = 'none';
          ghostHalo.style.display = 'none';
          ghostCore.style.display = 'none';
        }
      } else {
        ghostBody.style.display = 'none';
        ghostSlope.style.display = 'none';
        ghostGlow.style.display = 'none';
        ghostTrail.style.display = 'none';
        ghostHalo.style.display = 'none';
        ghostCore.style.display = 'none';
      }

      const riderP = easeInOutQuad(phase(t, 0.14, 0.72));
      const riderDone = isSettled || riderP >= 0.998;
      const riderEdgeP = clamp01((riderP - 0.14) / 0.86);
      const riderEdgeDone = isSettled || riderEdgeP >= 0.998;
      const riderDyn =
        !riderDone && riderP > 0.02
          ? buildGrowingBlade(tables.rider, riderP, 'outer')
          : null;
      const riderInnerRimDyn =
        !riderEdgeDone && riderEdgeP > 0.03
          ? buildGrowingRibbon(tables.riderInnerRim, riderEdgeP)
          : null;
      const riderOuterEdgeDyn =
        !riderEdgeDone && riderEdgeP > 0.03
          ? buildGrowingRibbon(tables.riderOuterEdge, riderEdgeP)
          : null;
      const riderTipOpacity =
        !riderDone && riderP > 0.04 && riderP < 0.96
          ? Math.sin(phase(riderP, 0.04, 0.96) * Math.PI)
          : 0;

      if (riderDone) {
        setVisiblePath(riderBody, PATHS.riderBody);
        setVisiblePath(riderSlope, PATHS.riderRidgeLeft);
        setVisiblePath(riderOuterEdge, PATHS.riderOuterEdge);
        setVisiblePath(riderInnerRim, PATHS.riderInnerRim);
        riderTrail.style.display = 'none';
        riderHalo.style.display = 'none';
        riderCore.style.display = 'none';
      } else if (riderDyn) {
        setVisiblePath(riderBody, riderDyn.bodyPath);
        setVisiblePath(riderSlope, riderDyn.slopePath);
        setVisiblePath(
          riderOuterEdge,
          riderEdgeDone ? PATHS.riderOuterEdge : riderOuterEdgeDyn
        );
        setVisiblePath(
          riderInnerRim,
          riderEdgeDone ? PATHS.riderInnerRim : riderInnerRimDyn
        );
        if (riderTipOpacity > 0.02) {
          setVisiblePath(riderTrail, riderDyn.trailPath);
          riderTrail.setAttribute('stroke-opacity', (riderTipOpacity * 0.8).toFixed(3));
          riderHalo.setAttribute('cx', riderDyn.tipPt[0].toFixed(1));
          riderHalo.setAttribute('cy', riderDyn.tipPt[1].toFixed(1));
          riderHalo.setAttribute('fill-opacity', (riderTipOpacity * 0.42).toFixed(3));
          riderHalo.style.display = '';
          riderCore.setAttribute('cx', riderDyn.tipPt[0].toFixed(1));
          riderCore.setAttribute('cy', riderDyn.tipPt[1].toFixed(1));
          riderCore.setAttribute('fill-opacity', (riderTipOpacity * 0.96).toFixed(3));
          riderCore.style.display = '';
        } else {
          riderTrail.style.display = 'none';
          riderHalo.style.display = 'none';
          riderCore.style.display = 'none';
        }
      } else {
        riderBody.style.display = 'none';
        riderSlope.style.display = 'none';
        riderOuterEdge.style.display = 'none';
        riderInnerRim.style.display = 'none';
        riderTrail.style.display = 'none';
        riderHalo.style.display = 'none';
        riderCore.style.display = 'none';
      }

      if (renderSlipstream) {
        const slipP = easeOutCubic(phase(t, 0.5, 0.84));
        const slipInnerDone = isSettled || slipP >= 0.998;
        const slipOuterP = clamp01((slipP - 0.14) / 0.86);
        const slipOuterDone = isSettled || slipOuterP >= 0.998;
        setVisiblePath(
          slipInner,
          slipInnerDone
            ? PATHS.slipstreamInner
            : slipP > 0.03
              ? buildGrowingRibbon(tables.slipInner, slipP)
              : null
        );
        setVisiblePath(
          slipOuter,
          slipOuterDone
            ? PATHS.slipstreamOuter
            : slipOuterP > 0.03
              ? buildGrowingRibbon(tables.slipOuter, slipOuterP)
              : null
        );
      }

      if (renderBloom) {
        const emBloom =
          0.14 * riderP + Math.sin(phase(t, 0.28, 0.88) * Math.PI) * 0.14;
        const amBloom =
          0.12 * ghostP + Math.sin(phase(t, 0.02, 0.56) * Math.PI) * 0.14;
        emBloomStops[0].setAttribute('stop-opacity', emBloom.toFixed(3));
        emBloomStops[1].setAttribute('stop-opacity', (emBloom * 0.35).toFixed(3));
        amBloomStops[0].setAttribute('stop-opacity', amBloom.toFixed(3));
        amBloomStops[1].setAttribute('stop-opacity', (amBloom * 0.35).toFixed(3));
      }

      const sparkP = phase(t, 0.68, 0.98);
      const sparkActive = !isSettled && sparkP > 0 && sparkP < 1;
      if (sparkActive) {
        const sparkScale =
          sparkP < 0.3
            ? easeOutExpo(sparkP / 0.3)
            : 1 - easeInOutCubic((sparkP - 0.3) / 0.7);
        const sparkRingR = 2 + easeOutExpo(sparkP) * 18;
        const sparkRingOpacity = (1 - sparkP) * 0.85;
        sparkRing.setAttribute('r', sparkRingR.toFixed(2));
        sparkRing.setAttribute('stroke-opacity', sparkRingOpacity.toFixed(3));
        sparkStarGroup.setAttribute(
          'transform',
          `translate(${TIP[0]} ${TIP[1]}) rotate(${(sparkP * 38).toFixed(1)}) scale(${sparkScale.toFixed(3)})`
        );
        sparkGroup.style.display = '';
      } else {
        sparkGroup.style.display = 'none';
      }
    }

    host.textContent = '';
    host.appendChild(svg);

    let rafId = null;
    let delayTimer = null;
    let playing = false;

    const prefersReducedMotion = () =>
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function play(delay) {
      if (prefersReducedMotion()) {
        render(1);
        return;
      }
      if (delayTimer !== null) {
        clearTimeout(delayTimer);
        delayTimer = null;
      }
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      playing = true;
      render(0);

      const startLoop = () => {
        delayTimer = null;
        const startedAt = performance.now();
        const tick = (now) => {
          const next = clamp01((now - startedAt) / ANIM_DURATION_MS);
          render(next);
          if (next < 1) {
            rafId = requestAnimationFrame(tick);
          } else {
            rafId = null;
            playing = false;
          }
        };
        rafId = requestAnimationFrame(tick);
      };

      if (delay > 0) {
        delayTimer = setTimeout(startLoop, delay);
      } else {
        startLoop();
      }
    }

    if (animated) {
      play(startDelayMs);
      const trigger = host.closest('a, button') || host;
      trigger.addEventListener('mouseenter', () => {
        if (!playing) play(0);
      });
    } else {
      render(1);
    }
  }

  function init() {
    const hosts = document.querySelectorAll('[data-outsplit-mark]');
    for (const host of hosts) {
      mountMark(host);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();

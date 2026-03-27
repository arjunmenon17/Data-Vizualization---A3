/* ═══════════════════════════════════════════════════════════════════════════
   Can You Hear History? — main.js
   Full D3 v7 interactive visualization
   ═══════════════════════════════════════════════════════════════════════════ */

/* ── SECTION 1: CONSTANTS & CONFIG ──────────────────────────────────────────── */

const FEATURES = {
  valence: {
    label: 'Valence',
    sublabel: 'mood',
    color: '#fbbf24',
    col: 'valence_smooth',
    rawCol: 'valence'
  },
  energy: {
    label: 'Energy',
    sublabel: 'intensity',
    color: '#f87171',
    col: 'energy_smooth',
    rawCol: 'energy'
  },
  acousticness: {
    label: 'Acousticness',
    sublabel: 'acoustic vs electric',
    color: '#2dd4bf',
    col: 'acousticness_smooth',
    rawCol: 'acousticness'
  },
  danceability: {
    label: 'Danceability',
    sublabel: 'rhythm suitability',
    color: '#a78bfa',
    col: 'danceability_smooth',
    rawCol: 'danceability'
  }
};

const ANNOTATIONS = [
  {
    id: 'great-depression',
    year: 1929, endYear: 1933,
    type: 'economic',
    color: '#fbbf24',
    shortLabel: "'29 Crash",
    story: {
      era: '1929 – 1933',
      title: 'The Great Depression',
      text: 'When the stock market crashed in October 1929, music turned inward. Valence drops to its lowest pre-war levels while acousticness holds near 95% — these are quiet, acoustic ballads and blues records. The Great American Songbook emerged as escapism. Songs like "Brother, Can You Spare a Dime?" captured a nation in pain.',
      stats: 'Valence 1929: 0.65 → 1933: 0.56\nAcousticness: ~95%\nTracks: ~1,100/yr'
    }
  },
  {
    id: 'wwii',
    year: 1939, endYear: 1945,
    type: 'war',
    color: '#f87171',
    shortLabel: 'WWII',
    story: {
      era: '1939 – 1945',
      title: 'World War II',
      text: 'The data captures WWII with striking clarity: valence plummets to its all-time low of 0.48 in 1942 — measurable sadness embedded in popular music. Energy remains low at 0.25; these are mostly quiet, acoustic recordings. The post-war emotional recovery took until 1950 for valence to return to pre-war levels.',
      stats: 'Valence nadir 1942: 0.481\nEnergy: ~0.25 (lowest century)\nAcousticness: ~88%'
    }
  },
  {
    id: 'rock-roll',
    year: 1955, endYear: 1960,
    type: 'cultural',
    color: '#a78bfa',
    shortLabel: "Rock 'n' Roll",
    story: {
      era: '1955 – 1960',
      title: 'The Rock & Roll Revolution',
      text: 'Elvis, Chuck Berry, Little Richard. Energy climbs from 0.29 toward 0.35 — the first measurable electric acceleration in 100 years of data. Acousticness begins its long descent from 86% to 75% in just five years. Valence recovers post-WWII, reflecting teenage optimism and a new cultural energy that terrified parents everywhere.',
      stats: 'Energy: +0.04 in 5 years\nAcousticness: -11%\nValence recovering: ~0.55'
    }
  },
  {
    id: 'psychedelic',
    year: 1967, endYear: 1970,
    type: 'cultural',
    color: '#a78bfa',
    shortLabel: 'Summer of Love',
    story: {
      era: '1967 – 1970',
      title: 'Psychedelic Era & Counterculture',
      text: "Woodstock, Vietnam protests, the Beatles' Sgt. Pepper. Acousticness crashes from 66% to 54% as electric guitars go psychedelic. The Moog synthesizer enters studios. Energy rises steadily through 0.44+. Despite the era's social upheaval, valence holds moderate at 0.57 — this is music of complex emotion, not simple sadness.",
      stats: 'Acousticness: 66% → 54%\nEnergy: rising past 0.44\nElectric guitar dominates'
    }
  },
  {
    id: 'disco',
    year: 1976, endYear: 1980,
    type: 'cultural',
    color: '#a78bfa',
    shortLabel: 'Disco',
    story: {
      era: '1976 – 1980',
      title: 'Disco & The Dancefloor',
      text: '1979 is the single happiest year in 100 years of data: valence peaks at 0.611, danceability crests at 0.564, tempo accelerates past 118 BPM. The Bee Gees, Donna Summer, Chic — music engineered for joy. Acousticness drops below 50% for the first time ever. The dancefloor becomes America\'s collective therapy.',
      stats: 'Valence peak 1979: 0.611 (century high)\nDanceability: 0.564\nAcousticness: <50% first time'
    }
  },
  {
    id: 'synth-pop',
    year: 1983, endYear: 1989,
    type: 'tech',
    color: '#2dd4bf',
    shortLabel: 'MTV / Synth',
    story: {
      era: '1983 – 1989',
      title: 'Synth-Pop, MTV & The Loudness War',
      text: "The most dramatic technological shift in the data: acousticness continues its freefall from 42% to 37%. The MIDI synthesizer and drum machine replaced acoustic instruments entirely. MTV's visual culture reshaped what music needed to be. Average loudness begins climbing — the Loudness War has begun, and it won't end until streaming normalizes levels in the 2010s.",
      stats: 'Acousticness: 42% → 37%\nLoudness: rising\nSynth replaces acoustic'
    }
  },
  {
    id: 'grunge',
    year: 1991, endYear: 1995,
    type: 'cultural',
    color: '#a78bfa',
    shortLabel: 'Grunge / Hip-Hop',
    story: {
      era: '1991 – 1995',
      title: 'Grunge & Hip-Hop Dominance',
      text: "Nevermind landed in September 1991. Speechiness rises as hip-hop's dense lyricism enters the mainstream. Valence stays suppressed (~0.57) while energy holds high at 0.54+. Two opposite genres — loud/angsty grunge and sample-heavy rap — both resist the manufactured cheerfulness of 80s pop. The data captures their shared authenticity.",
      stats: 'Speechiness: rising\nEnergy: sustained 0.54+\nValence: subdued'
    }
  },
  {
    id: 'financial-crisis',
    year: 2008, endYear: 2010,
    type: 'economic',
    color: '#fbbf24',
    shortLabel: "'08 Crash",
    story: {
      era: '2008 – 2010',
      title: 'The 2008 Financial Crisis',
      text: "Subtle but measurable: valence begins its final decade-long decline around 2008. Energy continues climbing (0.66) while valence trends downward. The streaming era hasn't yet transformed music distribution — iTunes is the dominant model. Danceability holds steady as pre-EDM genres prepare to explode. The economy collapses; the dancefloor stays open.",
      stats: 'Valence: decline begins\nEnergy: 0.66\nPre-streaming transition'
    }
  },
  {
    id: 'streaming',
    year: 2012, endYear: 2019,
    type: 'tech',
    color: '#2dd4bf',
    shortLabel: 'Streaming Age',
    story: {
      era: '2012 – 2019',
      title: 'The Streaming & Sad Pop Era',
      text: "The most striking recent trend: valence collapses from 0.55 (2012) to 0.483 (2018) — the lowest since WWII. Paradoxically, danceability rises to an all-time high of 0.634 (trap, EDM, reggaeton). Acousticness hits its century floor at 27.8%. The algorithm rewards emotionally complex music. Billie Eilish, Post Malone, and lo-fi hip-hop define a generation.",
      stats: 'Valence 2018: 0.483 (lowest since 1946)\nDanceability: all-time high\nAcousticness: 27.8% floor'
    }
  },
  {
    id: 'covid',
    year: 2020, endYear: 2020,
    type: 'economic',
    color: '#f87171',
    shortLabel: 'COVID-19',
    story: {
      era: '2020',
      title: 'COVID-19 & Bedroom Pop',
      text: "The final year in the dataset sees 13,937 tracks — the most of any year — as pandemic-era bedroom production exploded. Valence slightly recovers to 0.502 (isolation breeds reflection, not despair). Danceability hits its all-time peak at 0.657. Acousticness continues falling to 0.272. The world locked down; music kept moving.",
      stats: 'Most tracks ever: 13,937\nDanceability peak: 0.657\nAcousticness floor: 0.272'
    }
  }
];

const MARGINS = {
  timeline: { top: 28, right: 28, bottom: 44, left: 52 },
  overview:  { top: 8,  right: 28, bottom: 22, left: 52 },
  scatter:   { top: 20, right: 32, bottom: 40, left: 56 }
};

const YEAR_MIN = 1922;
const YEAR_MAX = 2020;

/* ── SECTION 2: MUTABLE STATE ───────────────────────────────────────────────── */

const state = {
  activeFeatures: new Set(['valence', 'energy', 'acousticness']),
  brushExtent: null,
  isPlaying: false,
  playTimer: null,
  yearlyData: null,
  tracksData: null,
  // D3 objects
  brush: null,
  brushSel: null,
  xOverview: null,
  xMain: null,
  yMain: null,
  // SVG groups
  timelineG: null,
  overviewG: null,
  scatterG: null,
  // Generators (rebuilt on resize)
  lineGen: null,
  areaGen: null
};

/* ── SECTION 3: SCALE HELPERS ───────────────────────────────────────────────── */

// Color for scatter dots: viridis (dark purple=old, yellow=new)
// Skip the near-black start of viridis (0–15%) so early-year dots are
// indigo/blue instead of near-invisible dark purple on the dark background.
const scatterColor = d3.scaleSequential()
  .domain([YEAR_MIN, YEAR_MAX])
  .interpolator(t => d3.interpolateViridis(0.15 + t * 0.75));

function getContainerSize(id) {
  const el = document.getElementById(id);
  return { w: el.clientWidth, h: el.clientHeight };
}

/* ── SECTION 4: TIMELINE CHART ──────────────────────────────────────────────── */

function buildTimeline(yearlyData) {
  const container = document.getElementById('timeline-chart');
  const { w, h } = getContainerSize('timeline-chart');
  const M = MARGINS.timeline;
  const iW = w - M.left - M.right;
  const iH = h - M.top - M.bottom;

  const svg = d3.select(container).append('svg')
    .attr('width', w).attr('height', h)
    .attr('id', 'timeline-svg');

  // Clip path
  svg.append('defs').append('clipPath').attr('id', 'tl-clip')
    .append('rect').attr('width', iW).attr('height', iH + 4).attr('y', -2);

  const g = svg.append('g')
    .attr('id', 'timeline-g')
    .attr('transform', `translate(${M.left},${M.top})`);
  state.timelineG = g;

  // Scales
  const xMain = d3.scaleLinear().domain([YEAR_MIN, YEAR_MAX]).range([0, iW]);
  const yMain  = d3.scaleLinear().domain([0, 1]).range([iH, 0]);
  state.xMain = xMain;
  state.yMain  = yMain;

  // Line / area generators
  state.lineGen = (col) => d3.line()
    .x(d => xMain(+d.year))
    .y(d => yMain(+d[col]))
    .curve(d3.curveCatmullRom.alpha(0.5))
    .defined(d => !isNaN(+d[col]));

  state.areaGen = (col) => d3.area()
    .x(d  => xMain(+d.year))
    .y0(iH)
    .y1(d => yMain(+d[col]))
    .curve(d3.curveCatmullRom.alpha(0.5))
    .defined(d => !isNaN(+d[col]));

  // Horizontal grid lines
  const gridG = g.append('g').attr('class', 'grid');
  [0, 0.25, 0.5, 0.75, 1.0].forEach(v => {
    gridG.append('line')
      .attr('class', 'grid-line')
      .attr('x1', 0).attr('x2', iW)
      .attr('y1', yMain(v)).attr('y2', yMain(v));
  });

  // Y-axis labels (0%, 50%, 100% on left)
  [0, 0.5, 1.0].forEach(v => {
    g.append('text').attr('class', 'y-axis-label')
      .attr('x', -8).attr('y', yMain(v) + 4)
      .attr('text-anchor', 'end')
      .text(v === 0 ? '0%' : v === 0.5 ? '50%' : '100%');
  });

  // "Feature Score" rotated label
  g.append('text').attr('class', 'y-axis-label')
    .attr('transform', `rotate(-90)`)
    .attr('x', -iH / 2).attr('y', -44)
    .attr('text-anchor', 'middle')
    .text('Feature Score');

  // Annotation bands (drawn before lines so lines overlay them)
  const annG = g.append('g').attr('class', 'annotations').attr('clip-path', 'url(#tl-clip)');
  drawAnnotationBands(annG, xMain, yMain, iH);

  // Areas + Lines group (with clip)
  const linesG = g.append('g').attr('class', 'lines-group').attr('clip-path', 'url(#tl-clip)');

  Object.entries(FEATURES).forEach(([key, feat]) => {
    // Area
    linesG.append('path')
      .datum(yearlyData)
      .attr('class', `feature-area area-${key}`)
      .attr('d', state.areaGen(feat.col))
      .attr('opacity', state.activeFeatures.has(key) ? 1 : 0);

    // Line
    const path = linesG.append('path')
      .datum(yearlyData)
      .attr('class', `feature-line line-${key}`)
      .attr('d', state.lineGen(feat.col))
      .attr('opacity', state.activeFeatures.has(key) ? 1 : 0);

    // Animate on-draw for initially visible lines
    if (state.activeFeatures.has(key)) {
      const len = path.node().getTotalLength();
      path
        .attr('stroke-dasharray', `${len} ${len}`)
        .attr('stroke-dashoffset', len)
        .transition().duration(1800).ease(d3.easeCubicOut)
        .attr('stroke-dashoffset', 0)
        .on('end', () => path.attr('stroke-dasharray', null));
    }
  });

  // X axis
  g.append('g').attr('class', 'axis x-axis')
    .attr('transform', `translate(0,${iH})`)
    .call(d3.axisBottom(xMain)
      .tickFormat(d3.format('d'))
      .ticks(10)
      .tickSize(4));

  // Cursor hover overlay
  buildCursorOverlay(g, yearlyData, xMain, yMain, iW, iH);
}

function drawAnnotationBands(g, xMain, yMain, iH) {
  const typeOpacity = { economic: 0.06, war: 0.07, cultural: 0.05, tech: 0.05 };

  ANNOTATIONS.forEach(ann => {
    const x1 = xMain(ann.year);
    const x2 = ann.endYear > ann.year ? xMain(ann.endYear) : x1 + 3;
    const bw  = Math.max(x2 - x1, 3);

    // Shaded band
    g.append('rect')
      .attr('class', `ann-band band-${ann.id}`)
      .attr('x', x1).attr('y', 0)
      .attr('width', bw).attr('height', iH)
      .attr('fill', ann.color)
      .attr('fill-opacity', typeOpacity[ann.type])
      .on('click', () => handleAnnotationClick(ann));

    // Dashed vertical line at start year
    g.append('line')
      .attr('class', `ann-vline vline-${ann.id}`)
      .attr('x1', x1).attr('x2', x1)
      .attr('y1', 0).attr('y2', iH)
      .attr('stroke', ann.color)
      .attr('opacity', 0.4);

    // Label (rotated, at top)
    g.append('text')
      .attr('class', `ann-label label-${ann.id}`)
      .attr('x', x1 + 4).attr('y', 12)
      .attr('fill', ann.color)
      .attr('opacity', 0.7)
      .text(ann.shortLabel)
      .on('click', () => handleAnnotationClick(ann));
  });
}

function buildCursorOverlay(g, yearlyData, xMain, yMain, iW, iH) {
  const cursorLine = g.append('line')
    .attr('class', 'cursor-line')
    .attr('y1', 0).attr('y2', iH)
    .attr('opacity', 0)
    .attr('pointer-events', 'none');

  const cursorYear = g.append('text')
    .attr('class', 'cursor-label')
    .attr('y', -8).attr('text-anchor', 'middle')
    .attr('font-size', '11px')
    .attr('pointer-events', 'none');

  // One dot per feature
  const dotsG = g.append('g').attr('class', 'cursor-dots').attr('pointer-events', 'none');
  const dots = {};
  Object.entries(FEATURES).forEach(([key, feat]) => {
    dots[key] = dotsG.append('circle')
      .attr('class', 'cursor-dot')
      .attr('r', 4)
      .attr('fill', feat.color)
      .attr('stroke', '#0a0a0f')
      .attr('stroke-width', 2)
      .attr('opacity', 0);
  });

  const tt = document.getElementById('tooltip');

  // Invisible rect for mouse events
  g.append('rect')
    .attr('width', iW).attr('height', iH)
    .attr('fill', 'transparent')
    .on('mousemove', (event) => {
      const [mx] = d3.pointer(event);
      const year = Math.round(xMain.invert(mx));
      if (year < YEAR_MIN || year > YEAR_MAX) return;

      cursorLine.attr('x1', mx).attr('x2', mx).attr('opacity', 1);
      cursorYear.attr('x', mx).text(year);

      const row = yearlyData.find(d => +d.year === year);
      if (!row) return;

      Object.entries(FEATURES).forEach(([key, feat]) => {
        const val = +row[feat.col];
        const visible = state.activeFeatures.has(key) && !isNaN(val);
        dots[key]
          .attr('cx', mx)
          .attr('cy', yMain(val))
          .attr('opacity', visible ? 1 : 0);
      });

      // Build tooltip showing all active feature values
      const activeRows = Object.entries(FEATURES)
        .filter(([key]) => state.activeFeatures.has(key))
        .map(([key, feat]) => {
          const val = +row[feat.col];
          const pct = Math.round(val * 100);
          return `<div class="tt-bar-row">
            <span class="tt-bar-label" style="color:${feat.color}">${feat.label}</span>
            <div class="tt-bar-track">
              <div class="tt-bar-fill" style="width:${pct}%;background:${feat.color}"></div>
            </div>
            <span class="tt-bar-val">${pct}%</span>
          </div>`;
        }).join('');

      document.getElementById('tooltip-track').textContent = String(year);
      document.getElementById('tooltip-artist').textContent = '';
      document.getElementById('tooltip-meta').textContent = '';
      document.getElementById('tooltip-bars').innerHTML = activeRows;
      tt.classList.remove('hidden');

      // Position tooltip to the right of cursor, flip left if near edge
      const ex = event.clientX, ey = event.clientY;
      const ttW = tt.offsetWidth || 220;
      const left = ex + 16 + ttW > window.innerWidth ? ex - ttW - 16 : ex + 16;
      tt.style.left = left + 'px';
      tt.style.top  = (ey - 20) + 'px';
    })
    .on('mouseleave', () => {
      cursorLine.attr('opacity', 0);
      cursorYear.text('');
      Object.values(dots).forEach(d => d.attr('opacity', 0));
      tt.classList.add('hidden');
    });
}

/* ── SECTION 5: OVERVIEW / BRUSH CHART ─────────────────────────────────────── */

function buildOverview(yearlyData) {
  const container = document.getElementById('overview-chart');
  const { w } = getContainerSize('overview-chart');
  const oH = 60;
  const M  = MARGINS.overview;
  const iW = w - M.left - M.right;
  const iH = oH;

  const svg = d3.select(container).append('svg')
    .attr('width', w).attr('height', oH + M.top + M.bottom)
    .attr('id', 'overview-svg');

  const g = svg.append('g')
    .attr('id', 'overview-g')
    .attr('transform', `translate(${M.left},${M.top})`);
  state.overviewG = g;

  const xOv = d3.scaleLinear().domain([YEAR_MIN, YEAR_MAX]).range([0, iW]);
  const yOv = d3.scaleLinear().domain([0, 1]).range([iH, 0]);
  state.xOverview = xOv;

  // Background fill
  g.append('rect')
    .attr('width', iW).attr('height', iH)
    .attr('fill', '#0d0d18')
    .attr('rx', 2);

  // Draw all feature lines faintly
  Object.entries(FEATURES).forEach(([key, feat]) => {
    const lineOv = d3.line()
      .x(d => xOv(+d.year))
      .y(d => yOv(+d[feat.col]))
      .curve(d3.curveCatmullRom.alpha(0.5))
      .defined(d => !isNaN(+d[feat.col]));

    g.append('path')
      .datum(yearlyData)
      .attr('fill', 'none')
      .attr('stroke', feat.color)
      .attr('stroke-width', 1)
      .attr('opacity', 0.25)
      .attr('d', lineOv);
  });

  // Annotation markers (small triangles at top of overview)
  const markerG = g.append('g').attr('class', 'ov-markers');
  ANNOTATIONS.forEach(ann => {
    const xPos = xOv(ann.year);
    markerG.append('polygon')
      .attr('class', 'ov-marker')
      .attr('points', `${xPos},${iH} ${xPos - 4},${iH + 8} ${xPos + 4},${iH + 8}`)
      .attr('fill', ann.color)
      .attr('opacity', 0.55)
      .on('click', () => handleAnnotationClick(ann))
      .append('title').text(ann.shortLabel);
  });

  // X axis
  g.append('g').attr('class', 'axis')
    .attr('transform', `translate(0,${iH})`)
    .call(d3.axisBottom(xOv)
      .tickFormat(d3.format('d'))
      .ticks(10)
      .tickSize(3));

  // D3 Brush
  const brush = d3.brushX()
    .extent([[0, 0], [iW, iH]])
    .on('brush', onBrush)
    .on('end', onBrushEnd);

  state.brush = brush;

  const brushSel = g.append('g')
    .attr('class', 'brush')
    .call(brush);

  state.brushSel = brushSel;

  // Style brush handles
  brushSel.selectAll('.handle')
    .attr('rx', 2);
}

function onBrush(event) {
  if (!event.selection) return;
  const [px0, px1] = event.selection;
  const xOv = state.xOverview;
  const y0 = Math.round(xOv.invert(px0));
  const y1 = Math.round(xOv.invert(px1));
  if (y0 === y1) return;

  state.brushExtent = [y0, y1];
  updateTimelineZoom(y0, y1);
  updateScatter(y0, y1);
  showDetailPanel(y0, y1);
}

function onBrushEnd(event) {
  if (!event.selection && !state.isPlaying) {
    // Reset
    state.brushExtent = null;
    resetTimelineZoom();
    hideDetailPanel();
  }
}

/* ── SECTION 6: TIMELINE ZOOM ───────────────────────────────────────────────── */

function updateTimelineZoom(y0, y1) {
  const { xMain, yMain, timelineG, lineGen, areaGen } = state;
  if (!xMain) return;

  xMain.domain([y0, y1]);

  // Update lines — also clear any leftover stroke-dash* from the draw-on animation
  Object.entries(FEATURES).forEach(([key, feat]) => {
    timelineG.select(`.line-${key}`)
      .interrupt()
      .attr('stroke-dasharray', null)
      .attr('stroke-dashoffset', null)
      .transition().duration(250).ease(d3.easeCubicOut)
      .attr('d', lineGen(feat.col)(state.yearlyData));

    timelineG.select(`.area-${key}`)
      .transition().duration(250).ease(d3.easeCubicOut)
      .attr('d', areaGen(feat.col)(state.yearlyData));
  });

  // Update x axis
  timelineG.select('.x-axis')
    .transition().duration(250)
    .call(d3.axisBottom(xMain).tickFormat(d3.format('d')).ticks(8).tickSize(4));

  // Update annotation band positions
  ANNOTATIONS.forEach(ann => {
    const x1 = xMain(ann.year);
    const x2 = ann.endYear > ann.year ? xMain(ann.endYear) : x1 + 3;

    timelineG.select(`.band-${ann.id}`)
      .attr('x', x1).attr('width', Math.max(x2 - x1, 3));
    timelineG.select(`.vline-${ann.id}`)
      .attr('x1', x1).attr('x2', x1);
    timelineG.select(`.label-${ann.id}`)
      .attr('x', x1 + 4);
  });
}

function resetTimelineZoom() {
  const { xMain } = state;
  xMain.domain([YEAR_MIN, YEAR_MAX]);
  updateTimelineZoom(YEAR_MIN, YEAR_MAX);
}

/* ── SECTION 7: SCATTER PLOT ────────────────────────────────────────────────── */

function buildScatter() {
  const container = document.getElementById('scatter-chart');
  const { w } = getContainerSize('scatter-chart');
  const rawH = getContainerSize('scatter-chart').h;
  const h = rawH < 20 ? 260 : rawH;
  const M  = MARGINS.scatter;
  const iW = w - M.left - M.right;
  const iH = h - M.top - M.bottom;

  const svg = d3.select(container).append('svg')
    .attr('width', w).attr('height', h)
    .attr('id', 'scatter-svg');

  const g = svg.append('g')
    .attr('id', 'scatter-g')
    .attr('transform', `translate(${M.left},${M.top})`);
  state.scatterG = g;

  const xSc = d3.scaleLinear().domain([0, 1]).range([0, iW]);
  const ySc = d3.scaleLinear().domain([0, 1]).range([iH, 0]);
  const rSc = d3.scaleSqrt().domain([0, 100]).range([2, 11]);

  state.xSc = xSc;
  state.ySc = ySc;
  state.rSc = rSc;
  state.scatterIW = iW;
  state.scatterIH = iH;

  // Subtle canvas background — differentiates scatter from page bg
  g.append('rect')
    .attr('width', iW).attr('height', iH)
    .attr('fill', '#100f1e').attr('rx', 4);

  // Grid
  const gridVals = [0.25, 0.5, 0.75];
  g.append('g').selectAll('line').data(gridVals).join('line')
    .attr('x1', d => xSc(d)).attr('x2', d => xSc(d))
    .attr('y1', 0).attr('y2', iH)
    .attr('stroke', '#1e1d30').attr('stroke-width', 1);
  g.append('g').selectAll('line').data(gridVals).join('line')
    .attr('x1', 0).attr('x2', iW)
    .attr('y1', d => ySc(d)).attr('y2', d => ySc(d))
    .attr('stroke', '#1e1d30').attr('stroke-width', 1);

  // Dots group — appended before labels so labels render on top
  g.append('g').attr('id', 'scatter-dots');

  // Axes
  g.append('g').attr('class', 'axis').attr('transform', `translate(0,${iH})`)
    .call(d3.axisBottom(xSc).ticks(5).tickFormat(d3.format('.0%')).tickSize(3));
  g.append('g').attr('class', 'axis')
    .call(d3.axisLeft(ySc).ticks(5).tickFormat(d3.format('.0%')).tickSize(3));


}

function updateScatter(y0, y1) {
  if (!state.scatterG) {
    buildScatter();
  }
  if (!state.scatterG) return;

  const { xSc, ySc, rSc, scatterG, tracksData } = state;
  const filtered = tracksData.filter(d => +d.year >= y0 && +d.year <= y1);

  // Limit to 600 dots for performance: take most popular
  const limited = filtered.sort((a, b) => +b.popularity - +a.popularity).slice(0, 600);

  const dots = scatterG.select('#scatter-dots')
    .selectAll('circle.scatter-dot')
    .data(limited, d => d.id);

  // EXIT
  dots.exit()
    .transition().duration(200).ease(d3.easeBackIn.overshoot(0.4))
    .attr('r', 0)
    .remove();

  // ENTER
  const entering = dots.enter().append('circle')
    .attr('class', 'scatter-dot')
    .attr('cx', d => xSc(+d.valence))
    .attr('cy', d => ySc(+d.energy))
    .attr('r', 0)
    .attr('fill', d => scatterColor(+d.year))
    .attr('fill-opacity', 0.78)
    .attr('stroke', 'rgba(0,0,0,0.3)')
    .attr('stroke-width', 0.5)
    .style('cursor', 'pointer')
    .on('mouseenter', showTooltip)
    .on('mouseleave', hideTooltip);

  entering.transition().duration(350).ease(d3.easeBackOut.overshoot(1.3))
    .attr('r', d => rSc(+d.popularity || 5));

  // UPDATE
  dots.transition().duration(300).ease(d3.easeCubicOut)
    .attr('cx', d => xSc(+d.valence))
    .attr('cy', d => ySc(+d.energy))
    .attr('r', d => rSc(+d.popularity || 5))
    .attr('fill', d => scatterColor(+d.year));
}

function showDetailPanel(y0, y1) {
  const section = document.getElementById('detail-section');
  section.classList.remove('hidden-detail');
  document.getElementById('detail-title').textContent =
    `${y0}–${y1}: Songs from this era`;
  document.getElementById('detail-subtitle').textContent =
    'Each dot = one of this era\'s most-played tracks — x-axis = mood, y-axis = intensity, color = year, size = popularity';
}

function hideDetailPanel() {
  document.getElementById('detail-title').innerHTML =
    '&#8592; Brush the timeline above to scatter its songs here';
  document.getElementById('detail-subtitle').textContent =
    'x-axis = mood · y-axis = intensity · color = year · size = popularity';
}

/* ── SECTION 8: TOOLTIP ─────────────────────────────────────────────────────── */

function showTooltip(event, track) {
  const tt = document.getElementById('tooltip');
  tt.classList.remove('hidden');

  document.getElementById('tooltip-track').textContent = track.name || 'Unknown Track';
  document.getElementById('tooltip-artist').textContent = track.artist || '';
  document.getElementById('tooltip-meta').textContent =
    `${track.year} · Popularity: ${track.popularity}`;

  const bars = [
    { label: 'Valence',       val: +track.valence,      color: '#f9c74f' },
    { label: 'Energy',        val: +track.energy,       color: '#f94144' },
    { label: 'Acousticness',  val: +track.acousticness, color: '#43aa8b' },
    { label: 'Danceability',  val: +track.danceability, color: '#9b5de5' }
  ].map(f => `
    <div class="tt-bar-row">
      <span class="tt-bar-label">${f.label}</span>
      <div class="tt-bar-track">
        <div class="tt-bar-fill" style="width:${(f.val * 100).toFixed(0)}%; background:${f.color}"></div>
      </div>
      <span class="tt-bar-val">${(f.val * 100).toFixed(0)}%</span>
    </div>`).join('');

  document.getElementById('tooltip-bars').innerHTML = bars;

  // Position
  const tw = 220, th = 140;
  const mx = event.clientX, my = event.clientY;
  const tx = mx + 14 + tw > window.innerWidth  ? mx - tw - 14 : mx + 14;
  const ty = my + 8  + th > window.innerHeight ? my - th - 8  : my + 8;

  tt.style.left = `${tx}px`;
  tt.style.top  = `${ty}px`;
}

function hideTooltip() {
  document.getElementById('tooltip').classList.add('hidden');
}

/* ── SECTION 9: FEATURE TOGGLES ─────────────────────────────────────────────── */

function initToggles() {
  document.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.feature;
      const nowActive = btn.classList.toggle('active');

      if (nowActive) {
        state.activeFeatures.add(key);
        // Draw-on animation
        const path = state.timelineG.select(`.line-${key}`);
        const area = state.timelineG.select(`.area-${key}`);
        path.attr('opacity', 1);
        const len = path.node().getTotalLength();
        path
          .attr('stroke-dasharray', `${len} ${len}`)
          .attr('stroke-dashoffset', len)
          .transition().duration(900).ease(d3.easeCubicOut)
          .attr('stroke-dashoffset', 0)
          .on('end', () => path.attr('stroke-dasharray', null));
        area.attr('opacity', 0)
          .transition().duration(600)
          .attr('opacity', 1);
      } else {
        state.activeFeatures.delete(key);
        state.timelineG.select(`.line-${key}`)
          .transition().duration(300)
          .attr('opacity', 0);
        state.timelineG.select(`.area-${key}`)
          .transition().duration(300)
          .attr('opacity', 0);
      }
    });
  });
}

/* ── SECTION 10: ANNOTATION CLICK ──────────────────────────────────────────── */

function handleAnnotationClick(ann) {
  // Move brush to this era
  const xOv = state.xOverview;
  const endYear = ann.endYear > ann.year ? ann.endYear : ann.year + 5;
  const px0 = xOv(ann.year);
  const px1 = xOv(Math.min(endYear, YEAR_MAX));

  state.brushSel
    .transition().duration(500).ease(d3.easeCubicInOut)
    .call(state.brush.move, [px0, px1]);

  // Show story card
  const card = document.getElementById('story-card');
  document.getElementById('story-era-tag').textContent = ann.story.era;
  document.getElementById('story-title').textContent   = ann.story.title;
  document.getElementById('story-text').textContent    = ann.story.text;
  document.getElementById('story-stats').textContent   = ann.story.stats;
  card.style.borderColor = ann.color + '55';
  card.classList.remove('hidden');

  // Pulse the clicked band
  d3.selectAll('.ann-band').attr('fill-opacity', 0.03);
  d3.select(`.band-${ann.id}`)
    .attr('fill-opacity', 0.18)
    .transition().delay(800).duration(800)
    .attr('fill-opacity', 0.06);
}

/* ── SECTION 11: STORY CARD CLOSE ──────────────────────────────────────────── */

function initStoryCard() {
  document.getElementById('story-close').addEventListener('click', () => {
    document.getElementById('story-card').classList.add('hidden');
    // Reset annotation bands
    d3.selectAll('.ann-band').attr('fill-opacity', null);
  });
}

/* ── SECTION 12: PLAY HISTORY ───────────────────────────────────────────────── */

function initPlayHistory() {
  const btn = document.getElementById('play-btn');
  const WINDOW_SIZE = 8;  // years in brush window
  const STEP_MS     = 350; // ms per year step
  let currentYear   = YEAR_MIN;

  btn.addEventListener('click', () => {
    if (state.isPlaying) {
      clearInterval(state.playTimer);
      state.isPlaying = false;
      btn.innerHTML = '<span id="play-icon">&#9654;</span> Play History';
      btn.classList.remove('playing');
      return;
    }

    state.isPlaying = true;
    btn.innerHTML = '<span id="play-icon">&#9646;&#9646;</span> Stop';
    btn.classList.add('playing');
    currentYear = YEAR_MIN;

    state.playTimer = setInterval(() => {
      if (currentYear > YEAR_MAX - WINDOW_SIZE) {
        clearInterval(state.playTimer);
        state.isPlaying = false;
        btn.innerHTML = '<span id="play-icon">&#9654;</span> Play History';
        btn.classList.remove('playing');
        return;
      }

      const endYear = Math.min(currentYear + WINDOW_SIZE, YEAR_MAX);
      const px0 = state.xOverview(currentYear);
      const px1 = state.xOverview(endYear);

      // Move brush (fires onBrush which updates everything)
      state.brushSel.call(state.brush.move, [px0, px1]);

      currentYear++;
    }, STEP_MS);
  });
}

/* ── SECTION 13: LOADING OVERLAY ────────────────────────────────────────────── */

function showLoading() {
  const div = document.createElement('div');
  div.id = 'loading-overlay';
  div.innerHTML = `
    <div class="loading-title">Can You Hear History?</div>
    <div class="loading-sub">Loading 580,000 songs...</div>
    <div class="loading-bar-track"><div class="loading-bar-fill"></div></div>
  `;
  document.body.appendChild(div);
}

function hideLoading() {
  const el = document.getElementById('loading-overlay');
  if (el) {
    el.classList.add('hidden');
    setTimeout(() => el.remove(), 500);
  }
}

/* ── SECTION 14: INIT ───────────────────────────────────────────────────────── */

showLoading();

Promise.all([
  d3.csv('data/yearly_averages.csv'),
  d3.csv('data/top_tracks.csv')
]).then(([yearlyData, tracksData]) => {
  state.yearlyData = yearlyData;
  state.tracksData = tracksData;

  // Build charts
  buildTimeline(yearlyData);
  buildOverview(yearlyData);
  // Scatter built lazily when first brush occurs

  // Interactions
  initToggles();
  initStoryCard();
  initPlayHistory();

  hideLoading();

  // Show a subtle intro hint after 2s
  setTimeout(() => {
    const hint = document.getElementById('overview-hint');
    if (hint) {
      hint.style.color = '#9b5de5';
      setTimeout(() => { hint.style.color = ''; }, 1500);
    }
  }, 2200);

}).catch(err => {
  hideLoading();
  console.error('Data load error:', err);
  document.getElementById('timeline-chart').innerHTML =
    `<p style="color:#f94144;padding:40px;font-family:Inter,sans-serif">
      Error loading data: ${err.message}<br>
      Make sure you've run <code>python preprocess.py</code> first,<br>
      and are serving the page via HTTP (not file://).
    </p>`;
});

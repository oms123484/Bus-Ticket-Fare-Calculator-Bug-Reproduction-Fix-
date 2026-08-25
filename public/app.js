// App State
let stopsData = [];
let lastCalculatedFixed = null;
let lastCalculatedBuggy = null;
let activeVisualMode = 'fixed'; // 'fixed' or 'buggy'

// SVG Circular Map Configuration
const SVG_CENTER = 250;
const SVG_RADIUS = 160;

// DOM Elements
const sourceInput = document.getElementById('source-input');
const destinationInput = document.getElementById('destination-input');
const calculatorForm = document.getElementById('calculator-form');
const stopBadgesContainer = document.getElementById('stop-badges-container');
const datalist = document.getElementById('stops-list');
const legendList = document.getElementById('legend-list');

const fixedFareVal = document.getElementById('fixed-fare-val');
const fixedDistVal = document.getElementById('fixed-dist-val');
const fixedPathVal = document.getElementById('fixed-path-val');
const fixedStatusMsg = document.getElementById('fixed-status-msg');

const buggyFareVal = document.getElementById('buggy-fare-val');
const buggyDistVal = document.getElementById('buggy-dist-val');
const buggyPathVal = document.getElementById('buggy-path-val');
const buggyStatusMsg = document.getElementById('buggy-status-msg');

const svgTravelPathFixed = document.getElementById('svg-travel-path-fixed');
const svgTravelPathBuggy = document.getElementById('svg-travel-path-buggy');
const svgNodesGroup = document.getElementById('svg-nodes-group');

const runDiagnosticsBtn = document.getElementById('run-diagnostics-btn');
const diagnosticTestsBody = document.getElementById('diagnostic-tests-body');
const swapBtn = document.getElementById('swap-btn');

// Initial Setup
document.addEventListener('DOMContentLoaded', async () => {
  await fetchStops();
  renderStopsMap();
  setupBadgeSelectors();
  setupModeToggles();
  runDiagnosticSuite();
});

// Fetch Stops Data from Server
async function fetchStops() {
  try {
    const response = await fetch('/api/stops');
    const data = await response.json();
    if (data.success) {
      stopsData = data.stops;
      populateDatalists();
      renderLegend();
    }
  } catch (error) {
    console.error('Error fetching stops:', error);
  }
}

// Populate datalist options and search hints
function populateDatalists() {
  datalist.innerHTML = '';
  stopsData.forEach(stop => {
    const option = document.createElement('option');
    option.value = stop.name;
    datalist.appendChild(option);
  });
}

// Render Legend of Stops
function renderLegend() {
  legendList.innerHTML = '';
  stopsData.forEach((stop, index) => {
    const nextStop = stopsData[(index + 1) % stopsData.length];
    const li = document.createElement('li');
    li.className = 'legend-item';
    li.innerHTML = `
      <span><strong>${stop.name}</strong> to ${nextStop.name}</span>
      <span class="km-badge">${stop.distanceToNext} km</span>
    `;
    legendList.appendChild(li);
  });
}

// Setup badge buttons for quick selection
function setupBadgeSelectors() {
  stopBadgesContainer.innerHTML = '';
  stopsData.forEach(stop => {
    const badge = document.createElement('div');
    badge.className = 'stop-badge';
    badge.innerText = stop.name;
    badge.addEventListener('click', () => {
      if (!sourceInput.value) {
        sourceInput.value = stop.name;
      } else if (!destinationInput.value) {
        destinationInput.value = stop.name;
      } else {
        // Shift values: destination becomes source, new stop becomes destination
        sourceInput.value = destinationInput.value;
        destinationInput.value = stop.name;
      }
    });
    stopBadgesContainer.appendChild(badge);
  });
}

// Swap Source and Destination Inputs
swapBtn.addEventListener('click', () => {
  const temp = sourceInput.value;
  sourceInput.value = destinationInput.value;
  destinationInput.value = temp;
  if (sourceInput.value && destinationInput.value) {
    calculateFares(sourceInput.value, destinationInput.value);
  }
});

// Handle Form Submission
calculatorForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const source = sourceInput.value;
  const destination = destinationInput.value;
  calculateFares(source, destination);
});

// Calculate Fares for both buggy and fixed implementations
async function calculateFares(source, destination) {
  // Reset previous calculations
  resetResults();

  // Call Fixed API
  try {
    const resFixed = await fetch(`/api/calculate?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}&mode=fixed`);
    const dataFixed = await resFixed.json();
    lastCalculatedFixed = dataFixed;
    displayResult(dataFixed, 'fixed');
  } catch (error) {
    displayResult({ success: false, error: 'Network Error' }, 'fixed');
  }

  // Call Buggy API
  try {
    const resBuggy = await fetch(`/api/calculate?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}&mode=buggy`);
    const dataBuggy = await resBuggy.json();
    lastCalculatedBuggy = dataBuggy;
    displayResult(dataBuggy, 'buggy');
  } catch (error) {
    displayResult({ success: false, error: 'Network Error' }, 'buggy');
  }

  // Update Route Visualisations
  updateSVGPaths();
}

function resetResults() {
  lastCalculatedFixed = null;
  lastCalculatedBuggy = null;

  fixedFareVal.innerText = '-';
  fixedDistVal.innerText = '-';
  fixedPathVal.innerText = '-';
  fixedStatusMsg.className = 'card-status-message success-msg';
  fixedStatusMsg.innerText = 'Calculates shortest clockwise wrap-around route with base fare structure.';

  buggyFareVal.innerText = '-';
  buggyFareVal.classList.remove('text-danger');
  buggyDistVal.innerText = '-';
  buggyPathVal.innerText = '-';
  buggyStatusMsg.className = 'card-status-message error-msg';
  buggyStatusMsg.innerText = 'Fails on casing, wrong circular direction, or flat pricing.';

  svgTravelPathFixed.setAttribute('d', '');
  svgTravelPathBuggy.setAttribute('d', '');
}

// Display results in respective UI cards
function displayResult(data, mode) {
  const isFixed = mode === 'fixed';
  const fareVal = isFixed ? fixedFareVal : buggyFareVal;
  const distVal = isFixed ? fixedDistVal : buggyDistVal;
  const pathVal = isFixed ? fixedPathVal : buggyPathVal;
  const statusMsg = isFixed ? fixedStatusMsg : buggyStatusMsg;

  if (data.success) {
    fareVal.innerText = `₹${data.fare}`;
    distVal.innerText = `${data.distance} km`;
    pathVal.innerText = data.route.join(' ➔ ');
    
    if (isFixed) {
      statusMsg.className = 'card-status-message success-msg';
      statusMsg.innerHTML = `<i class="fa-solid fa-check"></i> Calculation Successful! Route resolved in clockwise direction.`;
    } else {
      statusMsg.className = 'card-status-message error-msg';
      statusMsg.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Path segments traversed in simple index order (linear).`;
    }
  } else {
    fareVal.innerText = 'ERR';
    if (!isFixed) {
      fareVal.classList.add('text-danger');
    }
    distVal.innerText = 'N/A';
    pathVal.innerText = data.error || 'INVALID INPUT';
    
    statusMsg.className = 'card-status-message error-msg';
    statusMsg.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> Error occurred: <strong>${data.error || 'INVALID INPUT'}</strong>`;
  }
}

// Get Stop Coordinates on the Circular Layout
function getStopCoords(stopName) {
  const normName = stopName.trim().toLowerCase();
  const index = stopsData.findIndex(s => s.name.toLowerCase() === normName);
  if (index === -1) return null;

  // Align index 0 at -90deg (top) and increment clockwise
  const angleDeg = -90 + (index * (360 / stopsData.length));
  const angleRad = (angleDeg * Math.PI) / 180;

  return {
    x: SVG_CENTER + SVG_RADIUS * Math.cos(angleRad),
    y: SVG_CENTER + SVG_RADIUS * Math.sin(angleRad),
    angle: angleRad
  };
}

// Render SVG Stops & Connections
function renderStopsMap() {
  svgNodesGroup.innerHTML = '';

  stopsData.forEach((stop, index) => {
    const coords = getStopCoords(stop.name);
    if (!coords) return;

    // Create a node group
    const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    group.setAttribute('class', 'stop-node');
    group.setAttribute('data-stop-name', stop.name);

    // Stop circle
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', coords.x);
    circle.setAttribute('cy', coords.y);
    circle.setAttribute('r', 12);
    circle.setAttribute('class', 'stop-node-circle');
    circle.setAttribute('id', `svg-node-${index}`);

    // Labels positioned outwards from the circle center
    const labelRadius = SVG_RADIUS + 35;
    const labelX = SVG_CENTER + labelRadius * Math.cos(coords.angle);
    const labelY = SVG_CENTER + labelRadius * Math.sin(coords.angle) + 4; // micro offset for center alignment

    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', labelX);
    text.setAttribute('y', labelY);
    text.setAttribute('class', 'stop-label');
    text.setAttribute('id', `svg-label-${index}`);
    text.textContent = stop.name;

    group.appendChild(circle);
    group.appendChild(text);
    
    // Quick select by clicking stops in map
    group.addEventListener('click', () => {
      if (!sourceInput.value) {
        sourceInput.value = stop.name;
      } else if (!destinationInput.value) {
        destinationInput.value = stop.name;
      } else {
        sourceInput.value = destinationInput.value;
        destinationInput.value = stop.name;
      }
      calculateFares(sourceInput.value, destinationInput.value);
    });

    svgNodesGroup.appendChild(group);
  });
}

// Generate SVG curve command for route rendering
function updateSVGPaths() {
  // Clear highlights
  document.querySelectorAll('.stop-node-circle').forEach(c => {
    c.classList.remove('active-fixed', 'active-buggy');
  });
  document.querySelectorAll('.stop-label').forEach(l => {
    l.classList.remove('active');
  });

  // Calculate Fixed Path
  if (lastCalculatedFixed && lastCalculatedFixed.success) {
    const pathString = buildSVGPathD(lastCalculatedFixed.route);
    svgTravelPathFixed.setAttribute('d', pathString);
    // Restart animation
    svgTravelPathFixed.style.animation = 'none';
    svgTravelPathFixed.offsetHeight; // trigger reflow
    svgTravelPathFixed.style.animation = null;

    if (activeVisualMode === 'fixed') {
      highlightNodes(lastCalculatedFixed.route, 'fixed');
    }
  }

  // Calculate Buggy Path
  if (lastCalculatedBuggy && lastCalculatedBuggy.success) {
    const pathString = buildSVGPathD(lastCalculatedBuggy.route);
    svgTravelPathBuggy.setAttribute('d', pathString);
    // Restart animation
    svgTravelPathBuggy.style.animation = 'none';
    svgTravelPathBuggy.offsetHeight; // trigger reflow
    svgTravelPathBuggy.style.animation = null;

    if (activeVisualMode === 'buggy') {
      highlightNodes(lastCalculatedBuggy.route, 'buggy');
    }
  }

  togglePathVisibility();
}

// Construct the 'd' attribute for SVG path based on stop sequences
function buildSVGPathD(route) {
  if (!route || route.length === 0) return '';
  
  const coordsList = route.map(stopName => getStopCoords(stopName)).filter(c => c !== null);
  if (coordsList.length === 0) return '';

  let d = `M ${coordsList[0].x} ${coordsList[0].y}`;
  
  for (let i = 1; i < coordsList.length; i++) {
    const startAngle = coordsList[i-1].angle;
    let endAngle = coordsList[i].angle;
    
    // SVG large-arc and sweep flags configuration
    // Since our route is clockwise, we want clockwise sweep (sweep-flag = 1)
    let sweepFlag = 1;
    let largeArcFlag = 0;

    // Handle wrap-arounds in calculation
    let angleDiff = endAngle - startAngle;
    
    // Custom handling for buggy linear slice representation:
    // Buggy code is linear and traverses forwards or backwards in indexes.
    if (activeVisualMode === 'buggy') {
      // The buggy output path might travel counter-clockwise due to simple slices
      // So let's adjust sweep based on the direction of travel
      if (angleDiff < 0) {
        sweepFlag = 0; // counter-clockwise
      }
    } else {
      // Fixed always goes clockwise (sweepFlag = 1)
      if (angleDiff < 0) {
        angleDiff += 2 * Math.PI;
      }
    }

    if (Math.abs(angleDiff) > Math.PI) {
      largeArcFlag = 1;
    }

    d += ` A ${SVG_RADIUS} ${SVG_RADIUS} 0 ${largeArcFlag} ${sweepFlag} ${coordsList[i].x} ${coordsList[i].y}`;
  }

  return d;
}

// Highlight the active nodes on map
function highlightNodes(route, mode) {
  route.forEach((stopName, idx) => {
    const normName = stopName.trim().toLowerCase();
    const index = stopsData.findIndex(s => s.name.toLowerCase() === normName);
    if (index !== -1) {
      const circle = document.getElementById(`svg-node-${index}`);
      const label = document.getElementById(`svg-label-${index}`);
      if (circle) {
        circle.classList.add(mode === 'fixed' ? 'active-fixed' : 'active-buggy');
      }
      if (label) {
        label.classList.add('active');
      }
    }
  });
}

// Toggle path visibility based on mode select buttons
function setupModeToggles() {
  document.querySelectorAll('.mode-toggle-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.mode-toggle-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeVisualMode = btn.getAttribute('data-visual-mode');
      
      togglePathVisibility();
      
      // Re-trigger highlighting
      if (activeVisualMode === 'fixed' && lastCalculatedFixed && lastCalculatedFixed.success) {
        updateSVGPaths();
      } else if (activeVisualMode === 'buggy' && lastCalculatedBuggy && lastCalculatedBuggy.success) {
        updateSVGPaths();
      }
    });
  });
}

function togglePathVisibility() {
  if (activeVisualMode === 'fixed') {
    svgTravelPathFixed.style.display = 'block';
    svgTravelPathBuggy.style.display = 'none';
  } else {
    svgTravelPathFixed.style.display = 'none';
    svgTravelPathBuggy.style.display = 'block';
  }
}

// DIAGNOSTIC SUITE RUNNER
const diagnosticTestCases = [
  {
    name: "Case Normalization",
    src: "mumbai",
    dest: "pune",
    expected: "₹13 INR (4 km)"
  },
  {
    name: "Same Source & Destination",
    src: "Mumbai",
    dest: "Mumbai",
    expected: "INVALID INPUT"
  },
  {
    name: "Standard Routing (A → B)",
    src: "Pune",
    dest: "Aurangabad",
    expected: "₹34 INR (11 km)"
  },
  {
    name: "Circular Wrap-Around (B → A)",
    src: "Aurangabad",
    dest: "Pune",
    expected: "₹52 INR (17 km)"
  },
  {
    name: "Case-Insensitive Wrap-Around",
    src: "nagpur",
    dest: "Nashik",
    expected: "₹55 INR (18 km)"
  },
  {
    name: "Invalid Stop Name",
    src: "Mumbai",
    dest: "invalid-stop",
    expected: "INVALID INPUT"
  }
];

runDiagnosticsBtn.addEventListener('click', runDiagnosticSuite);

async function runDiagnosticSuite() {
  diagnosticTestsBody.innerHTML = `
    <tr>
      <td colspan="5" style="text-align: center; padding: 20px;">
        <i class="fa-solid fa-spinner fa-spin"></i> Running diagnostic checks...
      </td>
    </tr>
  `;

  const resultsHTML = [];

  for (const tc of diagnosticTestCases) {
    let buggyResText = "";
    let buggyPass = false;
    let fixedResText = "";
    let fixedPass = false;

    // Run Buggy Call
    try {
      const res = await fetch(`/api/calculate?source=${encodeURIComponent(tc.src)}&destination=${encodeURIComponent(tc.dest)}&mode=buggy`);
      const data = await res.json();
      if (data.success) {
        buggyResText = `₹${data.fare} INR (${data.distance} km)`;
        buggyPass = (tc.expected.includes(`₹${data.fare}`) && tc.expected.includes(`${data.distance} km`));
      } else {
        buggyResText = data.error || "INVALID INPUT";
        buggyPass = (tc.expected === "INVALID INPUT");
      }
    } catch (e) {
      buggyResText = "ERROR";
      buggyPass = false;
    }

    // Run Fixed Call
    try {
      const res = await fetch(`/api/calculate?source=${encodeURIComponent(tc.src)}&destination=${encodeURIComponent(tc.dest)}&mode=fixed`);
      const data = await res.json();
      if (data.success) {
        fixedResText = `₹${data.fare} INR (${data.distance} km)`;
        fixedPass = (tc.expected.includes(`₹${data.fare}`) && tc.expected.includes(`${data.distance} km`));
      } else {
        fixedResText = data.error || "INVALID INPUT";
        fixedPass = (tc.expected === "INVALID INPUT");
      }
    } catch (e) {
      fixedResText = "ERROR";
      fixedPass = false;
    }

    resultsHTML.push(`
      <tr>
        <td><strong>${tc.name}</strong></td>
        <td><code>${tc.src}</code> ➔ <code>${tc.dest}</code></td>
        <td><span class="text-accent" style="font-weight:600;">${tc.expected}</span></td>
        <td>
          <span class="diag-result ${buggyPass ? 'diag-pass' : 'diag-fail'}">
            <i class="fa-solid ${buggyPass ? 'fa-check' : 'fa-xmark'}"></i> ${buggyResText}
          </span>
        </td>
        <td>
          <span class="diag-result ${fixedPass ? 'diag-pass' : 'diag-fail'}">
            <i class="fa-solid ${fixedPass ? 'fa-check' : 'fa-xmark'}"></i> ${fixedResText}
          </span>
        </td>
      </tr>
    `);
  }

  diagnosticTestsBody.innerHTML = resultsHTML.join('');
}

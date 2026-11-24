// Debugger UI wiring. The protocol/peripheral/scenario layers are pure modules;
// this file only connects them to the DOM.
import { hexToBytes, bytesToHex, decodeBattery, decodeStatus } from './protocols.js';
import { peripheralFor, SCENARIOS, runScenario } from './traces.js';

const logEl = document.getElementById('log');
const inputEl = document.getElementById('hex-input');
const errorEl = document.getElementById('pad-error');
const sendBtn = document.getElementById('send-btn');
const railEl = document.getElementById('scenario-rail');
const clearBtn = document.getElementById('clear-log');

let activeProfile = 'hohem'; // hohem | nuu | universal

function currentPeripheral() {
  if (activeProfile === 'universal') return null;
  return peripheralFor(activeProfile);
}

// --- log rendering -----------------------------------------------------------
function ensureEmptyCleared() {
  const empty = logEl.querySelector('.log-empty');
  if (empty) empty.remove();
}

function appendLogLine(dir, body, decoded) {
  ensureEmptyCleared();
  const line = document.createElement('div');
  line.className = 'log-line';

  const dirSpan = document.createElement('span');
  dirSpan.className = 'dir' + (dir === 'NOTIFY' ? ' notify' : '');
  if (dir === 'ERROR') dirSpan.className = 'dir err';
  dirSpan.textContent = `[${dir}] `;

  const bodySpan = document.createElement('span');
  bodySpan.className = 'body';
  bodySpan.textContent = body;

  line.appendChild(dirSpan);
  line.appendChild(bodySpan);

  if (decoded) {
    const d = document.createElement('span');
    d.className = 'decoded';
    d.textContent = '↳ ' + decoded;
    line.appendChild(d);
  }
  logEl.appendChild(line);
  logEl.scrollTop = logEl.scrollHeight;
}

function describeNotification(bytes) {
  if (!Array.isArray(bytes)) return '';
  const battery = decodeBattery(bytes);
  const status = decodeStatus(bytes);
  const parts = [];
  if (battery) {
    parts.push(`battery L${battery.left}% R${battery.right}% case${battery.cases}%${battery.charging ? ' [charging]' : ''}`);
  }
  if (status) {
    parts.push(`ANC=${status.anc} gameMode=${status.gameMode}`);
  }
  return parts.length ? parts.join(' · ') : 'raw reply (no decoder matched)';
}

function showError(msg) {
  errorEl.textContent = msg;
}
function clearError() {
  errorEl.textContent = '';
}

// --- command pad -------------------------------------------------------------
function sendCommand() {
  clearError();
  const bytes = hexToBytes(inputEl.value);
  if (!bytes || bytes.length === 0) {
    showError('Invalid hex — enter byte pairs like FF 02 01 00.');
    return; // do NOT call the peripheral on invalid input
  }
  appendLogLine('WRITE', bytesToHex(bytes));

  const peripheral = currentPeripheral();
  if (peripheral === null) {
    // Universal mode: loop the raw bytes back, no protocol validation.
    appendLogLine('NOTIFY', bytesToHex(bytes), describeNotification(bytes));
    return;
  }

  const result = peripheral.handle(bytes);
  if (!result.ok) {
    appendLogLine('ERROR', result.note || 'command rejected');
    return;
  }
  for (const note of result.notifications) {
    appendLogLine('NOTIFY', bytesToHex(note), describeNotification(note));
  }
}

sendBtn.addEventListener('click', sendCommand);
inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') sendCommand();
});

// --- scenario rail -----------------------------------------------------------
function renderScenarios() {
  railEl.innerHTML = '';
  for (const scenario of SCENARIOS) {
    const card = document.createElement('div');
    card.className = 'scenario';

    const meta = document.createElement('p');
    meta.className = 'meta';
    meta.textContent = `${scenario.device.toUpperCase()} · ${scenario.steps.length} STEPS`;

    const h3 = document.createElement('h3');
    h3.textContent = scenario.title;

    const blurb = document.createElement('p');
    blurb.className = 'blurb';
    blurb.textContent = scenario.blurb;

    const run = document.createElement('button');
    run.className = 'btn-run';
    run.textContent = 'RUN ▶';
    run.addEventListener('click', () => runOneScenario(scenario));

    card.appendChild(meta);
    card.appendChild(h3);
    card.appendChild(blurb);
    card.appendChild(run);
    railEl.appendChild(card);
  }
}

function runOneScenario(scenario) {
  clearError();
  appendLogLine('EVENT', `▶ scenario: ${scenario.title}`);
  const results = runScenario(scenario);
  for (const r of results) {
    appendLogLine('WRITE', r.commandHex, r.note);
    if (!r.ok) {
      appendLogLine('ERROR', 'device rejected this step');
      continue;
    }
    for (const note of r.notifications) {
      appendLogLine('NOTIFY', bytesToHex(note), describeNotification(note));
    }
  }
  appendLogLine('EVENT', '■ scenario complete');
}

// --- profile selector --------------------------------------------------------
function wireProfiles() {
  const buttons = document.querySelectorAll('.profile');
  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      activeProfile = btn.dataset.profile;
      for (const b of buttons) b.classList.toggle('is-active', b === btn);
      clearError();
      appendLogLine('EVENT', `profile → ${btn.textContent.trim()}`);
    });
  }
}

// --- init --------------------------------------------------------------------
clearBtn.addEventListener('click', () => {
  logEl.innerHTML = '<p class="log-empty">Log cleared. Run a scenario or send a command.</p>';
});
logEl.innerHTML = '<p class="log-empty">No activity yet. Run a guided scenario on the right, or send a hex command above.</p>';
renderScenarios();
wireProfiles();

// ── TERMINAL CONTACT ──
// Formulaire conversationnel étape par étape + validation + easter eggs

const body  = document.getElementById('termBody');
const input = document.getElementById('termInput');

const STEPS = [
  { key: 'nom',     question: 'Quel est votre <b>nom complet</b> ?',              validate: v => v.trim().length >= 2 || 'Nom trop court (2 caractères min).' },
  { key: 'email',   question: 'Votre <b>adresse email</b> ?',                     validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'FORMAT_INVALIDE — email incorrect.' },
  { key: 'sujet',   question: 'Quel est le <b>sujet</b> de votre message ?',      validate: v => v.trim().length >= 3 || 'Sujet trop court.' },
  { key: 'message', question: 'Rédigez votre <b>message</b>. (Entrée pour valider)', validate: v => v.trim().length >= 10 || 'Message trop court (10 caractères min).' }
];

let step = 0;
const answers = {};

// ── helpers ──

function addLine(text, cls = 'sys', prefix = '') {
  const div = document.createElement('div');
  div.className = `term-line ${cls}`;
  const pfx = prefix ? `<span class="term-prompt-prefix">${prefix}</span>` : '';
  div.innerHTML = `${pfx}<span class="term-text">${text}</span>`;
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
  return div;
}

function typewrite(text, cls = 'sys', delay = 18) {
  return new Promise(resolve => {
    const div = document.createElement('div');
    div.className = `term-line ${cls} cursor`;
    div.innerHTML = `<span class="term-text"></span>`;
    body.appendChild(div);
    body.scrollTop = body.scrollHeight;
    const span = div.querySelector('.term-text');
    let i = 0;
    const tick = () => {
      if (i < text.length) {
        span.innerHTML += text[i] === '<' ? '' : text[i];
        // handle HTML tags — inject whole tag at once
        if (text[i] === '<') {
          const end = text.indexOf('>', i);
          span.innerHTML = span.innerHTML.slice(0, -0) + text.slice(i, end + 1);
          i = end;
        }
        i++;
        body.scrollTop = body.scrollHeight;
        setTimeout(tick, delay);
      } else {
        div.classList.remove('cursor');
        resolve();
      }
    };
    // Use innerHTML directly for html tags
    setTimeout(() => {
      div.classList.remove('cursor');
      span.innerHTML = text;
      resolve();
    }, text.replace(/<[^>]*>/g,'').length * delay + 50);
  });
}

function pause(ms) { return new Promise(r => setTimeout(r, ms)); }

async function askQuestion(idx) {
  if (idx >= STEPS.length) { await finish(); return; }
  await pause(300);
  await typewrite(`<span style="color:#58a6ff">[EFREI]</span> ${STEPS[idx].question}`, 'sys');
  input.disabled = false;
  input.focus();
}

async function finish() {
  await pause(400);
  await typewrite(`<span style="color:#58a6ff">[EFREI]</span> Parfait, récapitulatif :`, 'sys');
  await pause(200);
  for (const [k, v] of Object.entries(answers)) {
    addLine(`  ${k.padEnd(8)} → ${v}`, 'info');
  }
  await pause(500);
  await typewrite(`<span style="color:#56d364">[OK]</span> Message envoyé avec succès. Nous vous répondrons sous <b>48h</b>, ${answers.nom}. ✦`, 'ok');
  addLine('─'.repeat(48), 'sys');
  input.disabled = true;
  input.placeholder = 'Session terminée. Rechargez pour recommencer.';
}

function showHelp() {
  addLine('─'.repeat(48), 'sys');
  addLine('Commandes disponibles :', 'info');
  addLine('  help   → affiche cette aide', 'info');
  addLine('  clear  → efface la console', 'info');
  addLine('  sudo   → Easter egg ;)', 'info');
  addLine('─'.repeat(48), 'sys');
}

function clearTerm() {
  body.innerHTML = '';
  addLine('Console effacée.', 'ok');
  addLine('─'.repeat(48), 'sys');
}

// ── Boot sequence ──
async function boot() {
  input.disabled = true;
  await typewrite('Initialisation du terminal EFREI…', 'sys', 12);
  await pause(400);
  addLine('Connexion sécurisée établie.', 'ok');
  addLine('─'.repeat(48), 'sys');
  await pause(300);
  await typewrite('<span style="color:#58a6ff">[EFREI]</span> Bienvenue ! Je vais vous aider à nous contacter.', 'sys');
  await pause(300);
  await askQuestion(0);
}

boot();

// ── Input handler ──
input.addEventListener('keydown', async e => {
  if (e.key !== 'Enter') {
    // Email validation en temps réel
    if (step === 1) {
      const val = input.value + (e.key.length === 1 ? e.key : '');
      const ok  = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
      input.classList.toggle('invalid', val.length > 4 && !ok);
    } else {
      input.classList.remove('invalid');
    }
    return;
  }

  const val = input.value.trim();
  input.value = '';
  input.classList.remove('invalid');
  if (!val) return;

  // Easter eggs
  if (val.toLowerCase() === 'clear') { clearTerm(); return; }
  if (val.toLowerCase() === 'help')  { showHelp();  return; }
  if (val.toLowerCase() === 'sudo')  {
    addLine(`> ${val}`, 'user', 'visitor@efrei:~$');
    await typewrite('[SUDO] Permission refusée. Ce n\'est pas Moodle ici. 😄', 'err');
    return;
  }
  if (val.toLowerCase() === 'ls') {
    addLine(`> ${val}`, 'user', 'visitor@efrei:~$');
    addLine('formation/  equipe/  projets/  contact.sh*', 'info');
    return;
  }

  // Normal step flow
  addLine(`> ${val}`, 'user', 'visitor@efrei:~$');

  if (step < STEPS.length) {
    const result = STEPS[step].validate(val);
    if (result !== true) {
      if (step === 1) {
        addLine(`ERROR: ${result}`, 'err');
      } else {
        addLine(`✗ ${result}`, 'err');
      }
      input.disabled = false;
      input.focus();
      return;
    }
    answers[STEPS[step].key] = val;
    step++;
    input.disabled = true;
    await askQuestion(step);
  }
});
input.addEventListener('input', () => {
  if (step === 1) {
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    input.classList.toggle('invalid', input.value.length > 4 && !ok);
  }
});

// ── Formulaire classique (accordéon) ──
const formToggle = document.getElementById('formToggle');
const formBody   = document.getElementById('formBody');
const formChevron = document.getElementById('formChevron');

formToggle.addEventListener('click', () => {
  const open = formBody.style.display === 'block';
  formBody.style.display = open ? 'none' : 'block';
  formChevron.classList.toggle('open', !open);
});

// Validation formulaire classique
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    const nom   = document.getElementById('cfNom');
    const email = document.getElementById('cfEmail');
    const msg   = document.getElementById('cfMsg');

    document.getElementById('errNom').textContent   = '';
    document.getElementById('errEmail').textContent = '';
    document.getElementById('errMsg').textContent   = '';
    [nom, email, msg].forEach(f => f.classList.remove('field-err'));

    if (!nom.value.trim()) { document.getElementById('errNom').textContent = 'Champ requis.'; nom.classList.add('field-err'); valid = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { document.getElementById('errEmail').textContent = 'Email invalide.'; email.classList.add('field-err'); valid = false; }
    if (msg.value.trim().length < 10) { document.getElementById('errMsg').textContent = 'Message trop court.'; msg.classList.add('field-err'); valid = false; }

    if (valid) {
      document.getElementById('formSuccess').style.display = 'flex';
      contactForm.reset();
    }
  });
}

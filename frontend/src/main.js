import './style.css';
import './cyber.css';
import { escapeHtml, safeLink } from './safety.js';
import { languages, translatedText } from './languages.js';

const api = (import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : window.location.origin)).replace(/\/$/, '');
const app = document.querySelector('#app');
app.innerHTML = `<header class="header"><a class="brand" href="#home"><span class="brand-icon">✳</span><span>jan<span class="brand-light">suraksha</span><small>DIGITAL SAFETY FOR ALL</small></span></a><nav aria-label="Main navigation"><a href="#check">Scam check</a><a href="#guidance">Get guidance</a><a href="#resources">Resources</a></nav><a class="header-cta" href="#check">Check a message <span>↗</span></a></header><main id="home"><section class="hero"><div class="hero-inner"><div class="hero-copy"><div class="eyebrow"><span class="pulse"></span> YOUR SAFER DIGITAL COMPANION</div><h1>A little caution.<br><em>A lot more</em><br>confidence.</h1><p>Suspicious message? Uncertain what to do next? Get clear, source-linked guidance to navigate the digital world with confidence.</p><div class="hero-actions"><a class="button light" href="#check">Check a message <span>↗</span></a><a class="text-link" href="#guidance">Explore guidance <span>→</span></a></div><div class="trust"><span class="avatars">✳</span><span>BUILT FOR EVERY INDIAN<br><strong>Awareness is your first defence.</strong></span></div></div><div class="hero-art" aria-hidden="true"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="art-label">A LITTLE MORE<br>PEACE OF MIND <span>✦</span></div><div class="shield"><div class="shield-inner">✳</div></div><div class="art-card"><span>✦</span><div><strong>Stay a step ahead.</strong><small>Pause. Check. Protect.</small></div></div><div class="art-number">01 / 03<br>STAY INFORMED</div></div></div><div class="hero-bottom"><span>SECURITY BEGINS WITH AWARENESS</span><span>SCROLL TO EXPLORE ↓</span></div></section><section class="ticker"><span>✳ &nbsp; PAUSE BEFORE YOU CLICK</span><span>✳ &nbsp; VERIFY BEFORE YOU TRUST</span><span>✳ &nbsp; NEVER SHARE YOUR OTP</span><span>✳ &nbsp; STAY ONE STEP AHEAD</span></section><section class="intro section"><div><div class="section-tag">01 / HOW WE HELP</div><h2>Clarity when you<br><em>need it most.</em></h2></div><p>Online fraud can be confusing. We bring simple tools and trusted information together, so you can take the next step with a clearer head.</p></section><section class="features section" aria-label="Our tools"><a href="#check" class="feature"><span class="feature-icon">↗</span><span class="feature-num">01</span><h3>Check a message</h3><p>Review a suspicious text against documented warning signs.</p><span class="feature-arrow">↗</span></a><a href="#guidance" class="feature"><span class="feature-icon">§</span><span class="feature-num">02</span><h3>Find your next step</h3><p>Explore source-linked information on complaints and support.</p><span class="feature-arrow">↗</span></a><a href="#resources" class="feature"><span class="feature-icon">✳</span><span class="feature-num">03</span><h3>Know who to contact</h3><p>Find official resources to help you report and respond.</p><span class="feature-arrow">↗</span></a></section><section class="checker section" id="check"><div class="checker-copy"><div class="section-tag">02 / MESSAGE CHECK</div><h2>Something feel<br><em>off?</em> Let's check.</h2><p>Paste a suspicious message to explore possible warning signs and relevant guidance.</p><div class="privacy-note"><span>⌁</span><div><strong>Your privacy matters</strong><br>Remove personal details, passwords and OTPs before submitting. Analysis may use the configured embedding provider.</div></div></div><div class="form-card"><div class="form-top"><span>MESSAGE ANALYSIS</span><span class="status-dot">● &nbsp; PRIVATE BY DESIGN</span></div><form id="scam-form"><label for="message">The message you received</label><textarea id="message" maxlength="4000" required placeholder="Paste the suspicious message here..."></textarea><div class="form-meta"><span>Please don't include sensitive information.</span><span id="count">0 / 4000</span></div><label for="source">Where did you receive it?</label><select id="source"><option value="manual">Other / manual entry</option><option value="sms">SMS</option><option value="whatsapp">WhatsApp</option><option value="gmail">Gmail</option></select><button class="button dark" type="submit">Analyze message <span>↗</span></button></form><div id="scam-result" class="result" aria-live="polite"></div></div></section><section class="guidance section" id="guidance"><div class="section-tag">03 / KNOW YOUR OPTIONS</div><div class="guidance-head"><h2>Good information.<br><em>Better decisions.</em></h2><p>Search our collection of source-linked complaint and support information. This is general information, not legal advice.</p></div><form id="legal-form" class="search"><label class="sr-only" for="query">Search guidance</label><input id="query" required maxlength="1000" placeholder="Try “bank complaint” or “consumer grievance”"><button type="submit">Search guidance ↗</button></form><div id="legal-result" class="result" aria-live="polite"></div></section><section class="resources section" id="resources"><div class="section-tag">04 / TRUSTED RESOURCES</div><div class="resource-head"><div><h2>You don't have to<br><em>figure it out alone.</em></h2><p>Start with official channels and verify information directly at the source.</p></div><button id="load-resources" class="outline-button">Explore resources ↗</button></div><div id="resource-result" class="resource-grid" aria-live="polite"></div><div class="report-banner"><div><span>NEED TO REPORT ONLINE FRAUD?</span><h3>Take the next step with an official channel.</h3></div><a href="https://cybercrime.gov.in/" target="_blank" rel="noopener noreferrer">Visit cybercrime.gov.in ↗</a></div></section></main><footer><div><a class="brand footer-brand" href="#home"><span class="brand-icon">✳</span><span>jan<span class="brand-light">suraksha</span></span></a><p>A safer digital India starts with informed choices.</p></div><div><strong>EXPLORE</strong><a href="#check">Scam check</a><a href="#guidance">Guidance</a><a href="#resources">Resources</a></div><div><strong>REMEMBER</strong><p>Never share your OTP, PIN or passwords.</p></div><div class="footer-bottom">© JanSuraksha <span>Built for a safer digital India &nbsp; ✳</span></div></footer>`;

const serviceStatus = document.createElement('p');
serviceStatus.className = 'notice service-status';
serviceStatus.setAttribute('role', 'status');
serviceStatus.textContent = 'Checking service availability…';
document.querySelector('.form-top').after(serviceStatus);
fetch(`${api}/api/v1/health`, {signal: AbortSignal.timeout(5000)})
  .then(response => { if (!response.ok) throw new Error('unavailable'); return response.json(); })
  .then(health => { serviceStatus.textContent = health.status === 'ok' ? 'Service available. Results may use keyword fallback.' : 'Some guidance services are unavailable. Saved offline guidance may still be accessible.'; })
  .catch(() => { serviceStatus.textContent = 'Service unavailable. You can still browse any guidance saved on this device.'; });

const mobileNav = document.createElement('nav');
document.querySelector('.header nav').insertAdjacentHTML('beforeend', '<a href="#offline">Offline</a>');
const shieldMark = `<svg viewBox="0 0 48 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M24 2 44 9v14c0 14-8 23-20 30C12 46 4 37 4 23V9L24 2Z" fill="currentColor" opacity=".15"/><path d="M24 2 44 9v14c0 14-8 23-20 30C12 46 4 37 4 23V9L24 2Z" stroke="currentColor" stroke-width="2.5"/><path d="m15 27 6 6 13-14" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
document.querySelectorAll('.brand-icon').forEach(icon => { icon.innerHTML = shieldMark; });
document.querySelector('.shield-inner').innerHTML = shieldMark;
document.querySelector('.eyebrow').innerHTML = '<span class="pulse"></span> DIGITAL SAFETY &amp; FRAUD AWARENESS';
document.querySelector('h1').innerHTML = 'Stay alert.<br><em>Stay secure.</em>';
document.querySelector('.hero-copy > p').textContent = 'Spot suspicious messages, understand digital fraud and find trusted resources to take your next step.';
document.querySelector('.trust strong').textContent = 'Independent safety guidance for everyone.';
document.querySelector('.art-label').innerHTML = 'CYBER SAFETY<br>STARTS WITH YOU <span>✦</span>';
document.querySelector('.art-card strong').textContent = 'Pause. Verify. Protect.';
document.querySelector('.art-card small').textContent = 'Your first line of defence';
document.querySelector('.art-number').innerHTML = 'SECURITY / AWARENESS<br>STAY INFORMED';
const icons = [
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="m4 6 8 6 8-6M8 21h8"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 3v18M5 21h14M4 7h16M7 7l-4 7h8L7 7Zm10 0-4 7h8l-4-7Z"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M8 3l1 2M16 3l-1 2"/></svg>'
];
document.querySelectorAll('.feature-icon').forEach((icon, index) => { icon.innerHTML = icons[index]; });
document.querySelector('.footer-bottom').insertAdjacentHTML('beforebegin', '<p class="independent-note">An independent digital safety project. Not an official government or police website.</p>');
mobileNav.className = 'mobile-nav';
mobileNav.setAttribute('aria-label', 'Mobile navigation');
mobileNav.innerHTML = '<a href="#check">Scam check</a><a href="#guidance">Guidance</a><a href="#resources">Resources</a><a href="#offline">Offline</a>';
document.querySelector('.header').after(mobileNav);
const languageControl = document.createElement('label');
languageControl.className = 'language-control';
languageControl.innerHTML = '<span>Language / भाषा</span><select aria-label="Interface language"></select>';
const languageSelect = languageControl.querySelector('select');
for (const [code, label] of Object.entries(languages)) languageSelect.add(new Option(label, code));
document.querySelector('.header').append(languageControl);
const sourceText = new WeakMap();
function setLanguage(language) {
  document.documentElement.lang = language;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {acceptNode(node) {
    return node.parentElement.closest('script,style,svg,.result,.resource-grid,#offline-status,.service-status,.language-control') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
  }});
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!sourceText.has(node)) sourceText.set(node, node.nodeValue);
    const original = sourceText.get(node);
    const trimmed = original.trim();
    if (trimmed) node.nodeValue = original.replace(trimmed, translatedText(trimmed, language));
  }
  document.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(element => {
    if (!element.dataset.originalPlaceholder) element.dataset.originalPlaceholder = element.placeholder;
    element.placeholder = translatedText(element.dataset.originalPlaceholder, language);
  });
}
languageSelect.addEventListener('change', () => setLanguage(languageSelect.value));
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js').catch(() => {});
const offlineSection = document.createElement('section');
offlineSection.className = 'section offline'; offlineSection.id = 'offline';
offlineSection.innerHTML = `<div class="section-tag">05 / AVAILABLE OFFLINE</div><div class="resource-head"><div><h2>Keep good advice<br><em>close at hand.</em></h2><p>Save public safety guidance on this device, then browse it without a connection. Your messages are never saved in this package.</p></div><div class="offline-actions"><button id="save-offline" class="outline-button">Save guidance ↗</button><button id="clear-offline" class="outline-button" type="button">Remove saved guidance</button></div></div><p id="offline-status" class="notice" role="status"></p><form id="offline-form" class="search"><label class="sr-only" for="offline-query">Search saved guidance</label><input id="offline-query" placeholder="Search saved guidance"><button type="submit">Search offline ↗</button></form><div id="offline-results" class="resource-grid" aria-live="polite"></div>`;
document.querySelector('main').append(offlineSection);
// Each hash selects a single tool view while retaining direct links and browser history.
const views = {
  home: [...document.querySelectorAll('.hero, .ticker, .intro, .features')],
  check: [document.querySelector('#check')],
  guidance: [document.querySelector('#guidance')],
  resources: [document.querySelector('#resources')],
  offline: [offlineSection],
};
function showView() {
  const name = location.hash.slice(1) || 'home';
  const active = Object.hasOwn(views, name) ? name : 'home';
  for (const [view, sections] of Object.entries(views)) for (const section of sections) section.hidden = view !== active;
  document.querySelectorAll('nav a').forEach(link => {
    if (link.getAttribute('href') === `#${active}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.title = `${active === 'home' ? 'JanSuraksha' : `${active[0].toUpperCase()}${active.slice(1)} | JanSuraksha`} | Digital safety`;
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', showView);
showView();
const languageNotice = document.createElement('p');
languageNotice.className = 'notice language-notice';
languageNotice.textContent = 'Interface and verified guidance are currently in English. You can enter messages in other languages, but results may be limited.';
document.querySelector('.privacy-note').after(languageNotice);
const offlineKey = 'jansuraksha-public-knowledge-v1';
function offlinePackage() { try { const value = JSON.parse(localStorage.getItem(offlineKey)); return value && Array.isArray(value.records) ? value : null; } catch { return null; } }
function offlineStatus() { const saved = offlinePackage(); document.querySelector('#clear-offline').disabled = !saved; document.querySelector('#offline-status').textContent = saved ? `Saved on this device · ${saved.records.length} records · package ${saved.version}. Sources may have changed; verify when online.` : 'No guidance saved yet. Connect to the backend and select Save guidance.'; }
offlineStatus();
document.querySelector('#save-offline').addEventListener('click', async event => { const button = event.currentTarget; button.disabled = true; try { const data = await request('/api/v1/offline/knowledge'); if (!Array.isArray(data.records) || typeof data.version !== 'string') throw new Error('Invalid knowledge package'); const records = data.records.map(({id,module,category,title,search_text,description,warning_signs,recommended_actions,source_title,source_url,language,last_verified}) => ({id,module,category,title,search_text,description,warning_signs,recommended_actions,source_title,source_url,language,last_verified})); localStorage.setItem(offlineKey, JSON.stringify({version:data.version, records})); offlineStatus(); } catch { document.querySelector('#offline-status').textContent = 'Could not save guidance. Check your connection and device storage, then try again.'; } finally { button.disabled = false; } });
document.querySelector('#clear-offline').addEventListener('click', () => { localStorage.removeItem(offlineKey); document.querySelector('#offline-results').replaceChildren(); offlineStatus(); });
document.querySelector('#offline-form').addEventListener('submit', event => { event.preventDefault(); const target = document.querySelector('#offline-results'); const saved = offlinePackage(); if (!saved) { target.innerHTML = '<p class="notice">Save guidance while online first.</p>'; return; } const terms = document.querySelector('#offline-query').value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean); const found = saved.records.filter(r => !terms.length || terms.some(t => `${r.title} ${r.search_text} ${r.description}`.toLocaleLowerCase().includes(t))).slice(0, 12); target.innerHTML = found.length ? found.map(r => renderRecord({...r, source:{title:r.source_title,url:r.source_url}})).join('') : '<p class="notice">No saved guidance matched. Try another word.</p>'; });
async function request(path, options = {}) { const response = await fetch(`${api}${path}`, options); if (!response.ok) throw new Error(response.status === 429 ? 'Too many requests. Please wait a moment and try again.' : 'We could not complete your request. Please try again.'); return response.json(); }
const post = (path, body) => request(path, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) });
const renderRecord = record => `<article class="result-card"><span class="record-tag">${escapeHtml((record.category || 'GUIDANCE').replaceAll('_',' '))}</span><h3>${escapeHtml(record.title)}</h3>${record.description ? `<p>${escapeHtml(record.description)}</p>` : ''}${record.warning_signs?.length ? `<strong>Things to look out for</strong><ul>${record.warning_signs.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>` : ''}${record.recommended_actions?.length ? `<strong>Suggested next steps</strong><ul>${record.recommended_actions.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>` : ''}${record.source ? safeLink(record.source) : (record.citations || []).map(safeLink).join(' ')}${record.last_verified ? `<small>Source reviewed: ${escapeHtml(record.last_verified)}</small>` : ''}</article>`;
async function run(form, target, work) { const button = form.querySelector('button'); button.disabled = true; target.innerHTML = '<p class="notice">Working on it…</p>'; try { await work(); } catch(error) { target.innerHTML = `<p class="notice error">${escapeHtml(error.message)} Check that the backend is running.</p>`; } finally { button.disabled = false; } }
const message = document.querySelector('#message'); message.addEventListener('input', () => document.querySelector('#count').textContent = `${message.value.length} / 4000`);
document.querySelector('#scam-form').addEventListener('submit', e => { e.preventDefault(); const target = document.querySelector('#scam-result'); if (!message.value.trim()) { target.innerHTML = '<p class="notice error">Please enter a message to check.</p>'; return; } run(e.currentTarget, target, async () => { const data = await post('/api/v1/scam/analyze', {text:message.value, source_app:document.querySelector('#source').value, result_limit:3}); const matches = data.documented_matches || []; target.innerHTML = `<div class="result-heading"><span>${matches.length ? 'POTENTIAL WARNING SIGNS' : 'NO STRONG MATCH'}</span><h3>${matches.length ? 'Take a closer look.' : 'We couldn’t find a strong match.'}</h3><p>${data.analysis_mode === 'semantic' ? 'Semantic search' : 'Keyword fallback'} · A match is not a fraud verdict. A lack of matches does not mean a message is safe.</p></div>${matches.map(renderRecord).join('')}${(data.limitations || []).map(x => `<p class="notice">${escapeHtml(x)}</p>`).join('')}`; }); });
document.querySelector('#legal-form').addEventListener('submit', e => { e.preventDefault(); const target = document.querySelector('#legal-result'); run(e.currentTarget, target, async () => { const data = await post('/api/v1/legal/search', {query:document.querySelector('#query').value, result_limit:5}); target.innerHTML = (data.records?.length ? data.records.map(renderRecord).join('') : '<p class="notice">No matching guidance found. Try a shorter search, such as “bank” or “consumer”.</p>') + `<p class="notice">${escapeHtml(data.disclaimer)}</p>`; }); });
document.querySelector('#load-resources').addEventListener('click', async e => { const button = e.currentTarget; const target = document.querySelector('#resource-result'); button.disabled = true; target.innerHTML = '<p class="notice">Loading resources…</p>'; try { const data = await request('/api/v1/resources'); target.innerHTML = data.resources?.length ? data.resources.map(renderRecord).join('') : '<p class="notice">No resources are available right now.</p>'; } catch { target.innerHTML = '<p class="notice error">Resources are unavailable. Please check your connection and try again.</p>'; } finally { button.disabled = false; } });

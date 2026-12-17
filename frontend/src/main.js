import './cyber.css';
import { getCopy, languages } from './languages.js';
import { escapeHtml, safeLink } from './safety.js';
import {
  evaluateUpiFlow,
  explainWarningSigns,
  getOfflineSafetyKit,
  getRecoveryScenarios,
  getSampleMessages,
  getUpiScenarios,
} from './safety-tools.js';

const api = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://127.0.0.1:8000' : window.location.origin)
).replace(/\/$/, '');

const offlineKey = 'jansuraksha-public-knowledge-v1';
const langPrefKey = 'jansuraksha-ui-lang';

const shieldMark = `<svg viewBox="0 0 48 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M24 2 44 9v14c0 14-8 23-20 30C12 46 4 37 4 23V9L24 2Z" fill="currentColor" opacity=".15"/><path d="M24 2 44 9v14c0 14-8 23-20 30C12 46 4 37 4 23V9L24 2Z" stroke="currentColor" stroke-width="2.5"/><path d="m15 27 6 6 13-14" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const featureIcons = [
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v3m0 3h.01"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3m4 0v4h-4m0-4h4"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 18h4M9 8l2 2 4-4"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01M3 3l18 18"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3v18M5 21h14M4 7h16M7 7l-4 7h8L7 7Zm10 0-4 7h8l-4-7Z"/></svg>',
];

const state = {
  lang: localStorage.getItem(langPrefKey) || 'en',
  healthStatus: 'checking',
  messageText: '',
  messageSource: 'manual',
  scamResponse: null,
  recoveryKey: 'money',
  recoveryChecked: { money: [], credentials: [], link: [], app: [] },
  upiExpectingMoney: true,
  upiAskedForPinOrQr: true,
  upiScenarioId: 'pin-to-receive',
  guardianActive: true,
  guardianApps: { sms: true, whatsapp: true, gmail: false },
  guardianCloudOptIn: false,
  guardianPreview: '',
  guardianApp: 'sms',
  guardianResult: null,
  legalQuery: '',
  legalData: null,
  resourcesData: null,
  offlineFilter: 'all',
  offlineQuery: '',
  offlineMessage: '',
};

if (!Object.hasOwn(languages, state.lang)) state.lang = 'en';

const app = document.querySelector('#app');

function safeContactLink(href, label) {
  if (String(href).startsWith('tel:')) {
    return `<a class="contact-card" href="${escapeHtml(href)}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(href.slice(4))} ↗</strong></a>`;
  }
  try {
    const url = new URL(href);
    if (url.protocol !== 'https:') return '';
    return `<a class="contact-card" href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(label)}</span><strong>${escapeHtml(url.hostname)} ↗</strong></a>`;
  } catch {
    return '';
  }
}

function offlinePackage() {
  try {
    const value = JSON.parse(localStorage.getItem(offlineKey));
    return value && Array.isArray(value.records) ? value : null;
  } catch {
    return null;
  }
}

function renderRecord(record) {
  const copy = getCopy(state.lang);
  return `<article class="result-card">
    <span class="record-tag">${escapeHtml((record.category || 'GUIDANCE').replaceAll('_', ' '))}</span>
    <h3>${escapeHtml(record.title)}</h3>
    ${record.description ? `<p>${escapeHtml(record.description)}</p>` : ''}
    ${record.warning_signs?.length ? `<strong>${escapeHtml(copy.recordWarnings)}</strong><ul>${record.warning_signs.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>` : ''}
    ${record.recommended_actions?.length ? `<strong>${escapeHtml(copy.recordActions)}</strong><ul>${record.recommended_actions.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>` : ''}
    ${record.source ? safeLink(record.source) : (record.citations || []).map(safeLink).join(' ')}
    ${record.last_verified ? `<small>${escapeHtml(copy.recordReviewed)}: ${escapeHtml(record.last_verified)}</small>` : ''}
  </article>`;
}

function renderScamResult(copy) {
  const data = state.scamResponse;
  if (!data) return '';
  if (data.errorMessage) return `<p class="notice error">${escapeHtml(data.errorMessage)}</p>`;

  const matches = data.documented_matches || [];
  const { found, generalAdvice } = explainWarningSigns(
    data.submittedText,
    matches,
    state.lang,
    data.found_indicators || [],
  );

  return `
    <div class="result-heading">
      <span>${escapeHtml(matches.length ? copy.resultFoundBadge : copy.resultNoMatchBadge)}</span>
      <h3>${escapeHtml(matches.length ? copy.resultFoundTitle : copy.resultNoMatchTitle)}</h3>
      <p class="notice">${escapeHtml(data.analysis_mode === 'semantic' ? copy.semanticMode : copy.keywordMode)} · ${escapeHtml(copy.resultSub)}</p>
    </div>
    <div class="explain-grid">
      <section class="signal-card found" aria-label="${escapeHtml(copy.foundHeading)}">
        <h4>${escapeHtml(copy.foundHeading)}</h4>
        <p class="notice">${escapeHtml(copy.foundSub)}</p>
        ${
          found.length
            ? `<ul class="signal-list">${found
                .map(
                  item => `<li class="signal-item"><span class="signal-badge">${escapeHtml(item.label)}</span><small>${escapeHtml(item.reason)}</small></li>`,
                )
                .join('')}</ul>`
            : `<p class="notice">${escapeHtml(copy.noFoundCues)}</p>`
        }
      </section>
      <section class="signal-card general" aria-label="${escapeHtml(copy.generalHeading)}">
        <h4>${escapeHtml(copy.generalHeading)}</h4>
        <p class="notice">${escapeHtml(copy.generalSub)}</p>
        ${
          generalAdvice.length
            ? `<ul class="signal-list">${generalAdvice
                .map(
                  item => `<li class="signal-item"><span class="signal-badge">${escapeHtml(item.sourceTitle)}</span><span>${escapeHtml(item.text)}</span></li>`,
                )
                .join('')}</ul>`
            : `<p class="notice">${escapeHtml(copy.noGeneralCues)}</p>`
        }
      </section>
    </div>
    ${matches.map(renderRecord).join('')}
    ${(data.limitations || []).map(x => `<p class="notice">${escapeHtml(x)}</p>`).join('')}
    <p><a class="source-link" href="#recovery">${escapeHtml(copy.nextStepsLink)} ↗</a></p>
  `;
}

function renderRecoveryChecklist(copy) {
  const scenarios = getRecoveryScenarios(state.lang);
  const current = scenarios[state.recoveryKey] || scenarios.money;
  const checkedSet = new Set(state.recoveryChecked[current.id] || []);
  const pct = Math.round((checkedSet.size / current.steps.length) * 100);

  return `
    <article class="result-card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <span class="record-tag">${escapeHtml(current.badge)}</span>
        <span class="reviewed-pill">${escapeHtml(copy.offlineReviewedPrefix)} ${escapeHtml(current.lastReviewed)}</span>
      </div>
      <h3>${escapeHtml(current.title)}</h3>
      <p class="notice">${escapeHtml(current.urgencyNote)}</p>
      <div class="progress-wrap">
        <div class="progress-bar" aria-hidden="true"><div class="progress-fill" style="width:${pct}%"></div></div>
        <strong>${checkedSet.size} / ${current.steps.length} ${escapeHtml(copy.recoveryProgress)}</strong>
      </div>
      <ul class="checklist">
        ${current.steps
          .map((step, index) => {
            const isChecked = checkedSet.has(index);
            return `<li><label class="check-item ${isChecked ? 'checked' : ''}"><input type="checkbox" data-recovery-step="${index}" ${isChecked ? 'checked' : ''}><span>${escapeHtml(step)}</span></label></li>`;
          })
          .join('')}
      </ul>
      ${safeLink({ title: current.sourceTitle, url: current.source })}
      <p class="notice" style="margin-top:12px;">${escapeHtml(copy.recoveryDisclaimer)}</p>
    </article>
  `;
}

function renderUpiDetails(copy) {
  const scenarios = getUpiScenarios(state.lang);
  const active = scenarios.find(s => s.id === state.upiScenarioId) || scenarios[0];
  return `
    <article class="result-card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <span class="record-tag">${escapeHtml(active.riskTag)}</span>
        <span class="reviewed-pill">${escapeHtml(copy.offlineReviewedPrefix)} ${escapeHtml(active.lastReviewed)}</span>
      </div>
      <h3>${escapeHtml(active.title)}</h3>
      <p>${escapeHtml(active.guidance)}</p>
      <ul>${active.nextSteps.map(step => `<li>${escapeHtml(step)}</li>`).join('')}</ul>
      <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:10px;">
        ${safeLink({ title: active.sourceTitle, url: active.sourceUrl })}
        <a class="source-link" href="tel:1930">${escapeHtml(copy.sosCall)} ↗</a>
      </div>
    </article>
  `;
}

function renderGuardianResult(copy) {
  const res = state.guardianResult;
  if (!res) return '';
  if (res.kind === 'paused') return `<article class="result-card"><p class="notice">${escapeHtml(copy.guardianPausedMsg)}</p></article>`;
  if (res.kind === 'disabled') return `<article class="result-card"><p class="notice">${escapeHtml(copy.guardianAppDisabledMsg)}</p></article>`;
  if (res.kind === 'need_opt_in') return `<article class="result-card"><p class="notice error">${escapeHtml(copy.guardianCloudNeedOptIn)}</p></article>`;
  if (res.kind === 'error') return `<article class="result-card"><p class="notice error">${escapeHtml(res.message)}</p></article>`;
  if (res.kind === 'local') {
    const { found } = explainWarningSigns(res.text, [], state.lang);
    return `
      <article class="result-card">
        <span class="record-tag">${escapeHtml(copy.guardianLocalResultTitle)}</span>
        <p class="notice">${escapeHtml(copy.guardianLocalPrivacy)}</p>
        ${
          found.length
            ? `<ul class="signal-list">${found
                .map(item => `<li class="signal-item"><span class="signal-badge">${escapeHtml(item.label)}</span><small>${escapeHtml(item.reason)}</small></li>`)
                .join('')}</ul>`
            : `<p class="notice">${escapeHtml(copy.noFoundCues)}</p>`
        }
      </article>
    `;
  }
  const data = res.data;
  const { found } = explainWarningSigns(res.text, data.documented_matches || [], state.lang, data.found_indicators || []);
  return `
    <article class="result-card">
      <span class="record-tag">${escapeHtml(data.analysis_mode || 'guardian')} · ${escapeHtml(data.status || '')}</span>
      <h3>${escapeHtml(data.alert_title || 'Review carefully')}</h3>
      ${
        found.length
          ? `<ul class="signal-list">${found
              .map(item => `<li class="signal-item"><span class="signal-badge">${escapeHtml(item.label)}</span><small>${escapeHtml(item.reason)}</small></li>`)
              .join('')}</ul>`
          : ''
      }
      ${data.recommended_actions?.length ? `<ul>${data.recommended_actions.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>` : ''}
      ${(data.sources || []).map(safeLink).join(' ')}
      <p class="notice" style="margin-top:10px;">${escapeHtml(data.disclaimer || '')}</p>
      <small>Request ID: ${escapeHtml(data.request_id || 'local')}</small>
    </article>
  `;
}

function renderOfflineSavedRecords(copy) {
  const saved = offlinePackage();
  if (!saved) {
    return `<p class="notice">${escapeHtml(copy.offlineNoneSaved)}</p>`;
  }
  const terms = state.offlineQuery.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtered = saved.records.filter(r => {
    if (state.offlineFilter !== 'all' && r.module !== state.offlineFilter) return false;
    if (!terms.length) return true;
    const hay = `${r.title} ${r.search_text} ${r.description}`.toLocaleLowerCase();
    return terms.some(t => hay.includes(t));
  });
  return filtered.length
    ? filtered.slice(0, 12).map(r => renderRecord({ ...r, source: { title: r.source_title, url: r.source_url } })).join('')
    : `<p class="notice">${escapeHtml(copy.offlineNoMatch)}</p>`;
}

function healthStatusText(copy) {
  if (state.healthStatus === 'ok') return copy.healthOk;
  if (state.healthStatus === 'degraded') return copy.healthDegraded;
  if (state.healthStatus === 'offline') return copy.healthOffline;
  return copy.checkingHealth;
}

function renderApp() {
  const copy = getCopy(state.lang);
  const recoveryScenarios = getRecoveryScenarios(state.lang);
  const upiScenarios = getUpiScenarios(state.lang);
  const upiVerdict = evaluateUpiFlow(
    { expectingMoney: state.upiExpectingMoney, askedForPinOrQr: state.upiAskedForPinOrQr },
    state.lang,
  );
  const offlineKit = getOfflineSafetyKit(state.lang);
  const samples = getSampleMessages(state.lang);
  const saved = offlinePackage();
  const latestReview = saved?.records?.reduce((acc, r) => (r.last_verified > acc ? r.last_verified : acc), '') || offlineKit.lastReviewed;
  const savedAtLabel = saved?.savedAt || 'cached';

  document.documentElement.lang = state.lang;
  document.querySelector('.skip-link').textContent = copy.skipLink;

  app.innerHTML = `
    <header class="header">
      <a class="brand" href="#home">
        <span class="brand-icon">${shieldMark}</span>
        <span>jan<span class="brand-light">suraksha</span><small>${escapeHtml(copy.brandSub)}</small></span>
      </a>
      <nav aria-label="${escapeHtml(copy.mainNavigation)}">
        <a href="#check">${escapeHtml(copy.nav.check)}</a>
        <a href="#recovery">${escapeHtml(copy.nav.recovery)}</a>
        <a href="#upi">${escapeHtml(copy.nav.upi)}</a>
        <a href="#guardian">${escapeHtml(copy.nav.guardian)}</a>
        <a href="#guidance">${escapeHtml(copy.nav.guidance)}</a>
        <a href="#resources">${escapeHtml(copy.nav.resources)}</a>
        <a href="#offline">${escapeHtml(copy.nav.offline)}</a>
      </nav>
      <div class="header-tools">
        <label class="language-control">
          <span>🌐</span>
          <select id="lang-select" aria-label="${escapeHtml(copy.interfaceLanguage)}">
            ${Object.entries(languages)
              .map(([code, label]) => `<option value="${escapeHtml(code)}" ${code === state.lang ? 'selected' : ''}>${escapeHtml(label)}</option>`)
              .join('')}
          </select>
        </label>
        <a class="header-cta" href="#check">${escapeHtml(copy.headerCta)} <span>↗</span></a>
      </div>
    </header>

    <nav class="mobile-nav" aria-label="${escapeHtml(copy.mobileNavigation)}">
      <a href="#home">${escapeHtml(copy.nav.home)}</a>
      <a href="#check">${escapeHtml(copy.nav.check)}</a>
      <a href="#recovery">${escapeHtml(copy.nav.recovery)}</a>
      <a href="#upi">${escapeHtml(copy.nav.upi)}</a>
      <a href="#guardian">${escapeHtml(copy.nav.guardian)}</a>
      <a href="#guidance">${escapeHtml(copy.nav.guidance)}</a>
      <a href="#resources">${escapeHtml(copy.nav.resources)}</a>
      <a href="#offline">${escapeHtml(copy.nav.offline)}</a>
    </nav>

    <main id="home">
      <section class="hero">
        <div class="hero-inner">
          <div class="hero-copy">
            <div class="eyebrow"><span class="pulse"></span> ${escapeHtml(copy.heroEyebrow)}</div>
            <h1>${escapeHtml(copy.heroTitleA)}<br><em>${escapeHtml(copy.heroTitleB)}</em></h1>
            <p>${escapeHtml(copy.heroLead)}</p>
            <div class="hero-actions">
              <a class="button light" href="#check">${escapeHtml(copy.heroPrimary)} <span>↗</span></a>
              <a class="button sos-btn" href="#recovery">🚨 ${escapeHtml(copy.heroSecondary)}</a>
            </div>
            <div class="trust">
              <span class="avatars">✳</span>
              <span>${escapeHtml(copy.heroTrustSub)}<strong>${escapeHtml(copy.heroTrustTitle)}</strong></span>
            </div>
          </div>
          <div class="hero-art" aria-hidden="true">
            <div class="orbit orbit-one"></div>
            <div class="orbit orbit-two"></div>
            <div class="float-node node-tl">1930 · SOS READY</div>
            <div class="float-node node-tr">NO PIN TO RECEIVE</div>
            <div class="float-node node-bl">OFFLINE KIT · ${escapeHtml(offlineKit.lastReviewed)}</div>
            <div class="shield"><div class="shield-inner">${shieldMark}</div></div>
            <div class="art-card">
              <span>✦</span>
              <div><strong>${escapeHtml(copy.artCardTitle)}</strong><small>${escapeHtml(copy.artCardSub)}</small></div>
            </div>
          </div>
        </div>
        <div class="hero-bottom">
          <span>${escapeHtml(copy.heroBottomLeft)}</span>
          <span>${escapeHtml(copy.heroBottomRight)}</span>
        </div>
      </section>

      <section class="ticker" aria-hidden="true">
        <div class="ticker-track">
          ${[...copy.ticker, ...copy.ticker].map(item => `<span>✳ &nbsp; ${escapeHtml(item)}</span>`).join('')}
        </div>
      </section>

      <section class="intro section">
        <div>
          <div class="section-tag">${escapeHtml(copy.introTag)}</div>
          <h2>${escapeHtml(copy.introTitleA)}<br><em>${escapeHtml(copy.introTitleB)}</em></h2>
        </div>
        <p>${escapeHtml(copy.introLead)}</p>
      </section>

      <section class="features section" aria-label="Safety tools">
        ${copy.features
          .map(
            (feat, idx) => `
          <a href="${escapeHtml(feat.href)}" class="feature">
            <div class="feature-top">
              <span class="feature-icon">${featureIcons[idx] || ''}</span>
              <span class="feature-num">${escapeHtml(feat.num)}</span>
            </div>
            <div>
              <h3>${escapeHtml(feat.title)}</h3>
              <p>${escapeHtml(feat.desc)}</p>
            </div>
            <span class="feature-arrow">↗</span>
          </a>`,
          )
          .join('')}
      </section>

      <section class="checker section" id="check">
        <div class="checker-copy">
          <div class="section-tag">${escapeHtml(copy.checkTag)}</div>
          <h2>${escapeHtml(copy.checkTitleA)}<br><em>${escapeHtml(copy.checkTitleB)}</em></h2>
          <p>${escapeHtml(copy.checkLead)}</p>
          <div class="privacy-note">
            <span>⌁</span>
            <div><strong>${escapeHtml(copy.privacyTitle)}</strong><br>${escapeHtml(copy.privacyBody)}</div>
          </div>
          <p class="language-notice">${escapeHtml(copy.langNote)}</p>
        </div>
        <div class="form-card">
          <div class="form-top">
            <span>${escapeHtml(copy.formTopTitle)}</span>
            <span class="status-dot">● &nbsp; ${escapeHtml(copy.formTopBadge)}</span>
          </div>
          <p id="service-status" class="notice service-status" role="status">${escapeHtml(healthStatusText(copy))}</p>
          <form id="scam-form">
            <label for="message">${escapeHtml(copy.messageLabel)}</label>
            <div class="chip-row" aria-label="${escapeHtml(copy.sampleLabel)}">
              ${samples
                .map((sample, idx) => `<button type="button" class="chip-btn" data-sample-idx="${idx}">${escapeHtml(sample.label)}</button>`)
                .join('')}
            </div>
            <textarea id="message" maxlength="4000" required placeholder="${escapeHtml(copy.messagePlaceholder)}">${escapeHtml(state.messageText)}</textarea>
            <div class="form-meta">
              <span>${escapeHtml(copy.formHint)}</span>
              <span id="count">${state.messageText.length} / 4000</span>
            </div>
            <label for="source">${escapeHtml(copy.sourceLabel)}</label>
            <select id="source">
              ${Object.entries(copy.sources)
                .map(([val, lbl]) => `<option value="${escapeHtml(val)}" ${state.messageSource === val ? 'selected' : ''}>${escapeHtml(lbl)}</option>`)
                .join('')}
            </select>
            <button class="button dark" type="submit">${escapeHtml(copy.analyzeBtn)} <span>↗</span></button>
          </form>
          <div id="scam-result" class="result" aria-live="polite">${renderScamResult(copy)}</div>
        </div>
      </section>

      <section class="section recovery" id="recovery">
        <div class="section-tag">${escapeHtml(copy.recoveryTag)}</div>
        <h2>${escapeHtml(copy.recoveryTitleA)} <em>${escapeHtml(copy.recoveryTitleB)}</em></h2>
        <p class="notice">${escapeHtml(copy.recoveryLead)}</p>
        <div class="sos-banner">
          <div>
            <h3>🚨 ${escapeHtml(copy.sosTitle)}</h3>
            <p>${escapeHtml(copy.sosText)}</p>
          </div>
          <div class="sos-actions">
            <a class="sos-call" href="tel:1930">📞 ${escapeHtml(copy.sosCall)}</a>
            <a class="sos-portal" href="https://cybercrime.gov.in/Webform/cyber_suspect.aspx" target="_blank" rel="noopener noreferrer">${escapeHtml(copy.sosPortal)} ↗</a>
          </div>
        </div>
        <label>${escapeHtml(copy.recoveryPickLabel)}</label>
        <div class="scenario-grid" role="group" aria-label="${escapeHtml(copy.recoveryPickLabel)}">
          ${Object.values(recoveryScenarios)
            .map(
              item => `
            <button type="button" class="scenario-tile ${state.recoveryKey === item.id ? 'active' : ''}" data-recovery-key="${escapeHtml(item.id)}">
              <span class="scenario-badge">${escapeHtml(item.badge)}</span>
              <strong>${escapeHtml(item.title)}</strong>
            </button>`,
            )
            .join('')}
        </div>
        <div id="recovery-result" aria-live="polite">${renderRecoveryChecklist(copy)}</div>
      </section>

      <section class="section upi" id="upi">
        <div class="section-tag">${escapeHtml(copy.upiTag)}</div>
        <h2>${escapeHtml(copy.upiTitleA)} <em>${escapeHtml(copy.upiTitleB)}</em></h2>
        <p class="notice">${escapeHtml(copy.upiLead)}</p>
        <div class="upi-flow-banner">
          <div class="flow-pill in">✓ ${escapeHtml(copy.upiFlowIn)}</div>
          <div class="flow-pill out">✕ ${escapeHtml(copy.upiFlowOut)}</div>
        </div>
        <div class="upi-grid">
          <div class="panel-card">
            <h3>${escapeHtml(copy.upiQuizTitle)}</h3>
            <p class="notice">${escapeHtml(copy.upiQ1)}</p>
            <div class="chip-row">
              <button type="button" class="chip-btn" data-upi-q1="true" aria-pressed="${state.upiExpectingMoney}">${escapeHtml(copy.upiYes)}</button>
              <button type="button" class="chip-btn" data-upi-q1="false" aria-pressed="${!state.upiExpectingMoney}">${escapeHtml(copy.upiNo)}</button>
            </div>
            <p class="notice">${escapeHtml(copy.upiQ2)}</p>
            <div class="chip-row">
              <button type="button" class="chip-btn" data-upi-q2="true" aria-pressed="${state.upiAskedForPinOrQr}">${escapeHtml(copy.upiYes)}</button>
              <button type="button" class="chip-btn" data-upi-q2="false" aria-pressed="${!state.upiAskedForPinOrQr}">${escapeHtml(copy.upiNo)}</button>
            </div>
            <div class="verdict-box ${escapeHtml(upiVerdict.status)}">
              <strong>${escapeHtml(upiVerdict.headline)}</strong>
              <p style="margin:6px 0;">${escapeHtml(upiVerdict.detail)}</p>
              <small>${escapeHtml(upiVerdict.action)}</small>
            </div>
            <p style="margin-top:12px;">
              <a class="source-link" href="https://rbi.org.in/commonman/Upload/english/Content/PDFs/English%20BEAWARE.pdf" target="_blank" rel="noopener noreferrer">${escapeHtml(copy.upiRbiCta)} ↗</a>
            </p>
          </div>
          <div>
            <label>${escapeHtml(copy.upiScenariosTitle)}</label>
            <div class="chip-row">
              ${upiScenarios
                .map(
                  item => `<button type="button" class="chip-btn" data-upi-scenario="${escapeHtml(item.id)}" aria-pressed="${state.upiScenarioId === item.id}">${escapeHtml(item.title)}</button>`,
                )
                .join('')}
            </div>
            <div id="upi-result" aria-live="polite">${renderUpiDetails(copy)}</div>
          </div>
        </div>
      </section>

      <section class="section guardian" id="guardian">
        <div class="section-tag">${escapeHtml(copy.guardianTag)}</div>
        <h2>${escapeHtml(copy.guardianTitleA)} <em>${escapeHtml(copy.guardianTitleB)}</em></h2>
        <p class="notice">${escapeHtml(copy.guardianLead)}</p>
        <p class="reviewed-pill" style="margin-top:10px;">📱 ${escapeHtml(copy.guardianBadge)}</p>
        <div class="guardian-grid">
          <div class="panel-card">
            <label class="toggle-row">
              <span><strong>${escapeHtml(copy.guardianMasterLabel)}</strong><br><small>${escapeHtml(state.guardianActive ? copy.guardianActive : copy.guardianPaused)}</small></span>
              <input id="guardian-master" type="checkbox" ${state.guardianActive ? 'checked' : ''}>
            </label>
            <strong style="display:block;margin:14px 0 8px;font-size:14px;">${escapeHtml(copy.guardianAppsTitle)}</strong>
            ${['sms', 'whatsapp', 'gmail']
              .map(
                appName => `
              <label class="toggle-row">
                <span>${escapeHtml(copy.sources[appName])}</span>
                <input type="checkbox" data-guardian-app="${escapeHtml(appName)}" ${state.guardianApps[appName] ? 'checked' : ''}>
              </label>`,
              )
              .join('')}
            <strong style="display:block;margin:14px 0 8px;font-size:14px;">${escapeHtml(copy.guardianCloudTitle)}</strong>
            <label class="toggle-row">
              <span>${escapeHtml(copy.guardianCloudToggle)}</span>
              <input id="guardian-cloud" type="checkbox" ${state.guardianCloudOptIn ? 'checked' : ''}>
            </label>
          </div>
          <div class="panel-card">
            <label for="guardian-app-select">${escapeHtml(copy.sourceLabel)}</label>
            <select id="guardian-app-select" style="margin-bottom:12px;">
              ${['sms', 'whatsapp', 'gmail']
                .map(val => `<option value="${escapeHtml(val)}" ${state.guardianApp === val ? 'selected' : ''}>${escapeHtml(copy.sources[val])}</option>`)
                .join('')}
            </select>
            <label for="guardian-preview">${escapeHtml(copy.guardianPreviewLabel)}</label>
            <div class="chip-row">
              ${samples
                .map((sample, idx) => `<button type="button" class="chip-btn" data-guardian-sample="${idx}">${escapeHtml(sample.label)}</button>`)
                .join('')}
            </div>
            <textarea id="guardian-preview" maxlength="1000" placeholder="${escapeHtml(copy.guardianPreviewPlaceholder)}">${escapeHtml(state.guardianPreview)}</textarea>
            <div class="guardian-actions">
              <button type="button" id="guardian-local-btn" class="outline-button">${escapeHtml(copy.guardianRunLocal)}</button>
              <button type="button" id="guardian-cloud-btn" class="button dark">${escapeHtml(copy.guardianRunCloud)} ↗</button>
            </div>
            <div id="guardian-result" aria-live="polite">${renderGuardianResult(copy)}</div>
          </div>
        </div>
      </section>

      <section class="guidance section" id="guidance">
        <div class="section-tag">${escapeHtml(copy.guidanceTag)}</div>
        <div class="guidance-head">
          <h2>${escapeHtml(copy.guidanceTitleA)}<br><em>${escapeHtml(copy.guidanceTitleB)}</em></h2>
          <p>${escapeHtml(copy.guidanceLead)}</p>
        </div>
        <form id="legal-form" class="search">
          <label class="sr-only" for="query">${escapeHtml(copy.guidanceBtn)}</label>
          <input id="query" required maxlength="1000" value="${escapeHtml(state.legalQuery)}" placeholder="${escapeHtml(copy.guidancePlaceholder)}">
          <button type="submit">${escapeHtml(copy.guidanceBtn)} ↗</button>
        </form>
        <div id="legal-result" class="result" aria-live="polite">
          ${
            state.legalData
              ? state.legalData.error
                ? `<p class="notice error">${escapeHtml(state.legalData.error)}</p>`
                : (state.legalData.records?.length
                    ? state.legalData.records.map(renderRecord).join('')
                    : `<p class="notice">${escapeHtml(copy.guidanceNoMatch)}</p>`) +
                  `<p class="notice">${escapeHtml(state.legalData.disclaimer || '')}</p>`
              : ''
          }
        </div>
      </section>

      <section class="resources section" id="resources">
        <div class="section-tag">${escapeHtml(copy.resourcesTag)}</div>
        <div class="resource-head">
          <div>
            <h2>${escapeHtml(copy.resourcesTitleA)}<br><em>${escapeHtml(copy.resourcesTitleB)}</em></h2>
            <p>${escapeHtml(copy.resourcesLead)}</p>
          </div>
          <button id="load-resources" class="outline-button">${escapeHtml(copy.resourcesBtn)} ↗</button>
        </div>
        <div id="resource-result" class="resource-grid" aria-live="polite">
          ${
            state.resourcesData
              ? state.resourcesData.error
                ? `<p class="notice error">${escapeHtml(state.resourcesData.error)}</p>`
                : (state.resourcesData.resources || []).map(renderRecord).join('')
              : ''
          }
        </div>
        <div class="report-banner">
          <div>
            <span>${escapeHtml(copy.reportBannerLabel)}</span>
            <h3>${escapeHtml(copy.reportBannerTitle)}</h3>
          </div>
          <a href="https://cybercrime.gov.in/Webform/cyber_suspect.aspx" target="_blank" rel="noopener noreferrer">${escapeHtml(copy.reportBannerCta)} ↗</a>
        </div>
      </section>

      <section class="section offline" id="offline">
        <div class="section-tag">${escapeHtml(copy.offlineTag)}</div>
        <div class="resource-head">
          <div>
            <h2>${escapeHtml(copy.offlineTitleA)}<br><em>${escapeHtml(copy.offlineTitleB)}</em></h2>
            <p>${escapeHtml(copy.offlineLead)}</p>
          </div>
          <div class="offline-actions">
            <button id="save-offline" class="outline-button">${escapeHtml(copy.offlineSaveBtn)} ↗</button>
            <button id="clear-offline" class="outline-button" type="button" ${saved ? '' : 'disabled'}>${escapeHtml(copy.offlineClearBtn)}</button>
          </div>
        </div>

        <div class="offline-kit-grid">
          <article class="panel-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
              <h3 style="margin:0;">${escapeHtml(copy.offlineKitTitle)}</h3>
              <span class="reviewed-pill">${escapeHtml(copy.offlineReviewedPrefix)} ${escapeHtml(offlineKit.lastReviewed)}</span>
            </div>
            <ol style="margin:0;padding-left:20px;display:grid;gap:8px;">
              ${offlineKit.emergencyChecklist.map(step => `<li>${escapeHtml(step)}</li>`).join('')}
            </ol>
          </article>
          <article class="panel-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <h3 style="margin:0;">${escapeHtml(copy.offlineContactsTitle)}</h3>
              <span class="reviewed-pill">${escapeHtml(copy.offlineReviewedPrefix)} ${escapeHtml(offlineKit.lastReviewed)}</span>
            </div>
            <div class="contact-grid">
              ${offlineKit.contacts.map(c => safeContactLink(c.href, `${c.label} · ${c.value}`)).join('')}
            </div>
          </article>
        </div>

        <p id="offline-status" class="notice" role="status">
          ${escapeHtml(
            state.offlineMessage ||
              (saved
                ? copy.offlineSavedFmt(saved.records.length, saved.version, latestReview, savedAtLabel)
                : copy.offlineNoneSaved),
          )}
        </p>

        <div class="chip-row">
          <button type="button" class="chip-btn" data-offline-filter="all" aria-pressed="${state.offlineFilter === 'all'}">${escapeHtml(copy.offlineFilterAll)}</button>
          <button type="button" class="chip-btn" data-offline-filter="fraud" aria-pressed="${state.offlineFilter === 'fraud'}">${escapeHtml(copy.offlineFilterFraud)}</button>
          <button type="button" class="chip-btn" data-offline-filter="legal" aria-pressed="${state.offlineFilter === 'legal'}">${escapeHtml(copy.offlineFilterLegal)}</button>
        </div>
        <form id="offline-form" class="search">
          <label class="sr-only" for="offline-query">${escapeHtml(copy.offlineSearchPlaceholder)}</label>
          <input id="offline-query" value="${escapeHtml(state.offlineQuery)}" placeholder="${escapeHtml(copy.offlineSearchPlaceholder)}">
          <button type="submit">${escapeHtml(copy.offlineSearchBtn)} ↗</button>
        </form>
        <div id="offline-results" class="resource-grid" aria-live="polite">${renderOfflineSavedRecords(copy)}</div>
      </section>
    </main>

    <footer>
      <div>
        <a class="brand footer-brand" href="#home">
          <span class="brand-icon">${shieldMark}</span>
          <span>jan<span class="brand-light">suraksha</span></span>
        </a>
        <p>${escapeHtml(copy.footerTagline)}</p>
      </div>
      <div>
        <strong>${escapeHtml(copy.footerExplore)}</strong>
        <a href="#check">${escapeHtml(copy.nav.check)}</a>
        <a href="#recovery">${escapeHtml(copy.nav.recovery)}</a>
        <a href="#upi">${escapeHtml(copy.nav.upi)}</a>
        <a href="#guardian">${escapeHtml(copy.nav.guardian)}</a>
        <a href="#offline">${escapeHtml(copy.nav.offline)}</a>
      </div>
      <div>
        <strong>${escapeHtml(copy.footerRememberTitle)}</strong>
        <p>${escapeHtml(copy.footerRememberText)}</p>
      </div>
      <p class="independent-note">${escapeHtml(copy.footerIndependent)}</p>
      <div class="footer-bottom">${escapeHtml(copy.footerCopyright)}</div>
    </footer>
  `;

  bindEvents();
  showView(false);
}

function getViews() {
  return {
    home: [...document.querySelectorAll('.hero, .ticker, .intro, .features')],
    check: [document.querySelector('#check')],
    recovery: [document.querySelector('#recovery')],
    upi: [document.querySelector('#upi')],
    guardian: [document.querySelector('#guardian')],
    guidance: [document.querySelector('#guidance')],
    resources: [document.querySelector('#resources')],
    offline: [document.querySelector('#offline')],
  };
}

function showView(shouldScroll = true) {
  const views = getViews();
  const name = location.hash.slice(1) || 'home';
  const active = Object.hasOwn(views, name) ? name : 'home';
  for (const [view, sections] of Object.entries(views)) {
    for (const section of sections) {
      const visible = view === active;
      section.hidden = !visible;
      if (visible && shouldScroll) {
        section.classList.remove('view-enter');
        void section.offsetWidth;
        section.classList.add('view-enter');
      }
    }
  }
  document.querySelectorAll('.header nav a, .mobile-nav a').forEach(link => {
    if (link.getAttribute('href') === `#${active}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.title = `${active === 'home' ? 'JanSuraksha' : `${active.toUpperCase()} | JanSuraksha`} | Digital safety`;
  if (shouldScroll) window.scrollTo(0, 0);
}

async function request(path, options = {}) {
  const response = await fetch(`${api}${path}`, options);
  if (!response.ok) {
    throw new Error(
      response.status === 429
        ? 'Too many requests. Please wait a moment and try again.'
        : 'We could not complete your request. Please try again.',
    );
  }
  return response.json();
}

const post = (path, body) =>
  request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

function bindEvents() {
  const copy = getCopy(state.lang);

  document.querySelector('#lang-select').addEventListener('change', e => {
    state.lang = e.target.value;
    localStorage.setItem(langPrefKey, state.lang);
    renderApp();
  });

  // Hero subtle 3D parallax on shield
  const heroArt = document.querySelector('.hero-art');
  const shield = document.querySelector('.shield');
  if (heroArt && shield && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroArt.addEventListener('mousemove', event => {
      const rect = heroArt.getBoundingClientRect();
      const dx = (event.clientX - rect.left) / rect.width - 0.5;
      const dy = (event.clientY - rect.top) / rect.height - 0.5;
      shield.style.transform = `rotateY(${(dx * 16).toFixed(1)}deg) rotateX(${(-dy * 12).toFixed(1)}deg)`;
    });
    heroArt.addEventListener('mouseleave', () => {
      shield.style.transform = '';
    });
  }

  // Message check events
  const msgInput = document.querySelector('#message');
  const countEl = document.querySelector('#count');
  msgInput.addEventListener('input', () => {
    state.messageText = msgInput.value;
    countEl.textContent = `${state.messageText.length} / 4000`;
  });
  document.querySelector('#source').addEventListener('change', e => {
    state.messageSource = e.target.value;
  });
  document.querySelectorAll('[data-sample-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sample = getSampleMessages(state.lang)[Number(btn.dataset.sampleIdx)];
      if (!sample) return;
      state.messageText = sample.text;
      msgInput.value = sample.text;
      countEl.textContent = `${sample.text.length} / 4000`;
      msgInput.focus();
    });
  });

  document.querySelector('#scam-form').addEventListener('submit', async e => {
    e.preventDefault();
    const target = document.querySelector('#scam-result');
    const submittedText = msgInput.value.trim();
    if (!submittedText) {
      state.scamResponse = { errorMessage: copy.emptyMsgError };
      target.innerHTML = renderScamResult(copy);
      return;
    }
    const btn = e.currentTarget.querySelector('button[type="submit"]');
    btn.disabled = true;
    target.innerHTML = `<p class="notice">${escapeHtml(copy.working)}</p>`;
    try {
      const data = await post('/api/v1/scam/analyze', {
        text: submittedText,
        source_app: state.messageSource,
        language: state.lang,
        result_limit: 3,
      });
      state.scamResponse = { ...data, submittedText };
    } catch {
      // If backend is unreachable, fall back transparently to local indicator check without failing demo
      state.scamResponse = {
        submittedText,
        analysis_mode: 'keyword_fallback',
        found_indicators: [],
        documented_matches: [],
        limitations: [copy.healthOffline],
      };
    } finally {
      btn.disabled = false;
      target.innerHTML = renderScamResult(copy);
    }
  });

  // Recovery guide events
  document.querySelectorAll('[data-recovery-key]').forEach(tile => {
    tile.addEventListener('click', () => {
      state.recoveryKey = tile.dataset.recoveryKey;
      document.querySelectorAll('[data-recovery-key]').forEach(el => el.classList.toggle('active', el === tile));
      document.querySelector('#recovery-result').innerHTML = renderRecoveryChecklist(copy);
      bindRecoveryCheckboxes();
    });
  });
  bindRecoveryCheckboxes();

  // UPI & QR interactive events
  document.querySelectorAll('[data-upi-q1]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.upiExpectingMoney = btn.dataset.upiQ1 === 'true';
      renderApp();
    });
  });
  document.querySelectorAll('[data-upi-q2]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.upiAskedForPinOrQr = btn.dataset.upiQ2 === 'true';
      renderApp();
    });
  });
  document.querySelectorAll('[data-upi-scenario]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.upiScenarioId = btn.dataset.upiScenario;
      document.querySelectorAll('[data-upi-scenario]').forEach(el => el.setAttribute('aria-pressed', String(el === btn)));
      document.querySelector('#upi-result').innerHTML = renderUpiDetails(copy);
    });
  });

  // Guardian companion events
  document.querySelector('#guardian-master').addEventListener('change', e => {
    state.guardianActive = e.target.checked;
    renderApp();
  });
  document.querySelectorAll('[data-guardian-app]').forEach(cb => {
    cb.addEventListener('change', () => {
      state.guardianApps[cb.dataset.guardianApp] = cb.checked;
    });
  });
  document.querySelector('#guardian-cloud').addEventListener('change', e => {
    state.guardianCloudOptIn = e.target.checked;
  });
  document.querySelector('#guardian-app-select').addEventListener('change', e => {
    state.guardianApp = e.target.value;
  });
  const guardianInput = document.querySelector('#guardian-preview');
  guardianInput.addEventListener('input', () => {
    state.guardianPreview = guardianInput.value;
  });
  document.querySelectorAll('[data-guardian-sample]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sample = getSampleMessages(state.lang)[Number(btn.dataset.guardianSample)];
      if (!sample) return;
      state.guardianPreview = sample.text;
      guardianInput.value = sample.text;
    });
  });
  document.querySelector('#guardian-local-btn').addEventListener('click', () => {
    const target = document.querySelector('#guardian-result');
    if (!state.guardianActive) {
      state.guardianResult = { kind: 'paused' };
    } else if (!state.guardianApps[state.guardianApp]) {
      state.guardianResult = { kind: 'disabled' };
    } else if (!guardianInput.value.trim()) {
      state.guardianResult = { kind: 'error', message: copy.emptyMsgError };
    } else {
      state.guardianResult = { kind: 'local', text: guardianInput.value.trim() };
    }
    target.innerHTML = renderGuardianResult(copy);
  });
  document.querySelector('#guardian-cloud-btn').addEventListener('click', async e => {
    const target = document.querySelector('#guardian-result');
    if (!state.guardianActive) {
      state.guardianResult = { kind: 'paused' };
      target.innerHTML = renderGuardianResult(copy);
      return;
    }
    if (!state.guardianApps[state.guardianApp]) {
      state.guardianResult = { kind: 'disabled' };
      target.innerHTML = renderGuardianResult(copy);
      return;
    }
    if (!state.guardianCloudOptIn) {
      state.guardianResult = { kind: 'need_opt_in' };
      target.innerHTML = renderGuardianResult(copy);
      return;
    }
    const text = guardianInput.value.trim();
    if (!text) {
      state.guardianResult = { kind: 'error', message: copy.emptyMsgError };
      target.innerHTML = renderGuardianResult(copy);
      return;
    }
    const btn = e.currentTarget;
    btn.disabled = true;
    target.innerHTML = `<p class="notice">${escapeHtml(copy.working)}</p>`;
    try {
      const eventId = `web-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const data = await post('/api/v1/guardian/analyze', {
        text,
        source_app: state.guardianApp,
        language: state.lang,
        event_id: eventId,
        result_limit: 3,
      });
      state.guardianResult = { kind: 'cloud', text, data };
    } catch (err) {
      state.guardianResult = { kind: 'error', message: err.message };
    } finally {
      btn.disabled = false;
      target.innerHTML = renderGuardianResult(copy);
    }
  });

  // Legal guidance & resources
  document.querySelector('#legal-form').addEventListener('submit', async e => {
    e.preventDefault();
    const qInput = document.querySelector('#query');
    state.legalQuery = qInput.value;
    const target = document.querySelector('#legal-result');
    const btn = e.currentTarget.querySelector('button');
    btn.disabled = true;
    target.innerHTML = `<p class="notice">${escapeHtml(copy.working)}</p>`;
    try {
      state.legalData = await post('/api/v1/legal/search', {
        query: state.legalQuery,
        language: state.lang,
        result_limit: 5,
      });
    } catch (err) {
      state.legalData = { error: `${err.message} Check that the backend is running.` };
    } finally {
      btn.disabled = false;
      renderApp();
    }
  });

  document.querySelector('#load-resources').addEventListener('click', async e => {
    const btn = e.currentTarget;
    const target = document.querySelector('#resource-result');
    btn.disabled = true;
    target.innerHTML = `<p class="notice">${escapeHtml(copy.working)}</p>`;
    try {
      state.resourcesData = await request('/api/v1/resources');
    } catch {
      state.resourcesData = { error: 'Resources are unavailable right now. Check the offline kit for emergency contacts.' };
    } finally {
      btn.disabled = false;
      renderApp();
    }
  });

  // Offline kit events
  document.querySelector('#save-offline').addEventListener('click', async e => {
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      const data = await request('/api/v1/offline/knowledge');
      if (!Array.isArray(data.records) || typeof data.version !== 'string') throw new Error('Invalid knowledge package');
      const records = data.records.map(
        ({ id, module, category, title, search_text, description, warning_signs, recommended_actions, source_title, source_url, language, last_verified }) => ({
          id,
          module,
          category,
          title,
          search_text,
          description,
          warning_signs,
          recommended_actions,
          source_title,
          source_url,
          language,
          last_verified,
        }),
      );
      const savedAt = new Date().toISOString().slice(0, 10);
      localStorage.setItem(offlineKey, JSON.stringify({ version: data.version, savedAt, records }));
      state.offlineMessage = '';
    } catch {
      state.offlineMessage = 'Could not save guidance. Check your connection and device storage, then try again.';
    } finally {
      btn.disabled = false;
      renderApp();
    }
  });

  document.querySelector('#clear-offline').addEventListener('click', () => {
    localStorage.removeItem(offlineKey);
    state.offlineMessage = '';
    renderApp();
  });

  document.querySelectorAll('[data-offline-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.offlineFilter = btn.dataset.offlineFilter;
      renderApp();
    });
  });

  document.querySelector('#offline-form').addEventListener('submit', e => {
    e.preventDefault();
    state.offlineQuery = document.querySelector('#offline-query').value;
    document.querySelector('#offline-results').innerHTML = renderOfflineSavedRecords(copy);
  });
}

function bindRecoveryCheckboxes() {
  const copy = getCopy(state.lang);
  document.querySelectorAll('[data-recovery-step]').forEach(cb => {
    cb.addEventListener('change', () => {
      const idx = Number(cb.dataset.recoveryStep);
      const list = new Set(state.recoveryChecked[state.recoveryKey] || []);
      if (cb.checked) list.add(idx);
      else list.delete(idx);
      state.recoveryChecked[state.recoveryKey] = [...list];
      document.querySelector('#recovery-result').innerHTML = renderRecoveryChecklist(copy);
      bindRecoveryCheckboxes();
    });
  });
}

window.addEventListener('hashchange', () => showView(true));
renderApp();

fetch(`${api}/api/v1/health`, { signal: AbortSignal.timeout(5000) })
  .then(response => {
    if (!response.ok) throw new Error('unavailable');
    return response.json();
  })
  .then(health => {
    state.healthStatus = health.status === 'ok' ? 'ok' : 'degraded';
    const el = document.querySelector('#service-status');
    if (el) el.textContent = healthStatusText(getCopy(state.lang));
  })
  .catch(() => {
    state.healthStatus = 'offline';
    const el = document.querySelector('#service-status');
    if (el) el.textContent = healthStatusText(getCopy(state.lang));
  });

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

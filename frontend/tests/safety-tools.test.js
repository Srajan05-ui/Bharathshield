import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectedIndicators,
  evaluateUpiFlow,
  explainWarningSigns,
  getOfflineSafetyKit,
  getRecoveryScenarios,
  getUpiScenarios,
  recoveryScenarios,
} from '../src/safety-tools.js';

test('literal indicators do not invent terms not found in the message', () => {
  assert.deepEqual(detectedIndicators('Please share your OTP immediately'), [
    'Mentions an OTP, PIN, CVV or password',
    'Uses urgency language',
  ]);
  assert.deepEqual(detectedIndicators('Meeting tomorrow at noon'), []);
});

test('explainWarningSigns separates found indicators from general advice across languages', () => {
  const matches = [
    {
      title: 'KYC warning',
      warning_signs: ['Threat to freeze or block an account', 'Link requesting KYC details'],
    },
  ];
  const result = explainWarningSigns('Urgent: RBI officer asks for OTP now', matches, 'hi');
  const foundIds = new Set(result.found.map(item => item.id));
  assert.ok(foundIds.has('credential_request'));
  assert.ok(foundIds.has('urgency'));
  assert.ok(foundIds.has('impersonation'));
  assert.equal(result.generalAdvice.length, 2);

  const neutral = explainWarningSigns('Let us meet for tea', matches, 'en');
  assert.deepEqual(neutral.found, []);
  assert.equal(neutral.generalAdvice.length, 2);
});

test('recovery scenarios provide official HTTPS sources and actions in en, hi, mr', () => {
  assert.equal(Object.keys(recoveryScenarios).length, 4);
  for (const item of Object.values(recoveryScenarios)) {
    assert.equal(new URL(item.source).protocol, 'https:');
    assert.ok(item.steps.length >= 2);
  }
  for (const lang of ['en', 'hi', 'mr']) {
    const localized = getRecoveryScenarios(lang);
    assert.deepEqual(Object.keys(localized), ['money', 'credentials', 'link', 'app']);
    for (const entry of Object.values(localized)) {
      assert.equal(new URL(entry.source).protocol, 'https:');
      assert.ok(entry.steps.length >= 3);
      assert.match(entry.lastReviewed, /^\d{4}-\d{2}-\d{2}$/);
    }
  }
});

test('UPI & QR scenarios and interactive evaluation highlight RBI guidance', () => {
  const verdict = evaluateUpiFlow({ expectingMoney: true, askedForPinOrQr: true }, 'en');
  assert.equal(verdict.status, 'stop');
  for (const lang of ['en', 'hi', 'mr']) {
    const scenarios = getUpiScenarios(lang);
    assert.ok(scenarios.length >= 4);
    for (const item of scenarios) {
      assert.equal(new URL(item.sourceUrl).protocol, 'https:');
      assert.ok(item.nextSteps.length >= 2);
    }
  }
});

test('offline safety kit includes 1930, cybercrime portal, and review date in en, hi, mr', () => {
  for (const lang of ['en', 'hi', 'mr']) {
    const kit = getOfflineSafetyKit(lang);
    assert.match(kit.lastReviewed, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(kit.emergencyChecklist.length >= 3);
    assert.ok(kit.contacts.some(c => c.href === 'tel:1930'));
    assert.ok(kit.contacts.some(c => c.href.startsWith('https://cybercrime.gov.in/')));
  }
});

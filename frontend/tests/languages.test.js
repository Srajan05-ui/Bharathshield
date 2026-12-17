import test from 'node:test';
import assert from 'node:assert/strict';
import { getCopy, languages, translatedText } from '../src/languages.js';

test('language choices translate common controls and preserve unknown source text', () => {
  assert.deepEqual(Object.keys(languages), ['en', 'hi', 'mr']);
  assert.equal(translatedText('Scam check', 'hi'), 'संदेश जाँचें');
  assert.equal(translatedText('Scam check', 'mr'), 'संदेश तपासा');
  assert.equal(translatedText('Scam check', 'en'), 'Scam check');
  assert.equal(translatedText('Official source text', 'hi'), 'Official source text');
});

test('getCopy returns full UI copy for English, Hindi, and Marathi', () => {
  for (const lang of ['en', 'hi', 'mr']) {
    const copy = getCopy(lang);
    assert.ok(copy.nav.recovery.length > 0);
    assert.ok(copy.nav.upi.length > 0);
    assert.ok(copy.nav.guardian.length > 0);
    assert.ok(copy.offlineKitTitle.length > 0);
    assert.equal(copy.features.length, 6);
  }
});

test('all supported languages provide every interface copy key', () => {
  const keys = Object.keys(getCopy('en')).sort();
  for (const lang of ['hi', 'mr']) {
    assert.deepEqual(Object.keys(getCopy(lang)).sort(), keys, `${lang} copy keys`);
    for (const key of ['requestError', 'rateLimitError', 'resourcesError', 'offlineSaveError', 'safetyTools']) {
      assert.ok(getCopy(lang)[key], `${lang}.${key}`);
    }
  }
});

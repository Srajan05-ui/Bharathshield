import test from 'node:test';
import assert from 'node:assert/strict';
import { languages, translatedText } from '../src/languages.js';

test('language choices translate common controls and preserve unknown source text', () => {
  assert.deepEqual(Object.keys(languages), ['en', 'hi', 'mr']);
  assert.equal(translatedText('Scam check', 'hi'), 'संदेश जाँचें');
  assert.equal(translatedText('Scam check', 'mr'), 'संदेश तपासा');
  assert.equal(translatedText('Scam check', 'en'), 'Scam check');
  assert.equal(translatedText('Official source text', 'hi'), 'Official source text');
});

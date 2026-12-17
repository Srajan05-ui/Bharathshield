import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, safeLink } from '../src/safety.js';

test('escapes HTML and attribute metacharacters', () => {
  assert.equal(escapeHtml('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(escapeHtml("Tom & 'Ada'"), 'Tom &amp; &#39;Ada&#39;');
});

test('only renders HTTPS source links with escaped labels', () => {
  assert.equal(safeLink({url:'javascript:alert(1)', title:'bad'}), '');
  assert.equal(safeLink({url:'http://example.com', title:'bad'}), '');
  assert.equal(safeLink({url:'not a URL', title:'bad'}), '');
  const link = safeLink({url:'https://example.com/?a=1&b=2', title:'<script>'});
  assert.match(link, /&lt;script&gt;/);
  assert.match(link, /a=1&amp;b=2/);
  assert.match(link, /rel="noopener noreferrer"/);
});

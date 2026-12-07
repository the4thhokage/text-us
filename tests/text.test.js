// The "Text Trusted Handz" link: what the customer's texting app opens with, from the page's address.
// Run with:  node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const T = require('../text.js');

const decoded = href => decodeURIComponent(href.split('body=')[1]);

// Silent if broken: the link opens a text to the wrong number, and the customer's message goes nowhere.
test('the link texts the Trusted Handz Quo number, (504) 784-1962', () => {
  const t = T.build({});
  assert.strictEqual(t.number, '+15047841962');
  assert.strictEqual(t.display, '(504) 784-1962');
  assert.match(t.href, /^sms:\+15047841962\?&body=/, '"?&body=" is the form both iPhone and Android open with the message typed');
});

test('a full lead: name, appliance and Angi lead number are in the message', () => {
  const t = T.build(T.parse('?n=Pat&a=Washer&j=12345678'));
  assert.strictEqual(t.body, 'Hi Trusted Handz! This is Pat about my washer repair (Angi lead #12345678). ');
  assert.strictEqual(decoded(t.href), t.body, 'the link carries exactly that message');
});

test('missing parts read naturally', () => {
  assert.strictEqual(T.build({ a: 'dryer' }).body, "Hi Trusted Handz! I'm texting about my dryer repair. ");
  assert.strictEqual(T.build({ n: 'Lee', j: '777' }).body, 'Hi Trusted Handz! This is Lee about my repair (Angi lead #777). ');
  assert.strictEqual(T.build({}).body, "Hi Trusted Handz! I'm texting about my repair. ");
});

test('the address is read like a browser sends it: + and %20 are spaces, & and # inside values survive', () => {
  assert.deepStrictEqual(T.parse('?n=Mary+Ann&a=ice%20maker'), { n: 'Mary Ann', a: 'ice maker' });
  assert.strictEqual(T.build(T.parse('?n=Bo%20%26%20Jo')).body, 'Hi Trusted Handz! This is Bo & Jo about my repair. ');
  assert.strictEqual(decoded(T.build({ n: 'Bo & Jo' }).href), 'Hi Trusted Handz! This is Bo & Jo about my repair. ', '& inside the message is escaped in the link');
  // Silent if broken: an unescaped & or # cuts the message short, or a space breaks the link, in the texting app.
  ['Bo & Jo', 'Unit #4'].forEach(n => assert.doesNotMatch(T.build({ n, j: '12' }).href.split('?&body=')[1], /[ &#]/, n));
  assert.deepStrictEqual(T.parse('?n=%E0%A4%A'), {}, 'a broken escape is skipped, not an error');
});

// Silent if broken: anyone can edit a link, so it must not be able to put markup, junk or a novel in
// the message under Trusted Handz's name.
test('whatever is in the link, the message stays short plain text', () => {
  const t = T.build({ n: '<script>alert(1)</script>', a: 'washer\n\n\tdryer', j: '12;DROP <b>' });
  assert.doesNotMatch(t.body, /[<>\n\t]/);
  assert.strictEqual(T.build({ j: '12;DROP <b>' }).body, 'Hi Trusted Handz! I\'m texting about my repair (Angi lead #12DROPb). ');
  assert.strictEqual(T.build({ n: 'x'.repeat(500) }).body.length, 'Hi Trusted Handz! This is  about my repair. '.length + 40);
});

test('the page shows the message as text, never as HTML', () => {
  const html = require('fs').readFileSync(require('path').join(__dirname, '../index.html'), 'utf8');
  assert.match(html, /getElementById\('msg'\)\.textContent = /);
  assert.doesNotMatch(html, /innerHTML/);
});

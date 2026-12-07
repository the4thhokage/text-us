// Builds the "Text Trusted Handz" message and link from a page address like
//   https://text.trustedhandznola.com/?n=Pat&a=washer&j=12345678
// n: the customer's first name, a: the appliance, j: the Angi lead number. All optional.
// Used by index.html in the browser and by tests/text.test.js in node.

(function (root) {
  var NUMBER = '+15047841962';          // Trusted Handz on Quo
  var DISPLAY = '(504) 784-1962';
  var MAX = 40;                         // a longer name or appliance is cut (a link can be edited by anyone)

  // Plain text only: no control characters or angle brackets, single spaces, at most MAX characters.
  function clean(s, max) {
    return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || MAX).trim();
  }

  function build(query) {
    var q = query || {};
    var name = clean(q.n), appliance = clean(q.a).toLowerCase();
    var job = clean(q.j, 20).replace(/[^A-Za-z0-9-]/g, '');
    var what = (appliance ? 'my ' + appliance + ' repair' : 'my repair') + (job ? ' (Angi lead #' + job + ')' : '');
    var body = 'Hi Trusted Handz! ' + (name ? 'This is ' + name + ' about ' : 'I\'m texting about ') + what + '. ';
    // "?&body=" opens the texting app with the message typed on both iPhone and Android.
    return { number: NUMBER, display: DISPLAY, body: body, href: 'sms:' + NUMBER + '?&body=' + encodeURIComponent(body) };
  }

  // The page's query string -> {n, a, j}.
  function parse(search) {
    var out = {};
    String(search || '').replace(/^\?/, '').split('&').forEach(function (pair) {
      if (!pair) return;
      var i = pair.indexOf('='), k = i < 0 ? pair : pair.slice(0, i), v = i < 0 ? '' : pair.slice(i + 1);
      try { out[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) { /* a broken escape is skipped */ }
    });
    return out;
  }

  var api = { build: build, parse: parse, clean: clean, NUMBER: NUMBER, DISPLAY: DISPLAY };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TextUs = api;
})(this);

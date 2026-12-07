# Text Trusted Handz

A one-page site at **https://text.trustedhandznola.com** that opens the customer's texting app with a
message to Trusted Handz's Quo number, **(504) 784-1962**, already typed.

## Why it exists

Angi's messages (and Gmail) only make ordinary `https://` links tappable; an `sms:` link shows as
plain text or is removed. So the link we send a customer is an `https://` address, and this page turns
it into the `sms:` link that opens their texting app.

## The link

```
https://text.trustedhandznola.com/?n=<first name>&a=<appliance>&j=<Angi lead #>
```

All three are optional. `?n=Pat&a=washer&j=12345678` opens a text that reads:

> Hi Trusted Handz! This is Pat about my washer repair (Angi lead #12345678).

The customer can change it before sending. When it arrives in Quo, the name and Angi number say which
lead it is; if they deleted them, search their phone number on the dashboard.

Nothing is stored: the details travel only inside the link, and the page shows them as plain text.

## How it's hosted

- GitHub Pages serves this repo's `main` branch; `CNAME` holds the custom address.
- DNS for trustedhandznola.com is managed by **Wix** (nameservers `ns8/ns9.wixdns.net`; the domain is
  registered at Squarespace). The record: **CNAME `text` → `the4thhokage.github.io`**.
- `text.js` builds the message and the link; `index.html` is the page; `tests/` runs in CI.

## Changing the number or the message

Edit `text.js` (`NUMBER`, `DISPLAY`, the wording in `build`), update the tests, open a PR. A merged
change is live a minute later.

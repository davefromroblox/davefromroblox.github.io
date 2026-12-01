# An Garda Síochána — Police Certificate Portal

Matches the flow you described:

```
Applicant → apply.html → application stored → Garda reviews in portal.html
  → performs record check in-game → Approve/Deny → certificate generated
  → officer exports PDF → sends via Discord DM
```

## Files
- `apply.html` — public applicant form + reference-number status/certificate lookup
- `portal.html` — Garda-only portal: passcode gate, pending queue, approve/deny, PDF export
- `certificate.js` — renders the certificate to match `Certificate_Template.docx` exactly
- `app.js` — data layer (currently `localStorage`) and the officer passcode
- `style.css` — shared styling + print stylesheet for the certificate
- `assets/garda-logo.png` — crest pulled from your template

## Running it
Just open `apply.html` in a browser (or serve the folder with any static
host). No build step, no dependencies.

## Important: this is a working prototype, not production security
- **Storage is `localStorage`**, so applications only exist in one browser.
  Every function that touches storage lives in `app.js`'s `DB` object —
  swap the bodies of `submitApplication`, `getByReference`, `listPending`,
  `listAll` and `decide` for `fetch()` calls to your Supabase project and
  nothing in `apply.html`/`portal.html` needs to change.
- **The officer gate is a single shared passcode** (`OFFICER_PASSCODE` in
  `app.js`), not real auth. For production, swap it for whatever login your
  Discord bot already uses (e.g. Discord OAuth, or a Supabase-authenticated
  staff list) so you can tell *which* Garda approved each application rather
  than trusting the typed-in username/rank fields.
- The "send via Discord DM" step is still manual by design, matching your
  flow diagram — the portal gives the officer a ready PDF and (on denial) a
  ready-to-paste DM message, but doesn't call the Discord API itself. If you
  want that automated too, Gardawatch's bot could expose a small webhook the
  portal calls on approve/deny to DM the applicant directly.

## Certificate generation
PDF export uses the browser's native print-to-PDF (`window.print()`) with a
print stylesheet that isolates just the certificate — no external PDF
library needed. The layout, fields and wording mirror the uploaded
`Certificate_Template.docx` (crest, reference number, the three-row table,
the red records-office stamp box and the signature block).

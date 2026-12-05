# A Team Contracting website (ateamcontractings.com)

This folder is the full source for the live marketing site, reconstructed from
a crawl of the production site (which was previously deployed via drag-and-drop
with no git history) plus a set of image/performance/SEO fixes.

## Linking this to the live Netlify site

The production site (Netlify project `ateamcontractingscom`, site id
`bd6d0e0f-f62f-4f5a-9734-0d555c735381`) is not yet linked to a Git repo. To
switch it to deploy from this repo:

1. Netlify dashboard → the `ateamcontractingscom` site → **Site configuration
   → Build & deploy → Continuous deployment → Link repository**.
2. Pick this repo (`ateamowner/Ateam`) and the `claude/website-performance-images-yehsjh`
   branch (or `main`, once merged).
3. Set **Base directory** to `website`.
4. Build command: `node scripts/indexnow-ping.mjs` (no compile — it only
   pings IndexNow/Bing with sitemap URLs and exits 0 even if IndexNow is
   down). A local plugin also re-runs that ping after a successful publish.
5. Publish directory: `website` (or `.` if Netlify resolves it relative to the
   base directory — check whichever your dashboard version expects).

After linking, every push to the connected branch redeploys automatically.

## What's fixed here vs. the previous live deploy

- Every homepage image that was 404ing (logo, hero photo, 3 service cards, 4
  of 6 "before/after" photos, About photo) now points to real, optimized
  images instead of missing files.
- The logo no longer hotlinks a temporary Netlify deploy-preview subdomain.
- The soft-washing page no longer hotlinks Google Drive thumbnails.
- The homepage's raw HTML, which was truncated mid-script in production
  (missing `</body></html>` and the analytics snippet), is repaired.
- All 41 `/gallery` photos converted to WebP with `width`/`height` attributes
  (8.7MB → 4.4MB total).
- `width`/`height` + `aspect-ratio`/`object-fit` added across the homepage to
  reduce layout shift; hero image no longer lazy-loaded (it's above the fold).
- `_headers` reconstructed from the security headers observed identically on
  every live page/asset (X-Frame-Options, HSTS, etc.).

## Site structure

```
/                                          homepage
/pressure-washing-tipp-city-ohio/          service pages (6)
/soft-washing-tipp-city-ohio/
/window-cleaning-tipp-city-ohio/
/gutter-cleaning-tipp-city-ohio/
/roof-cleaning-tipp-city-ohio/
/concrete-cleaning-tipp-city-ohio/
/exterior-painting-tipp-city-ohio/         adjacent service
/commercial-pressure-washing-dayton-ohio/  commercial

/troy-ohio/                                Tier 1: full service x city sets
/pressure-washing-troy-ohio/
/soft-washing-troy-ohio/
/window-cleaning-troy-ohio/
/vandalia-ohio/
/pressure-washing-vandalia-ohio/
/soft-washing-vandalia-ohio/
/window-cleaning-vandalia-ohio/
/huber-heights-ohio/
/pressure-washing-huber-heights-ohio/
/soft-washing-huber-heights-ohio/
/window-cleaning-huber-heights-ohio/

/fairborn-ohio/                            Tier 2: Greene County sets
/pressure-washing-fairborn-ohio/
/soft-washing-fairborn-ohio/
/window-cleaning-fairborn-ohio/
/beavercreek-ohio/
/pressure-washing-beavercreek-ohio/
/soft-washing-beavercreek-ohio/
/window-cleaning-beavercreek-ohio/

/house-washing-dayton-ohio/                single-page cities
/pressure-washing-piqua-ohio/

/pressure-washing-cost-ohio/               price guide
/soft-washing-vs-pressure-washing/         comparison / snippet target
/blog/                                     blog index + 4 posts

/reviews/                                  real Google reviews + rating schema
/estimate/                                 instant estimator
/estimate/thanks/                          ↳ its thank-you page
/free-quote/                               ads landing page (noindex)
/free-quote/thanks/                        ↳ its thank-you page
/thanks/                                   homepage quick-quote thank-you
/gallery/                                  before & after photos

/qr/truck /qr/flyer /qr/invoice /qr/yard /qr/card
                                           offline QR hops (log + 302)
/c/:token                                  canary hops (not listed here
                                           on purpose — see netlify/README.md)

netlify/functions/photo-note.mjs           photo note on /estimate/
netlify/functions/qr.mjs                   QR scan log + redirect
netlify/functions/canary.mjs               canary log + redirect
scripts/indexnow-ping.mjs                  post-deploy IndexNow / Bing ping
/{key}.txt                                 public IndexNow key (see below)
```

### IndexNow / Bing (no secrets)

The IndexNow key is public by design. It lives in two places that must match:

- Site root file `{key}.txt` — currently
  `30c69e2dd0054bb6abc83d3db873791f.txt`
  — contents are **only** the key. Served at
  `https://ateamcontractings.com/30c69e2dd0054bb6abc83d3db873791f.txt`
- `scripts/indexnow-ping.mjs` (`KEY` / `KEY_LOCATION`)

On every Netlify deploy the build command and the local plugin
(`netlify/plugins/indexnow`, `onSuccess`) read `sitemap.xml` and POST the
URL list to `https://api.indexnow.org/indexnow`. Failures are logged; they
do not fail the build. Sitemap trailing-slash canonicals are left as-is.

**Bing Webmaster Tools is a follow-up for Anthony.** This repo does not
include a fake `msvalidate.01` meta tag or `BingSiteAuth.xml`. After adding
`ateamcontractings.com` in Bing Webmaster Tools, paste the real verification
code in `index.html` `<head>` (there is an HTML comment marking the spot) or
drop `BingSiteAuth.xml` in this folder.

The three thank-you pages are all `noindex, nofollow` and none of them are in
`sitemap.xml`. They stay separate URLs because that is how ad platforms count
a conversion.

The six original service pages, `/gallery/` and `/estimate/` keep their inline
`<style>` blocks. Pages added in the August 2026 SEO pass link the shared
`/css/site.css` instead — same design tokens, one cached request.

### The instant estimator (`/estimate/`)

The multi-step quote tool: home size → stories → wash add-ons → optional photo
→ itemized ballpark → contact details. Restored from the original that was
lost when a drag-and-drop deploy dropped the file on 2026-07-12; see
`docs/recovered/` for the recovered source and the full post-mortem.

**The pricing engine lives at the top of `assets/estimator.js`** and nowhere
else. Edit those constants to reprice; nothing else needs touching.

```
WINDOW_BASE      small $125   medium $165   large $220   xl $300
TWO_STORY_MULT   1.45
driveway         $143 / $215 / $287 / $388
siding           $287 / $402 / $532 / $719
roof             $499 / $575 / $791 / $1079
BUNDLE_DISCOUNT  0.12          RANGE  x0.90 – x1.12
ROOF_FLOOR       $499 (no ballpark with a roof is shown below it)
```

#### How it submits

The page is **one real `<form>` wrapping every step.** The script only toggles
which step is visible and writes the answers into hidden fields; the final
button is an ordinary submit, so the POST is plain multipart that Netlify
Forms captures with the photo attached.

This matters. An earlier version of the tool sent the lead only when a
notification URL was set, and that URL was left blank, so every customer
saw a success screen and **no lead was ever sent anywhere**. There is
deliberately no code path here that can do that: if `estimator.js` fails to
load entirely, the form degrades to a working contact form rather than a
silent hole.

Leads arrive as the `estimate-request` form in Netlify, alongside `ad-quote`
from `/free-quote/` and `quick-quote` from the homepage. **All three need the
same one-time notification setup** — see "Where the leads go" below.

### The homepage quick-quote form

Three fields — name, phone, what needs doing — in the closing CTA band on the
homepage, sharing the row with the estimator button. The estimator is still
the main event; this is for the people who won't tap through a quiz but will
give you three boxes. Submits to `/thanks/` as the `quick-quote` form.

Same construction as everything else here: plain Netlify Forms, no fetch, no
JSON, nothing that can silently swallow a lead if a script fails to load.

#### The photo AI ("What we noticed")

Rebuilt properly, behind `netlify/functions/photo-note.mjs`.

The original called the Anthropic API directly from the browser **with no API
key attached**, so it never worked in production — it fell into its catch
block every time and printed a fallback line claiming Anthony had already
looked at the photo, which he had not. The fix is not "put the key in the
page": page source is public, so a key there is a key anyone can read and
spend. It lives in the function, in `process.env`.

How it runs: pick a photo at step 4 → the page shrinks a *copy* to 768px and
POSTs it to `/.netlify/functions/photo-note` → the function asks Claude what
it can see → a short note renders under the ballpark at step 5 and is saved to
a `photo_note` hidden field, so it arrives with the lead.

**To switch it on:** Netlify dashboard → Site configuration → Environment
variables → add `ANTHROPIC_API_KEY` (get one at console.anthropic.com). Until
then the card simply never appears — which is correct behavior, not a bug.

Everything about it is designed to fail invisibly. No API key, oversized
photo, model refusal, timeout, upstream outage, function not deployed at all —
every one of those returns HTTP 200 `{ unavailable: true }` and the card stays
hidden. It cannot delay the estimate, block a submission, or show a customer
an error, and the photo itself always rides along on the Netlify Forms POST
regardless. All four failure paths are exercised in the browser, not assumed.

The prompt is deliberately fenced: describe only what is visible, never quote
a price or a duration, never claim a human has reviewed the photo, and say so
plainly when the photo is too dark or isn't a building.

Model: `claude-opus-5`.

**Watch the clock if you change anything here.** Netlify caps synchronous
functions at 10 seconds and this whole feature lives inside that wall.
Measured against a deploy preview with a real job photo, 1024px images and
`max_tokens: 300` came back in **7.0s and 8.5s** — working, but close enough
to the ceiling to be unreliable. That is why the page sends 768px, the
function asks for 200 tokens, and extended thinking is off. Three knobs, all
pointed at the same constraint:

| Knob | Where | Now |
|---|---|---|
| Image longest edge | `PHOTO_MAX_EDGE` in `assets/estimator.js` | 768px |
| `max_tokens` | `photo-note.mjs` | 200 |
| Extended thinking | `photo-note.mjs` | off — `thinking: { type: "disabled" }` |

**Thinking has to be turned off explicitly.** On Opus 5 it is on by default,
and `max_tokens` caps thinking and visible text *together*. Leaving it
implicit spent the budget on reasoning and truncated notes mid-sentence, so
the function also treats `stop_reason: "max_tokens"` as unavailable — half a
sentence in front of a customer is worse than no card.

Turning any of them up costs latency directly, and past ~10s the platform
kills the request and the card just stops appearing. If you want a bigger
image or a longer note, move to a Netlify **background function** with a
polling endpoint first — don't just raise the numbers.

With all three set as above, five consecutive warm calls against a deploy
preview measured 5.4s, 5.6s, 5.7s and 6.6s, all returning complete sentences.
Expect the **first call after a deploy** (or after a long idle) to be slower
or to fail outright on a cold start — that customer simply sees no card,
which is the designed behavior, and the next call is warm.

The dependency (`@anthropic-ai/sdk`) is why `package.json` exists. There is
still no build step; Netlify installs it so the function can be bundled.

### The ads lead form (`/free-quote/`)

A standalone landing page for paid traffic — Google Ads, Meta, Nextdoor,
anything that needs a click to land somewhere that converts. Point the ad's
destination URL straight at:

```
https://ateamcontractings.com/free-quote/
```

It is deliberately different from the rest of the site:

- **No nav.** Every extra link is a way to leak a click you paid for. Logo,
  form, tap-to-call, nothing else.
- **`noindex, follow`** and **not in `sitemap.xml`**, so it never competes
  with the organic service pages. It is *not* blocked in `robots.txt` — Google
  Ads has to crawl the page to score it.
- **Self-contained CSS.** Ad visitors always arrive with a cold cache, so the
  page is one request instead of two. The trade-off: brand colors live both
  here and in `/css/site.css`, so a palette change means editing both.
- **Form above the fold on mobile**, where most ad clicks come from.

Submissions land on `/free-quote/thanks/` — a separate URL, which is what ad
platforms need to count a conversion.

#### Where the leads go

`Netlify Forms` is the system of record. The form is plain HTML with
`data-netlify="true"`, so Netlify captures every submission on deploy with no
server and no third-party dependency.

**One-time setup in the Netlify dashboard:**

1. Deploy this branch, then go to the site → **Forms**. Three forms appear
   after the first deploy that includes the pages: `quick-quote` (homepage),
   `estimate-request` (`/estimate/`) and `ad-quote` (`/free-quote/`).
2. **Forms → Settings → Form notifications → Add notification → Email
   notification.** Send to `Owner@ateamcontractings.com`. Do this **for each
   of the three forms.** Without it submissions are still saved, but nothing
   tells you they arrived.
3. Submit a test through each live form and confirm it shows up.

Netlify strips `data-netlify` and `netlify-honeypot` from the served HTML once
it has registered a form — their *absence* on the live page is the success
signal, not a problem.

**Environment variables** live next door under Site configuration →
Environment variables. `ANTHROPIC_API_KEY` is the photo note. Optional:
`CANARY_WEBHOOK_URL` (commented placeholder only — set it in the dashboard if
you want a ping on a canary hit). `WEBHOOK_URL` is read by
`netlify/functions/lead-hook.mjs` to forward a copy of each lead; leave it
unset until a new URL is pasted in the dashboard. Do not put that URL in
the repo.

### Offline QR + canary routes

Printed QR codes and unguessable canary links are Netlify Functions that log
the hit (function log + private Blobs store `scan-logs`) and then 302. There
is no client beacon and no ad landing page. How to add a canary token, where
the five `/qr/` slugs go, and how to read the log: `netlify/README.md`.

Netlify's free tier covers 100 submissions/month including the photo uploads.
Past that it needs a paid forms plan — worth watching if the ads scale.

#### Text alerts (optional)

Email is slow when someone is comparing three contractors. The form posts a
copy of the lead to `/.netlify/functions/lead-hook`. That function forwards
the payload only when `WEBHOOK_URL` is set in the Netlify dashboard (Site
configuration, Environment variables). Leave the variable unset until a new
URL is pasted there. Do not put the URL in any file. Useful fields:
`name`, `phone`, `city`, `services`, `timeline`, `source`.

This is strictly additive. If the variable is unset, the function fails, or
the script is blocked, the lead is still captured by Netlify — a notification
failure must never cost a lead.

#### Conversion tracking

`/free-quote/thanks/` has commented-out blocks for Google Ads and Meta Pixel
near the end of `<head>`. Paste in whichever applies and delete the other;
both are inert until real IDs are filled in.

#### Attribution

`assets/lead-form.js` reads `utm_*`, `gclid`, `gbraid`, `wbraid`, `fbclid`,
`msclkid` and `ttclid` off the landing URL into hidden fields, and stashes
them in `sessionStorage` so they survive a wander to the gallery and back.
Every submission carries a readable `source` (e.g. `Ad — google /
tippcity-pressure-washing`) so you can tell which campaign paid for it.

Tag ad URLs like this and the campaign name flows through to the lead:

```
https://ateamcontractings.com/free-quote/?utm_source=google&utm_medium=cpc&utm_campaign=tippcity-pressure-washing
```

### Structured data

Every page defines the business **once**, as a `HomeAndConstructionBusiness`
node with `@id` `https://ateamcontractings.com/#business`. Everything else on
the page — a `Service`'s `provider`, a `BlogPosting`'s `publisher` — points at
that id with a bare `{"@id": "..."}` reference instead of repeating the
business inline. Before this, 14 pages each carried their own slightly
different copy of the business, which is exactly how a phone number or a name
ends up disagreeing with itself across the site.

**A Team is a service-area business. There is no `streetAddress` property
anywhere, and there must never be one.** The address in schema is locality,
region, postal code and country only; `geo` is the Tipp City centroid, not a
premises. The visible footer NAP matches: name, city, phone.

If you edit the business node, edit it everywhere — `docs/` has the script
that generated it. The invariant worth keeping: exactly one definition per
page, zero dangling references.

**`AggregateRating` lives on `/reviews/` and nowhere else.** Google only allows
it where the reviews being described are visible on the same page, and
`/reviews/` is the only page that renders them. Do not copy that block onto
other pages, however tempting — invisible review markup is a manual-action
risk, and the site went months without it for exactly that reason.

The script that adds it asserts every `reviewBody` is present in the rendered
HTML before it will write anything. If you add a review to the schema without
adding it to the page, the script fails rather than shipping the mismatch.

`hasOfferCatalog` appears only on pages that visibly publish the price range
it describes (`$150–$300` driveways, `$300–$600` full house exterior). Same
rule, same reason: don't mark up a price the visitor can't read.

### The reviews page (`/reviews/`)

All 40 Google reviews as of Oct 8, 2026 (DataForSEO `business_data/google/reviews`,
newest first), quoted word for word, each with Anthony's reply as posted on
Google. Two are star-only ratings with no text and are shown as such. The raw
pull and `reviews.json` live in the Content Engine workspace
(`content-engine/reviews-oct8/`). Sync the count everywhere when it moves:
`/reviews/` summary + schema, homepage hero chip / stats band / reviews band /
schema, PW Dayton, the city hubs, `/miami-valley/` and `/clean-club/`. The
`/reviews/` meta description is frozen through Nov 6 and still says 39.

**Quoted review text is off limits to find-and-replace.** Several customers
wrote "A-Team" with a hyphen. The business name on this site has no hyphen,
but a quotation is the customer's words, not ours. There is a comment saying
so in the markup; heed it before running any sitewide text pass. Runs of
spaces are collapsed; nothing else in a quote is touched (typos included).

No dates are shown on the reviews. Reviewers are shown as first name + last
initial (e.g. "Susan L."), per Anthony, on every page that quotes a review.

The same real reviews replaced the invented "Mike R. / Jen K. / Sarah T."
testimonials that used to appear on the homepage, `/free-quote/` and two city
pages. **Never put an unverifiable testimonial back.** No city is claimed for
any reviewer either — Google does not publish their town.

### The city pages

**Tier 1 is complete**: Troy, Vandalia and Huber Heights each have a hub plus
a page per service — 12 pages. **Tier 2 adds Greene County**: Fairborn and
Beavercreek, same shape, 8 more pages. Dayton and Piqua still have one page
each, as do the remaining services (roof, gutter, concrete, painting) in the
city sets.

`docs/scripts/city_build.py` is the generator. It lifts the head boilerplate,
header, breadcrumb and footer from an existing page in the same city (set
`CHROME_SRC`) so the chrome cannot drift, and takes `CITY` from the
environment. It writes nothing but `<main>` — the body copy is written by
hand, per page, which is the point.

**These pages are not templates with the town name swapped.** That approach is
doorway-page territory, Google filters it, and it is the single most common way
a set like this fails. Every page leads on something specific and different:

| Page | Leads on |
|---|---|
| `/pressure-washing-troy-ohio/` | Three housing stocks, three pressure settings; hard water |
| `/soft-washing-troy-ohio/` | Great Miami river valley, the 1807 historic-district boundary, canopy shade |
| `/window-cleaning-troy-ohio/` | Divided-light sash, triple-track storms, the Strawberry Festival rush |
| `/pressure-washing-vandalia-ohio/` | The 60s–70s ranch belt, flight-path grime, selling a house |
| `/soft-washing-vandalia-ohio/` | Pressure washing voids new siding warranties; low ground between two rivers; no canopy on the new estates |
| `/window-cleaning-vandalia-ohio/` | Construction film on builders' glass and how it has to come off |
| `/pressure-washing-huber-heights-ohio/` | Seventy-year-old mortar, efflorescence, carports |
| `/soft-washing-huber-heights-ohio/` | 10,700 Huber Homes 1956–1992, so a whole street streaks at once; roof granule loss |
| `/window-cleaning-huber-heights-ohio/` | Identical houses, 36 years of different replacement windows; runoff staining the mortar under the sills |
| `/pressure-washing-fairborn-ohio/` | Two villages merged in 1950, so pre-1920 concrete and 1960s concrete on the same street |
| `/soft-washing-fairborn-ohio/` | The base boom put up one twenty-year cohort of houses that are all reaching the same age together |
| `/window-cleaning-fairborn-ohio/` | Original sash on the moved Osborn houses; triple-track storms over them |
| `/pressure-washing-beavercreek-ohio/` | Dating a driveway by its finish; stamped and paver care |
| `/soft-washing-beavercreek-ohio/` | No historic core — five decades of siding side by side, each wanting a different mix |
| `/window-cleaning-beavercreek-ohio/` | Tall entry glass and transoms in the newer subdivisions |
| The five hubs | Coverage and routing, deliberately short |

Measured pairwise similarity across all 31 city and service-area pages —
**465 pairs, highest 23.5%, none over 30%** (7-word shingle overlap, measured
as a share of the shorter page). Run `python3 ../docs/scripts/dup_check.py`
from `website/` before adding a city — it exits non-zero if any pair goes over
30%. It takes a minute and it is the one measurement that tells you whether
the set will work.

Local detail was verified by search against the cities' own sources, not
written from memory: Troy's historic district and Strawberry Festival, Huber
Homes' 1956–1992 build run, Fairborn's 1950 merger and the ~200 Osborn houses
moved by mule and tractor from 1920, Beavercreek's 1980 incorporation and its
~27 square miles. **Do not invent a neighborhood, a landmark or a drive time.**
A wrong local detail is worse than a generic sentence, because the people
reading it live there.

**Greene County is honest about distance, and clear that it costs nothing.**
Fairborn and Beavercreek are a real drive from Tipp City, not the five minutes
it is to Troy, and those pages say so plainly rather than pretending to be
local — that honesty is the point of the section. But Anthony confirmed he
works Greene County regularly and charges the same there as anywhere, so every
one of the eight pages now says there is **no travel charge and nothing added
for the distance**. Keep both halves. Dropping the distance makes the pages
sound like every other franchise; dropping the no-fee line makes a reader
assume there is one.

Photos on the city pages are real gallery images, but not known to be shot in
any particular town, so their alt text says "Miami County, Ohio" or "Miami
Valley, Ohio" rather than naming the city. See `docs/photos-needed-troy.md` for
the nine shots that would replace them on the Troy pages and why each one
matters; the other cities want the same treatment once Troy's are in.

### US spelling

The site is US English throughout — aluminum, gray, center, two-story,
itemized, neighbor. Several British spellings crept in across earlier passes
and were cleaned up on 2026-08-14. Watch for it; the site reads as an Ohio
contractor's and should.

### Conventions to keep

- **The business name is "A Team Contracting" — no hyphen.** This is
  deliberate and was changed sitewide on 2026-08-14; earlier drafts of the SEO
  brief specified a hyphen, so don't "fix" it back. It matches the BBB and Yelp
  listings. The name appears in `<title>`, `og:title`, `twitter:title`, the
  `name` in the business schema, image alt text, the footer NAP and the
  copyright line — all of them have to agree.
- **The header logo wordmark is the one exception: it stays "A-TEAM".** It's a
  visual mark, not the name in prose, and it matches the logo graphic beside
  it. Both lockups (`.logo-text` and the ads pages' `.lp-logo-text`) keep the
  hyphen; the logo's `alt` text does not, because a screen reader should
  announce the business name.
  **The profile URL slugs still contain `a-team-contracting`** (BBB, Yelp,
  Nextdoor). Those are their URLs, not our name; never rewrite them.
  If Google Business Profile still shows the hyphen, that is the one
  remaining NAP mismatch and it needs changing there, not here.
- **One phone number sitewide: (937) 777-9093.** NAP consistency is a local
  ranking signal; a second number anywhere (site, GBP, Nextdoor, Facebook,
  BBB, Yelp, invoices) actively suppresses Map Pack position.
- **Profile URLs live in two places that must agree**: the `sameAs` array in
  the business node, and the footer trust block. Both currently point at
  Google (`g.page/r/CdoEOEshw5VUEAE/`), the BBB profile under the
  `window-cleaning` slug, Facebook, Nextdoor and Yelp.
- **The BBB seal is a static PNG in a real link**, not the dynamic JS seal and
  not an iframe. It carries `width`/`height` so it reserves space instead of
  shifting the footer on load, and `rel="noopener nofollow"`.
- **Trailing slashes on every internal link** (`/estimate/`, not `/estimate`).
- **`<title>` and `og:title` must match**, and meta descriptions stay under
  160 characters or they truncate in search results.
- **Every page carries JSON-LD**: a `Service`/`Article` block, `FAQPage`
  where there's an FAQ, and `BreadcrumbList` on everything below the
  homepage.
- **Add new URLs to `sitemap.xml`** and to the footer columns, which are
  duplicated across pages.
- **City pages must stay genuinely different from each other.** Five
  templated pages with the city name swapped is doorway-page territory and
  Google filters them. Each one leads with real local specifics (housing
  stock, neighborhoods, local conditions) and uses photos actually shot in
  that city where we have them.

## Known gap

The live site's deploy log shows exactly one custom **redirect** rule that
isn't visible over HTTP and isn't reproduced here (not in this folder's
`netlify.toml`, which only sets `publish`). If something depended on it
(an old bookmarked URL, an ad link, etc.), check the previous deploy's
`_redirects`/`netlify.toml` in the Netlify dashboard's deploy file browser
before fully cutting over, and add the equivalent rule to `netlify.toml` or
a `_redirects` file in this folder.

# Waiting on Hodal

Items from the 10/10 brief that need a fact, a file or a decision only Hodal can give.
Nothing here is shown on the site until it is confirmed.

## Facts to confirm
- [ ] **Public email.** The site still shows the old address (`src/data/config.js` → `email`). Send the current public address; it is one line.
- [x] **Timtom Aviation start date.** Training Manager now shows "Jan 2023 - Present" (contract clause 2.3). Still confirm the dates of the earlier Technical Trainer role (Aug 2022 – Jun 2023 today), which overlap it.
- [ ] **ZEBRACODE.** The SwiftMarket and ZEBRACODE case studies say "Co-founder" (taken from zebracode.app). Confirm the title and dates; the Freelance / HodalTech experience entry was removed until then.
- [ ] **Certificates.** Years and "View" links (PDF on Cloudinary or credential URL) for each item in `certifications` (`src/data/config.js`). Confirm what the GBUR certificate is for.
- [ ] **Older case studies** (IHUZE, Enterprise Admin Dashboard, IT Infrastructure Lab, Google Sheets API, Travel Services, Timtom training portal): all made-up metrics were removed. Check role, team size, dates and status in each, and add real outcomes only where there is a source.

## Content to supply
- [ ] **Headshot** at `public/images/hodal-muheto.jpg` (square, at least 800 px). Then use it in About, the Open Graph card and `image` in the Person schema (`src/data/seo.js`).
- [ ] **TAS-One case study** (`src/data/config.js`, slug `tas-one`): stack, the problem it solves, key decisions, status (live / pilot / in development), screenshots and repo link if public.
- [ ] **Project screenshots** to replace the old stock photos (now shown as initials).
- [ ] **Blog posts.** Topics suggested in the brief: "Digitising an aviation school in Rwanda: building TAS-One" and "Selling on WhatsApp with Mobile Money: lessons from SwiftMarket". A `/blog` section is added once there is a first post to publish.
- [ ] **More profiles** for `sameAs` (YouTube, X, Medium, dev.to), and the LinkedIn URL if it changes to `/in/hodalmuheto` (`src/data/config.js`).
- [ ] **Kinyarwanda and Swahili review.** New copy in `src/translations/locales/rw.js` and `sw.js` was translated without a native speaker.

## After deploy (needs Hodal's accounts)
- [ ] Verify the site in Google Search Console and Bing Webmaster Tools and submit `https://hodalmuheto.zebracode.app/sitemap.xml`.
- [ ] Run the Google Rich Results Test on `/` and `/project/swiftmarket`.
- [ ] Re-scrape the home page in LinkedIn Post Inspector to pick up the new share card.
- [ ] Turn on Vercel Web Analytics (or GA4 with a cookie notice).

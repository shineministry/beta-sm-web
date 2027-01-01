# Shine Ministry launch review · 1 January 2027

## Content review

The public Google Sites homepage, navigation and embedded sitemap led to 53 distinct paths after treating the root and /home as the same page. Of those, 52 have beta destinations in the attached migration map. The remaining /resources/test contained a title and common footer only. The table covers the publicly discoverable site, not unpublished editor content or private Google Drive files. Checks included main text and embedded code, page titles and resource links. This is a content comparison, not a byte-for-byte export.

- All 20 encounter prompts and citations are in the home rotation and /encounter. The four Rosary videos have direct home links again. The founder’s welcome remains condensed. The original tour and intercessory prayer remain available.
- The two duplicate novena targets in the original site sent visitors to the wrong PDFs. The St Jude and St Lawrence links now use publicly accessible PDFs whose Drive titles match the saints. Review the prayers before liturgical use.
- The former readings host returned 403. The old logo and television hosts returned 503. Replacements use /readings, the logo video and the ministry YouTube channel. The Catechism 2014 reference now uses the Vatican’s Christian Holiness page. The old status button had no verifiable archive target, so the status history is linked instead.
- The community candle link uses the published Google Sites address so it will not loop back to the new site after migration. Keep the original site published at its Google address if retaining that wall. Its administration and moderation still need separate review.
- Historical banners, live claims, advertising, popups, redundant embeds, residential directions, private family information and personal phone numbers were left out. Hidden pages from the older migration remain outside the sitemap. Forms, email delivery, access-restricted media, and every individual photo were not verified end to end. Do not treat this as approval to remove the source site.

## Readings

The site serves its own monthly files, with no external API, frame or redirect. The calendar follows the General Roman ordinary form. It does not implement Indian diocesan transfers, every Mass option, response refrains, acclamations or the official Indian lectionary. The reader shows the first alternative and whole verses for personal prayer. Compare special celebrations with your local ordo before publication. No generative text is substituted for Scripture.

The site includes December 2026 through December 2027. The daily readings workflow checks the Ambo General Roman calendar and eBible WEB Catholic edition at 02:34 UTC. It aims to cover the end of next year and also looks one year further ahead. Existing verified months survive missing sources. Only uninterrupted months are exposed by ministry-readings/range.json. Check the Actions log for unavailable years, unsupported citations or a coverage shortfall. After fixing mappings in tools/readings.py, rerun the workflow. Preserve attribution in scripture-data/LICENSE.txt.

## Public launch

The launch gate has been retired. The homepage contains an optional replay of the silent trailer with mobile and widescreen sources. Old countdown assets remain available for cached documents. The offline fallback requires one prior online visit on a supporting browser. The service worker keeps only bounded, fingerprinted artwork in Cache Storage. It does not save prayer forms or serve stale pages.

Run `python3 tools/search.py --public` and `python3 tools/phase1_check.py` before publishing. The generator defaults to public indexing on shine-ministry.com. Use `--staging` only for isolated previews. All root HTML pages except 404 need a unique clean canonical, description, Open Graph tags and matching WebPage graph. The search workflow checks pushes and commits generated changes if needed. Commit generated files together with added pages so the first Pages deployment includes them.

## Webmaster accounts

Use the verified domain or the https://shine-ministry.com/ property in [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters/). Submit https://shine-ministry.com/sitemap.xml and inspect /, /readings and /rosary after deployment. The sitemap is also declared in robots.txt. Domain ownership, submission and indexing are separate from this build.

For URL-prefix verification, set the optional Actions repository variables GOOGLE_SITE_VERIFICATION or BING_SITE_VERIFICATION to the public content values of the supplied HTML tags and run Refresh public search metadata. Never use private credentials. Existing verification tags remain when the variables are unset. Domain-level DNS verification is managed separately.

## Analytics

The GA4 measurement ID is configured in visitor.js. The tag is only loaded after opt-in. No private API secret belongs here. Visitors who saved their choices before analytics was enabled must voluntarily opt in through Cookie settings. For the stream, turn off enhanced form interactions, site search and automatic outbound click tracking. Check privacy wording and data retention before enabling. Test with Tag Assistant and DebugView on the intended domain. A visitor can refuse analytics while allowing fonts or media. The external report on /analytics is separate and remains subject to embedded content consent.

## Catholic news

The headlines workflow polls nine publishers twice an hour. Each page visit, news dialog opening and return to the tab requests an uncached copy of the latest published list. The local seen history prevents repeats within the 30-day window, then rotates the least recently seen items.

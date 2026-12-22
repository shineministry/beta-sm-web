# Shine Ministry launch review · 22 December 2026

## Content review

The public Google Sites homepage, navigation and embedded sitemap led to 53 distinct paths after treating the root and /home as the same page. Of those, 52 have beta destinations in the attached migration map. The remaining /resources/test contained a title and common footer only. The table covers the publicly discoverable site, not unpublished editor content or private Google Drive files. Checks included main text and embedded code, page titles and resource links. This is a content comparison, not a byte-for-byte export.

- All 20 encounter prompts and citations are in the home rotation and /encounter. The four Rosary videos have direct home links again. The founder’s welcome remains condensed. The original tour and intercessory prayer remain available.
- The two duplicate novena targets in the original site sent visitors to the wrong PDFs. The St Jude and St Lawrence links now use publicly accessible PDFs whose Drive titles match the saints. Review the prayers before liturgical use.
- The former readings host returned 403. The old logo and television hosts returned 503. Replacements use /readings, the logo video and the ministry YouTube channel. The Catechism 2014 reference now uses the Vatican’s Christian Holiness page. The old status button had no verifiable archive target, so the status history is linked instead.
- The community candle link uses the published Google Sites address so it will not loop back to the new site after migration. Keep the original site published at its Google address if retaining that wall. Its administration and moderation still need separate review.
- Historical banners, live claims, advertising, popups, redundant embeds, residential directions, private family information and personal phone numbers were left out. Hidden pages from the older migration remain outside the sitemap. Forms, email delivery, access-restricted media, and every individual photo were not verified end to end. Do not treat this as approval to remove the source site.

## Readings

The site serves its own monthly files, with no external API, frame or redirect. The calendar follows the General Roman ordinary form. It does not implement Indian diocesan transfers, every Mass option, response refrains, acclamations or the official Indian lectionary. The reader shows the first alternative and whole verses for personal prayer. Compare special celebrations with your local ordo before publication. No generative text is substituted for Scripture.

Coverage runs from 1 December 2026 through 31 December 2027. Extend before January 2028. Calendar source and MIT credit are in scripture-data/LICENSE.txt. Download general-roman year JSON from https://github.com/igorlaguiar/ambo-liturgical-calendars/tree/main/data/v1/ordinary/general-roman when available. Use the public-domain Catholic edition at https://ebible.org/Scriptures/eng-web-c_vpl.zip and extract the VPL text. Run python tools/readings.py eng-web-c_vpl.txt 2028.json and review all new citations, especially chapter boundaries, optional readings and verse numbering. Update the date range and message in readings.js. Keep the translation and license notices.

## Search and migration

1. Keep noindex on the beta. A permissive robots.txt lets crawlers read that directive. Do not submit the beta sitemap. The optional humans.txt and llms.txt describe public resources. Neither controls crawler access.
2. Only after owner approval, prepare the domain change on a separate release branch. Update CNAME in that branch and run python tools/search.py --public from the repository root. Review the diff before deployment. This updates canonical links, social metadata, structured data, robots and sitemap for www. The script does not change DNS or publish. Keep the error page excluded and verify the countdown has ended before indexing.
3. At the hosting layer configure permanent 301 redirects from migration-map.csv, including old nested paths, to the clean new URLs. The current legacy.js fallback starts on a 404 and cannot supply an HTTP 301. Check HTTPS, missing-page status, mobile rendering, embeds, subscriptions and forms after cutover.
4. Verify the production property in Google Search Console and Bing Webmaster Tools, submit https://www.shine-ministry.com/sitemap.xml there and inspect representative pages. Other crawlers can discover the sitemap in robots.txt. No engine guarantees indexing or rankings. Run python tools/search.py on beta or with --public on production when adding a page with the same metadata template.

## Analytics

The GA4 measurement ID is configured in visitor.js. The tag is only loaded after opt-in. No private API secret belongs here. Visitors who saved their choices before analytics was enabled must voluntarily opt in through Cookie settings. For the stream, turn off enhanced form interactions, site search and automatic outbound click tracking. Check privacy wording and data retention before enabling. Test with Tag Assistant and DebugView on the intended domain. A visitor can refuse analytics while allowing fonts or media. The external report on /analytics is separate and remains subject to embedded content consent.

## Catholic news

The headlines workflow polls Vatican News twice an hour and writes only changed data to the ministry-headlines branch. The first run starts when the workflow reaches master. Check Actions after merging and use Run workflow to retry. Keep repository Actions enabled. Visitors receive only dated links from the last 72 hours. If there are no fresh headlines, the announcement remains and the Catholic News button links to the source.

# Stage 1, Phase 1 — 28 December 2026

## Review before release

The canonical host is shine-ministry.com, matching CNAME. All 56 sitemap pages retain noindex during the countdown. The browser countdown ends at local midnight on 1 January 2027. It does not update static search metadata. Once the public launch is confirmed, run `python tools/search.py --public`, review and publish the generated changes. Running the script without arguments reinstates pre-launch metadata. The 404 page stays excluded.

## Checks and repairs

- Compared 53 archived Google Sites paths against the migration map. 52 content paths resolve. The test page contained only a title. This checks coverage, not exact transcription or private embeds. About remains condensed. Removed empty headings and stray video filenames. Reconstructed 19 photo choices for Karjat and Khandala. Visitors choose when to contact Google.
- Tested 56 pages plus 404 in local Chromium with widths of 320, 402, 768 and 1440 pixels, at 100% and 200% root text size. No document-wide horizontal overflow or uncaught page errors observed. Third-party services were isolated and most images were not downloaded for these layout tests.
- Tested countdown visibility on home, readings, saint and prayer pages. Tested menu search, repeated kindness prompts, readings, saint date and filter restoration after Back, simulated gallery loading and failure, and simulated subscription responses. No real signup submitted.
- Checked sitemap, canonical URLs, duplicate IDs, internal page links and anchors including Prayer Room routes. Repeat with `python tools/phase1_check.py`. This check excludes downloads, external links and runtime-generated menus. Tested both search modes on a temporary copy. JavaScript syntax checked with Node.
- The readings snapshot has 396 daily entries from December 2026 through December 2027. Requests can recover from invalid cached data or a timeout. The news snapshot has 116 items from eight outlets. These are snapshot checks, not guarantees of future availability or liturgical accuracy.
- Built-in commemorations cover 366 month/day combinations. The refresh had fewer names on 23 dates. Updates now retain additional built-in names. Checked 20 January with St Fabian. Papal intentions cover 2026 and 2027. Later years require source publication and successful refreshes.

## Outstanding verification

- The reported iPhone ad close icon without a banner remains unresolved. A loaded script alone does not confirm delivery. Check a provider-confirmed impression on mobile and desktop with consent before marking this fixed. Keep owner preview credentials private.
- Verify archived Google-hosted photos on their original service, the large History image, trailer playback, live signup receipts and actual devices including iPhone Safari. Rehost original photographs if old links expire.
- Check external feeds after deployment, including future 2028 coverage. Review production performance with real media and consented services enabled.

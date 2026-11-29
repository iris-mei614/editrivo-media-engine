# Editrivo Media Engine
Standalone browser media processor. GPL-2.0-or-later for the extracted engine code, upstream FFmpeg components retain their respective licenses. This standalone project is published separately from the private Editrivo website.
Install with `npm ci`. The browser entry exports mediaCommand, startMedia and mediaLimit. The asset entry exports engineAssets and readEngineAsset; serve those assets from the configured URLs.
The engine accepts a File and operation options, returns a cancellable promise with output blobs, and reports progress. It does not depend on Editrivo UI, accounts, database, SEO or analytics.
See licenses/REVISIONS.txt and SOURCES.txt for upstream source investigation. The existing binary's complete corresponding source has not yet been verified; this experimental split is not a GPL compliance certification. Before public distribution, provide complete corresponding source and confirm the application/engine licensing boundary.

## Source archive and build verification

See upstream/manifest.json for candidate source archives and SHA-256 checksums. Run python3 scripts/prepare-build.py /tmp/editrivo-build and make prd in the resulting directory using Docker Buildx. The GitHub workflow performs this verification. Historical binary provenance is not asserted. See GPL-SCOPE.md for the technical assessment and remaining legal uncertainty.

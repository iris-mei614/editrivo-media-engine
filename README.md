# Editrivo Media Engine
Standalone browser media processor. GPL-2.0-or-later for the extracted engine code, upstream FFmpeg components retain their respective licenses. This local project is not published.
Install with `npm ci`. The browser entry exports mediaCommand, startMedia and mediaLimit. The asset entry exports engineAssets and readEngineAsset; serve those assets from the configured URLs.
The engine accepts a File and operation options, returns a cancellable promise with output blobs, and reports progress. It does not depend on Editrivo UI, accounts, database, SEO or analytics.
See licenses/REVISIONS.txt and SOURCES.txt for upstream source investigation. The existing binary's complete corresponding source has not yet been verified; this experimental split is not a GPL compliance certification. Before public distribution, provide complete corresponding source and confirm the application/engine licensing boundary.

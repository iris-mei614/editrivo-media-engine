# GPL boundary assessment
The website's main repository remains private. This public project contains
the browser media commands, FFmpeg wrapper integration, asset compression,
license records and candidate archive/build scripts. The main project imports
the packed engine from a two-line adapter; the engine takes File, options,
status/progress callbacks and returns downloadable blobs. It does not import
website code, UI, D1, feedback, SEO, or subtitles. The native FFmpeg core is
loaded in a separate worker via the upstream MIT wrapper, not statically
linked into the website TypeScript.

This is an engineering separation, not a legal safe harbor. GPLv2 section 2
distinguishes separate works from a covered combination; the FSF FAQ notes
that communication semantics and linking both matter. The site and media
engine are bundled/distributed together in browser code and invoke a
specialized interface. Whether additional application-side modules are
covered remains a legal question. The independent server feedback/database
code and unrelated subtitle/UI functions have a stronger separation
argument; no evidence requires exposing the complete private repository.

The GPLv2 section 3 source obligation for the distributed core remains:
candidate source archives do not prove historical binary correspondence.
Do not advertise complete compliance or replace the historical deployed
binary until a verified rebuild, corresponding sources, and legal review
of the distribution boundary are available.

References:
- https://www.gnu.org/licenses/old-licenses/gpl-2.0.en.html
- https://www.gnu.org/licenses/gpl-faq.html
- https://ffmpeg.org/legal.html
- https://ffmpegwasm.netlify.app/docs/faq/

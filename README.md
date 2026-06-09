# Nashville Live

Nashville Live is a venue-first music discovery app for upcoming Nashville shows.

Venue websites are the primary source of truth. Ticketmaster and similar APIs are modeled only as supplemental sources that may enrich official venue-confirmed events later.

## Open the Static Site

No backend server is required for the current Nashville Live prototype.

Open `frontend/index.html` directly in a browser.

The frontend reads from `frontend/js/static-data.js`, a static venue-sourced snapshot.

## Runtime Notes

The runnable site is plain HTML, CSS, and JavaScript in `frontend/`.

The backend folder is retained only as adapter/source history. The consumer site does not depend on it at runtime.

## Source Priority

1. Official venue website or official venue calendar
2. Venue-owned calendar provider
3. Supplemental ticketing APIs
4. Unverified external-only event data

The first three implemented adapters are:

- Ryman Auditorium: `https://www.ryman.com/events`
- Bridgestone Arena: `https://www.bridgestonearena.com/events`
- Ascend Federal Credit Union Amphitheater: `https://www.ascendamphitheater.com/events`

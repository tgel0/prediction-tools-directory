// Single source of truth for the dated best-of editions.
//
// The monthly refresh bumps an EDITION together with the page's LAST_UPDATED
// and NEXT_EDITION. Every link label reads from here, so a month name cannot drift
// behind the page it points at (the home page and category pages both said October
// while the page itself said November).
export const BEST_OF_EDITION = 'November 2026';
export const BEST_OF_NEXT_EDITION = '2026-12-01';

// The custom-index guide is its own edition: it covers a different market (index
// calculation and index execution) and is reviewed on its own cadence, so it does
// not inherit the platforms edition date.
export const CUSTOM_INDEX_EDITION = 'December 2026';
export const CUSTOM_INDEX_NEXT_REVIEW = '2027-01-04';

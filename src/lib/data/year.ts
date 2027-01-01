// Freshness label for evergreen pages only, fixed when the site is built.
// Dated editions, research snapshots and last-checked dates must keep their own dates.
declare const __BUILD_YEAR__: number | undefined;

export const BUILD_YEAR: number =
	typeof __BUILD_YEAR__ !== 'undefined'
		? __BUILD_YEAR__
		: Number(new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: 'Europe/Berlin' }).format(new Date()));

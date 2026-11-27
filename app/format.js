// Small formatting helpers for prices, discounts and check times. No
// dependencies; every function here is pure and unit-free.

export function usd(n) {
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return deal.was - deal.price;
}

// "27 Nov 2026, 12:40 UTC" — always UTC, so the check time reads the same
// for every shopper.
export function checkedLabel(iso) {
  const d = new Date(iso);
  const day = d.getUTCDate();
  const month = d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const year = d.getUTCFullYear();
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${day} ${month} ${year}, ${hh}:${mm} UTC`;
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

// Signal chip class: new-low reads green, strong reads ink, routine reads
// amber. The class name is the signal, lower-cased and hyphenated.
export function signalClass(signal) {
  return `signal-${signal.toLowerCase().replace(/\s+/g, '-')}`;
}

async function loadCatalog(path) {
  const url = new URL(path, location.origin);
  const rows = [];
  let offset = 0;
  for (;;) {
    const res = await fetch(url, {cache:'no-cache', headers:{Accept:'application/json'}});
    if (!res.ok) throw new Error('Catalog unavailable');
    const page = await res.json();
    if (!Array.isArray(page)) throw new Error('Invalid catalog');
    rows.push(...page);
    const next = Number(res.headers.get('X-Next-Offset'));
    if (!Number.isSafeInteger(next) || next <= offset) return rows;
    offset = next;
    url.searchParams.set('offset', offset);
  }
}

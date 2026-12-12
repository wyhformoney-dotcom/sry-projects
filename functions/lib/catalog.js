// Public catalogs keep their historical array response. Clients follow the
// offset only when an additional row was found.
export function catalogQuery(request, pageSize) {
  const params = request ? new URL(request.url).searchParams : new URLSearchParams();
  const id = params.get('id');
  const offset = Number(params.get('offset'));
  return {
    id,
    offset: id === null && Number.isSafeInteger(offset) && offset >= 0 ? offset : 0,
    size: id === null ? pageSize : 1,
    summary: id === null && params.get('view') === 'cards',
  };
}

export function catalogPage(results, query) {
  const rows = results || [];
  const headers = {};
  if (query.id === null && rows.length > query.size) {
    headers['X-Next-Offset'] = String(query.offset + query.size);
  }
  return {rows: rows.slice(0, query.size), headers};
}

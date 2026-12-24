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

// Public cards and the administrator's ordering dialog must use the same membership and tie-breaker.
export const publicPartners = `FROM partner_profiles p
  JOIN accounts a ON a.id = p.account_id
  WHERE a.status = 'verified' AND a.role = 'partner'`;
export const partnerOrder = 'p.sort ASC, p.account_id DESC';

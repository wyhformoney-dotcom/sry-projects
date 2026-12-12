export const MAX_UPLOAD = 5 * 1024 * 1024;
export const ALLOWED_IMG = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

// Keep original PNGs and database values intact until the owner approves removal.
export function displayImage(path) {
  return typeof path === 'string'
    ? path.replace(/^\/?(images\/games\/(?:kings-chess\/screenshot-[234]|monopoly_empires\/cover))\.png(?=$|[?#])/, '/$1.webp')
    : path;
}

// Steam responses may be chunked or decompressed, so count actual bytes too.
export async function readSteamImage(response) {
  const type = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!response.ok || !response.body || !Object.hasOwn(ALLOWED_IMG, type) ||
      Number(response.headers.get('content-length')) > MAX_UPLOAD) {
    await response.body?.cancel();
    return null;
  }
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const {value, done} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_UPLOAD) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return size ? {type, ext: ALLOWED_IMG[type], bytes: await new Blob(chunks).arrayBuffer()} : null;
}

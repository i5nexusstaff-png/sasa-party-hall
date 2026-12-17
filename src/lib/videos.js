const YT_ID = /^[\w-]{11}$/;

/**
 * Reads a pasted Instagram or YouTube video link in any of its usual forms.
 * Returns { platform, id, url, tall } with one clean address per video, or null.
 */
export function parseVideo(text) {
  let link;
  try {
    link = new URL(/^https?:\/\//i.test(text.trim()) ? text.trim() : `https://${text.trim()}`);
  } catch {
    return null;
  }
  const host = link.hostname.toLowerCase().replace(/^(www|m)\./, '');
  const path = link.pathname.split('/').filter(Boolean);

  if (host === 'instagram.com') {
    // /reel/ID, /reels/ID, /p/ID, /tv/ID, sometimes after the account name
    const at = path.findIndex((p) => ['reel', 'reels', 'p', 'tv'].includes(p));
    const id = path[at + 1];
    if (at < 0 || at > 1 || path[0] === 'share' || !/^[\w-]{5,40}$/.test(id ?? '')) return null;
    const kind = path[at] === 'p' ? 'p' : 'reel';
    return { platform: 'instagram', id, url: `https://www.instagram.com/${kind}/${id}/` };
  }

  if (host === 'youtu.be' || host === 'youtube.com') {
    const shorts = path[0] === 'shorts';
    const id = host === 'youtu.be' ? path[0] : path[0] === 'watch' ? link.searchParams.get('v') : ['shorts', 'live', 'embed'].includes(path[0]) ? path[1] : '';
    if (!YT_ID.test(id ?? '')) return null;
    return { platform: 'youtube', id, tall: shorts, url: `https://www.youtube.com/${shorts ? 'shorts/' : 'watch?v='}${id}` };
  }
  return null;
}

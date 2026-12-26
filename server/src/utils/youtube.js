export function extractYouTubeId(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();

  const domainPattern = /(?:youtube(?:-nocookie)?\.com\/(?:[^/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/i;
  const domainMatch = trimmed.match(domainPattern);
  if (domainMatch && domainMatch[1]) {
    return domainMatch[1];
  }

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed) && !trimmed.includes('/') && !trimmed.includes('.') && !trimmed.includes('http')) {
    if (!/^[a-z]+(-[a-z]+)+$/.test(trimmed)) {
      return trimmed;
    }
  }

  return null;
}

export function getYouTubeThumbnailUrl(videoId) {
  if (!videoId) return '';
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

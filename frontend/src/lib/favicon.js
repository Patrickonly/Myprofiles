let updateId = 0;

function setLinks(href) {
  for (const rel of ['icon', 'apple-touch-icon']) {
    let link = document.querySelector(`link[rel="${rel}"]`);
    if (!link) {
      link = document.createElement('link');
      link.rel = rel;
      document.head.appendChild(link);
    }
    link.removeAttribute('type');
    link.href = href;
  }
}

export function setFavicon(favicon, photo) {
  const currentUpdate = ++updateId;
  if (favicon) {
    setLinks(favicon);
    return;
  }
  if (!photo) {
    setLinks('/favicon.svg');
    return;
  }

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (currentUpdate !== updateId) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 128;
      const context = canvas.getContext('2d');
      const side = Math.min(img.width, img.height);
      context.beginPath();
      context.arc(64, 64, 64, 0, Math.PI * 2);
      context.clip();
      context.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 128, 128);
      setLinks(canvas.toDataURL('image/png'));
    } catch {
      setLinks(photo);
    }
  };
  img.onerror = () => {
    if (currentUpdate === updateId) setLinks(photo);
  };
  img.src = photo;
}

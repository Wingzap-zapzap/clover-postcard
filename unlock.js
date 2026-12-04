async function openInvitation() {
  const fragment = location.hash.slice(1);
  if (!/^[A-Za-z0-9_-]{43}$/.test(fragment)) return;
  const status = document.querySelector('[role="status"]');
  status.textContent = 'กำลังเปิดการ์ด…';
  try {
    const binary = atob(fragment.replace(/-/g, '+').replace(/_/g, '/') + '=');
    const key = await crypto.subtle.importKey('raw', Uint8Array.from(binary, c => c.charCodeAt(0)),
      'AES-GCM', false, ['decrypt']);
    const response = await fetch('./postcard.bin', {cache: 'no-cache', referrerPolicy: 'no-referrer'});
    if (!response.ok) throw new Error('Download failed');
    const envelope = new Uint8Array(await response.arrayBuffer());
    const content = await crypto.subtle.decrypt({name: 'AES-GCM', iv: envelope.subarray(0, 12)},
      key, envelope.subarray(12));
    const frame = document.createElement('iframe');
    frame.title = 'การ์ดของคุณ';
    frame.allow = 'autoplay';
    frame.addEventListener('load', () => {
      const card = frame.contentDocument;
      document.title = card.title || frame.title;
      const icon = card.querySelector('link[rel~="icon"]');
      if (icon) document.querySelector('link[rel~="icon"]').replaceWith(icon.cloneNode(true));
    }, {once: true});
    frame.srcdoc = new TextDecoder().decode(content);
    document.body.replaceChildren(frame);
  } catch {
    status.textContent = 'เปิดการ์ดไม่ได้ ลองเปิดลิงก์เชิญฉบับเต็มอีกครั้ง';
  }
}

window.addEventListener('hashchange', () => location.reload());
openInvitation();

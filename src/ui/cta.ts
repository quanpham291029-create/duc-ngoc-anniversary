export function createLoveCta(id: string, label: string, extraClass = ''): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.id = id;
  btn.className = `love-cta ${extraClass}`.trim();
  btn.innerHTML = `
    <div class="love-cta-ring">
      <svg viewBox="0 0 68 68" fill="none">
        <circle cx="34" cy="34" r="30" stroke="rgba(255,140,195,0.28)" stroke-width="1.5" />
        <circle cx="34" cy="34" r="24" stroke="rgba(255,107,157,0.65)" stroke-width="1.5" stroke-dasharray="6 4" />
      </svg>
      <span class="love-cta-heart">♥</span>
    </div>
    <span class="love-cta-label">${label}</span>
  `;
  return btn;
}

export function spawnHeartBurst(originX = window.innerWidth / 2, originY = window.innerHeight / 2): void {
  const glyphs = ['💗', '❤', '💖', '💕'];
  for (let i = 0; i < 24; i++) {
    const el = document.createElement('span');
    el.textContent = glyphs[i % glyphs.length];
    el.style.position = 'fixed';
    el.style.left = `${originX}px`;
    el.style.top = `${originY}px`;
    el.style.fontSize = `${14 + Math.random() * 14}px`;
    el.style.pointerEvents = 'none';
    el.style.zIndex = '60';
    el.style.transition = 'transform 0.9s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.9s ease';
    document.body.appendChild(el);
    const angle = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
    const dist = 90 + Math.random() * 180;
    requestAnimationFrame(() => {
      el.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px) scale(0.4)`;
      el.style.opacity = '0';
    });
    window.setTimeout(() => el.remove(), 950);
  }
}

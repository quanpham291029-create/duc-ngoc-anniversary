import confetti from 'canvas-confetti';
import { CosmosEngine } from '../cosmos/cosmosEngine';
import { COUPLE_DATA, CouplePhoto } from '../data/content';
import { createLoveCta, spawnHeartBurst } from '../ui/cta';

const BALLOON_CAPTIONS = [
  'Thương thật nhiều',
  'Luôn rạng rỡ nhé',
  'Mãi bên nhau nhé',
  'Kỷ niệm đẹp ♥',
  'Cảm ơn vì tất cả',
];

export function runStage7PolaroidsAndLetter(
  root: HTMLElement,
  cosmos: CosmosEngine,
  onOpenPhoto: (photo: CouplePhoto) => void,
  onComplete: () => void
): () => void {
  cosmos.setMode('stars');

  const layer = document.createElement('section');
  layer.className = 'stage-layer active bouquet-enter';

  const field = document.createElement('div');
  field.className = 'polaroid-field';
  layer.appendChild(field);

  // 10 Polaroids hanging from heart balloons drifting smoothly upward (like Image 10)
  const items: { el: HTMLElement; y: number; speed: number; xBase: number; sway: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const photo = COUPLE_DATA.photos[i % COUPLE_DATA.photos.length];
    const color = i % 2 === 0 ? '#e11d48' : '#ff7eb3';
    const xPct = 6 + ((i * 19) % 82);
    const startY = 10 + ((i * 17) % 85);
    const el = document.createElement('div');
    el.className = 'balloon-polaroid rising';
    el.style.left = `${xPct}%`;
    el.style.top = `${startY}%`;
    el.style.setProperty('--rot', `${(i % 2 === 0 ? -1 : 1) * (4 + (i % 5))}deg`);
    el.innerHTML = `
      <svg class="heart-balloon" viewBox="0 0 36 34" fill="none">
        <path d="M18 31 C8 24, 2 17, 2 10 C2 5, 6 2, 11 2 C14 2, 16.5 4, 18 6.5 C19.5 4, 22 2, 25 2 C30 2, 34 5, 34 10 C34 17, 28 24, 18 31 Z" fill="${color}" />
        <ellipse cx="11" cy="9" rx="3" ry="1.8" transform="rotate(-25 11 9)" fill="rgba(255,255,255,0.45)" />
      </svg>
      <div class="balloon-string"></div>
      <div class="polaroid-mini-card">
        <img src="${photo.src}" alt="" />
        <div class="polaroid-mini-cap">${BALLOON_CAPTIONS[i % BALLOON_CAPTIONS.length]}</div>
      </div>
    `;
    el.addEventListener('click', () => onOpenPhoto(photo));
    field.appendChild(el);
    items.push({ el, y: startY, speed: 0.045 + (i % 3) * 0.015, xBase: xPct, sway: i * 1.1 });
  }

  let riseRaf = 0;
  let t = 0;
  const animateRise = () => {
    riseRaf = requestAnimationFrame(animateRise);
    t += 0.02;
    for (const it of items) {
      it.y -= it.speed;
      if (it.y < -28) it.y = 108;
      it.el.style.top = `${it.y}%`;
      it.el.style.left = `${it.xBase + Math.sin(t + it.sway) * 1.2}%`;
    }
  };
  animateRise();

  // Real photorealistic Sealed Velvet Envelope centered over the rising Balloon Polaroids!
  const envWrap = document.createElement('div');
  envWrap.className = 'env-wrap';
  envWrap.innerHTML = `
    <div id="velvet-env" style="position:relative;cursor:pointer;animation:envFloat 3.4s ease-in-out infinite;">
      <img src="/assets/envelope.png" alt="Phong bì kỷ niệm" style="width:min(320px,82vw);height:auto;filter:drop-shadow(0 18px 42px rgba(0,0,0,0.75)) drop-shadow(0 0 26px rgba(255,100,175,0.35));display:block;" />
      <span class="env-twinkle" style="top: 4px; left: 18px;">✦</span>
      <span class="env-twinkle" style="top: 18px; right: 12px; animation-delay: 0.7s;">✧</span>
      <span class="env-twinkle" style="bottom: 12px; left: 40%; animation-delay: 1.3s;">✦</span>
    </div>
  `;
  const openCta = createLoveCta('btn-flying-corner', 'Nhấn vào thư để mở');
  envWrap.appendChild(openCta);
  layer.appendChild(envWrap);
  root.appendChild(layer);

  let opened = false;
  let typeTimer = 0;

  const openNotebook = () => {
    if (opened) return;
    opened = true;
    spawnHeartBurst();
    void confetti({
      particleCount: 55,
      spread: 85,
      origin: { y: 0.5 },
      colors: ['#ff4fa3', '#fde08d', '#ffffff'],
    });
    envWrap.style.transition = 'transform 0.45s ease, opacity 0.45s ease';
    envWrap.style.transform = 'scale(1.18)';
    envWrap.style.opacity = '0';
    window.setTimeout(() => envWrap.remove(), 450);

    const notebookWrap = document.createElement('div');
    notebookWrap.className = 'notebook-wrap';
    notebookWrap.innerHTML = `
      <div class="notebook-book">
        <div class="notebook-spine">
          <span></span><span></span><span></span><span></span><span></span><span></span>
        </div>
        <div class="notebook-tabs" id="nb-tabs"></div>
        <h2 class="notebook-heading" id="nb-heading"></h2>
        <div class="stationery-divider"><span>♥</span></div>
        <div class="notebook-body" id="nb-body"></div>
        <div class="notebook-footer-row">
          <div class="stationery-taped-photo" id="nb-photo" style="opacity:0;transition:opacity 0.6s ease;">
            <img id="nb-photo-img" src="" alt="Đức & Ngọc" />
          </div>
          <div class="stationery-sig" id="nb-sig" style="opacity:0;transition:opacity 0.6s ease;"></div>
        </div>
      </div>
    `;

    const nextCta = createLoveCta('letter-next-cta', 'Còn một món quà nữa…');
    notebookWrap.appendChild(nextCta);
    layer.appendChild(notebookWrap);

    const tabsEl = notebookWrap.querySelector('#nb-tabs') as HTMLElement;
    const headingEl = notebookWrap.querySelector('#nb-heading') as HTMLElement;
    const bodyEl = notebookWrap.querySelector('#nb-body') as HTMLElement;
    const photoWrap = notebookWrap.querySelector('#nb-photo') as HTMLElement;
    const photoImg = notebookWrap.querySelector('#nb-photo-img') as HTMLImageElement;
    const sigEl = notebookWrap.querySelector('#nb-sig') as HTMLElement;

    const renderPage = (pageIdx: number) => {
      clearInterval(typeTimer);
      const page = COUPLE_DATA.notebookPages[pageIdx];

      tabsEl.querySelectorAll('button').forEach((b, i) => {
        b.classList.toggle('active', i === pageIdx);
      });

      headingEl.textContent = page.heading;
      bodyEl.innerHTML = '';
      photoWrap.style.opacity = '0';
      sigEl.style.opacity = '0';
      sigEl.textContent = page.signature || '';
      if (page.photoIndex !== undefined) {
        photoImg.src = COUPLE_DATA.photos[page.photoIndex].src;
      }

      const fullText = page.paragraphs.join('\n\n');
      let charIdx = 0;
      typeTimer = window.setInterval(() => {
        charIdx += 3;
        const slice = fullText.slice(0, charIdx);
        bodyEl.innerHTML = slice
          .split('\n\n')
          .map(
            (p, i, arr) =>
              `<p>${p}${i === arr.length - 1 && charIdx < fullText.length ? '<span style="color:#e91e63;">|</span>' : ''}</p>`
          )
          .join('');
        bodyEl.scrollTop = bodyEl.scrollHeight;
        if (charIdx >= fullText.length) {
          clearInterval(typeTimer);
          if (page.photoIndex !== undefined) photoWrap.style.opacity = '1';
          if (page.signature) sigEl.style.opacity = '1';
        }
      }, 22);
    };

    COUPLE_DATA.notebookPages.forEach((p, idx) => {
      const tabBtn = document.createElement('button');
      tabBtn.className = 'notebook-tab-btn';
      tabBtn.textContent = p.tabTitle;
      tabBtn.addEventListener('click', () => renderPage(idx));
      tabsEl.appendChild(tabBtn);
    });

    renderPage(0);

    nextCta.addEventListener('click', () => {
      clearInterval(typeTimer);
      // Balloons float away upward as we transition to Gift Box!
      items.forEach((it) => {
        it.speed = 0.45;
      });
      layer.classList.add('fade-out');
      window.setTimeout(() => {
        cancelAnimationFrame(riseRaf);
        layer.remove();
        onComplete();
      }, 750);
    });
  };

  envWrap.querySelector('#velvet-env')?.addEventListener('click', openNotebook);
  openCta.addEventListener('click', openNotebook);

  return () => {
    cancelAnimationFrame(riseRaf);
    clearInterval(typeTimer);
    layer.remove();
  };
}

export function runStage8GiftAndScratch(
  root: HTMLElement,
  cosmos: CosmosEngine,
  onComplete: () => void
): () => void {
  cosmos.setMode('stars');

  const layer = document.createElement('section');
  layer.className = 'stage-layer active gift-fly-in';
  layer.innerHTML = `
    <div class="gift-stage-wrap" id="gift-box-wrap">
      <img class="gift-box-img" src="/assets/gift-box.png" alt="Hộp quà kỷ niệm" />
      <div class="gift-orbit-rings">
        <div class="gift-orbit-ring-1"></div>
        <div class="gift-orbit-ring-2"></div>
      </div>
    </div>
  `;
  const openGiftCta = createLoveCta('giftCta', 'Nhấn để mở quà', 'love-cta-bottom');
  layer.appendChild(openGiftCta);
  root.appendChild(layer);

  let opened = false;

  const showScratchCard = () => {
    if (opened) return;
    opened = true;
    spawnHeartBurst();
    void confetti({
      particleCount: 95,
      spread: 100,
      origin: { y: 0.55 },
      colors: ['#ff4fa3', '#fde08d', '#ff9ecf', '#ffffff'],
    });

    const boxWrap = layer.querySelector('#gift-box-wrap') as HTMLElement;
    boxWrap.style.transition = 'transform 0.5s ease, opacity 0.5s ease';
    boxWrap.style.transform = 'scale(1.22) translateY(-20px)';
    boxWrap.style.opacity = '0';

    window.setTimeout(() => {
      layer.innerHTML = `
        <div class="scratch-wrap">
          <div class="scratch-card" id="tilt-scratch-card">
            <div class="scratch-reveal-content">
              <div class="scratch-tagline">${COUPLE_DATA.giftTagline}</div>
              <div class="scratch-msg">${COUPLE_DATA.giftMessage}</div>
              <img class="scratch-photo" src="${COUPLE_DATA.photos[1].src}" alt="Đức & Ngọc" />
            </div>
            <canvas class="sc-foil" id="sc-foil"></canvas>
          </div>
          <div style="font-size: 13px; color: #ffd9ec;">Cào nhẹ lớp nhũ vàng để xem quà nhé</div>
          <button class="sc-skip" id="sc-skip">Mở luôn ✨</button>
        </div>
      `;

      const nextCta = createLoveCta('giftNextCta', 'Ngắm pháo hoa cùng anh nhé', 'love-cta-bottom');
      nextCta.style.opacity = '0';
      nextCta.style.pointerEvents = 'none';
      layer.appendChild(nextCta);

      const card = layer.querySelector('#tilt-scratch-card') as HTMLElement;
      const canvas = layer.querySelector('#sc-foil') as HTMLCanvasElement;
      const skipBtn = layer.querySelector('#sc-skip') as HTMLButtonElement;

      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -12;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 12;
        card.style.setProperty('--rx', `${rx}deg`);
        card.style.setProperty('--ry', `${ry}deg`);
      });
      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });

      canvas.width = 420;
      canvas.height = 456;
      const ctx = canvas.getContext('2d')!;

      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#d9a438');
      grad.addColorStop(0.28, '#ffe99e');
      grad.addColorStop(0.52, '#c89228');
      grad.addColorStop(0.76, '#fff1b8');
      grad.addColorStop(1, '#d69f34');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      for (let y = 0; y < canvas.height; y += 3) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
      for (let i = 0; i < 120; i++) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
      }

      ctx.strokeStyle = 'rgba(255, 245, 200, 0.8)';
      ctx.lineWidth = 3;
      ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

      ctx.fillStyle = 'rgba(96, 56, 4, 0.85)';
      ctx.font = 'bold 24px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CÀO ĐỂ NHẬN QUÀ', canvas.width / 2, canvas.height / 2 - 6);
      ctx.fillStyle = '#c2185b';
      ctx.font = '20px sans-serif';
      ctx.fillText('♥  ♥  ♥', canvas.width / 2, canvas.height / 2 + 30);

      let scratching = false;
      let strokes = 0;
      let revealed = false;

      const revealAll = () => {
        if (revealed) return;
        revealed = true;
        canvas.style.opacity = '0';
        canvas.style.pointerEvents = 'none';
        skipBtn.classList.remove('on');
        nextCta.style.opacity = '1';
        nextCta.style.pointerEvents = 'auto';
        void confetti({
          particleCount: 100,
          spread: 110,
          origin: { y: 0.5 },
          colors: ['#ff4fa3', '#fde08d', '#ffffff'],
        });
      };

      const scratchAt = (cx: number, cy: number) => {
        const b = canvas.getBoundingClientRect();
        const x = ((cx - b.left) / b.width) * canvas.width;
        const y = ((cy - b.top) / b.height) * canvas.height;
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y, 28, 0, Math.PI * 2);
        ctx.fill();
        strokes++;
        if (strokes > 6) skipBtn.classList.add('on');
        if (strokes > 42) revealAll();
      };

      canvas.addEventListener('mousedown', (e) => {
        scratching = true;
        scratchAt(e.clientX, e.clientY);
      });
      window.addEventListener('mousemove', (e) => {
        if (scratching) scratchAt(e.clientX, e.clientY);
      });
      window.addEventListener('mouseup', () => {
        scratching = false;
      });
      canvas.addEventListener('touchstart', (e) => {
        scratching = true;
        scratchAt(e.touches[0].clientX, e.touches[0].clientY);
      });
      canvas.addEventListener('touchmove', (e) => {
        if (scratching) scratchAt(e.touches[0].clientX, e.touches[0].clientY);
      });
      window.addEventListener('touchend', () => {
        scratching = false;
      });

      skipBtn.addEventListener('click', revealAll);
      nextCta.addEventListener('click', () => {
        layer.classList.add('fade-out');
        window.setTimeout(() => {
          layer.remove();
          onComplete();
        }, 600);
      });
    }, 480);
  };

  layer.querySelector('#gift-box-wrap')?.addEventListener('click', showScratchCard);
  openGiftCta.addEventListener('click', showScratchCard);

  return () => {
    layer.remove();
  };
}

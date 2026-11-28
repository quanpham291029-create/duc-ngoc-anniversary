import confetti from 'canvas-confetti';
import { CosmosEngine } from '../cosmos/cosmosEngine';
import { COUPLE_DATA, CouplePhoto } from '../data/content';

export function runStage2BouquetAndStream(
  root: HTMLElement,
  cosmos: CosmosEngine,
  onOpenPhoto: (photo: CouplePhoto) => void,
  onComplete: () => void
): () => void {
  cosmos.setMode('stars');
  cosmos.initLoveRain(
    COUPLE_DATA.flyingMessages,
    COUPLE_DATA.photos.map((p) => p.src)
  );

  // Surprise sparkle burst when bouquet enters from universe!
  void confetti({
    particleCount: 45,
    spread: 75,
    origin: { y: 0.5 },
    colors: ['#ffd1ea', '#fde08d', '#ff7eb3', '#ffffff'],
  });

  const layer = document.createElement('section');
  layer.className = 'stage-layer active bouquet-enter';

  const slots = [
    { top: '26%', left: '50%', rot: '0deg', delay: 80 },
    { top: '31%', left: '34%', rot: '-6deg', delay: 240 },
    { top: '31%', left: '66%', rot: '6deg', delay: 440 },
    { top: '43%', left: '28%', rot: '-8deg', delay: 640 },
    { top: '43%', left: '72%', rot: '8deg', delay: 840 },
    { top: '46%', left: '50%', rot: '-1deg', delay: 1020 },
  ];

  layer.innerHTML = `
    <div class="bouquet-stage-wrap" id="bouquet-stage" style="cursor: pointer;">
      <div class="bouquet-glow"></div>
      <img class="bouquet-base-img" src="/assets/bouquet-pastel.png" alt="Bó hoa ảnh kỷ niệm" />
      <span class="butterfly-fly" style="top: 14%; left: 18%;">🦋</span>
      <span class="butterfly-fly" style="top: 17%; right: 16%; animation-delay: 1.2s;">🦋</span>
      <div class="bouquet-bow-hold" id="bouquet-bow-hold" title="Ấn giữ hoặc chạm để bay vào dải ngân hà">
        <svg viewBox="0 0 78 78" width="78" height="78">
          <circle cx="39" cy="39" r="33" fill="none" stroke="rgba(255,245,223,0.25)" stroke-width="3" />
          <circle id="bow-ring-fill" cx="39" cy="39" r="33" fill="none" stroke="#fff0cb" stroke-width="3.5"
            stroke-dasharray="207.3" stroke-dashoffset="207.3" stroke-linecap="round"
            transform="rotate(-90 39 39)" />
        </svg>
      </div>
    </div>
    <div class="bouquet-hint-text" id="bouquet-hint">Chạm vào bó hoa để bất ngờ xuất hiện 🌸</div>
  `;
  root.appendChild(layer);

  const stageWrap = layer.querySelector('#bouquet-stage') as HTMLElement;
  const bowHold = layer.querySelector('#bouquet-bow-hold') as HTMLElement;
  const bowFill = layer.querySelector('#bow-ring-fill') as unknown as SVGCircleElement;
  const hint = layer.querySelector('#bouquet-hint') as HTMLElement;

  const cards: HTMLElement[] = [];
  slots.forEach((s, idx) => {
    const photo = COUPLE_DATA.photos[idx % COUPLE_DATA.photos.length];
    const card = document.createElement('div');
    card.className = 'bouquet-fanned-card';
    card.style.top = s.top;
    card.style.left = s.left;
    card.style.setProperty('--rot', s.rot);
    card.innerHTML = `<img src="${photo.src}" alt="Đức & Ngọc" />`;
    card.addEventListener('click', (e) => {
      e.stopPropagation();
      onOpenPhoto(photo);
    });
    stageWrap.appendChild(card);
    cards.push(card);
  });

  let phase: 'flowers' | 'ready' | 'loveRain' = 'flowers';
  const timers: number[] = [];
  let holdRaf = 0;

  // ONLY reveal photos when the user clicks the bouquet (as requested!)
  const revealPhotos = () => {
    if (phase !== 'flowers') return;
    phase = 'ready';
    void confetti({
      particleCount: 35,
      spread: 65,
      origin: { y: 0.45 },
      colors: ['#ff9ecf', '#fde08d', '#ffffff'],
    });
    hint.textContent = 'Ấn giữ nơ bó hoa (hoặc chạm) để bay vào dải ngân hà ✨';
    cards.forEach((c, idx) => {
      timers.push(
        window.setTimeout(() => {
          c.classList.add('revealed');
        }, slots[idx].delay)
      );
    });
    timers.push(
      window.setTimeout(() => {
        bowHold.classList.add('ready');
      }, 1100)
    );
  };

  const launchLoveRain = () => {
    if (phase === 'loveRain') return;
    phase = 'loveRain';
    layer.classList.add('fade-out');
    cosmos.setMode('loveRain');

    timers.push(
      window.setTimeout(() => {
        layer.innerHTML = '';
        layer.className = 'stage-layer active';
        layer.style.pointerEvents = 'none';
      }, 750)
    );

    // Slower LoveRain stream (11.5s) before condensing into Universe!
    timers.push(
      window.setTimeout(() => {
        cosmos.condenseLoveRain();
      }, 11500)
    );

    timers.push(
      window.setTimeout(() => {
        layer.remove();
        onComplete();
      }, 13200)
    );
  };

  stageWrap.addEventListener('click', () => {
    if (phase === 'flowers') revealPhotos();
  });
  hint.addEventListener('click', () => {
    if (phase === 'flowers') revealPhotos();
    else if (phase === 'ready') launchLoveRain();
  });

  let holdStart = 0;
  const startHold = (e: Event) => {
    e.stopPropagation();
    if (phase !== 'ready') return;
    holdStart = performance.now();
    const tickHold = () => {
      const p = Math.min(1, (performance.now() - holdStart) / 500);
      bowFill.style.strokeDashoffset = String(207.3 * (1 - p));
      if (p >= 1) {
        launchLoveRain();
      } else {
        holdRaf = requestAnimationFrame(tickHold);
      }
    };
    holdRaf = requestAnimationFrame(tickHold);
  };

  const cancelHold = () => {
    cancelAnimationFrame(holdRaf);
    if (phase === 'ready') {
      bowFill.style.strokeDashoffset = '207.3';
    }
  };

  bowHold.addEventListener('mousedown', startHold);
  bowHold.addEventListener('touchstart', startHold);
  window.addEventListener('mouseup', cancelHold);
  window.addEventListener('touchend', cancelHold);
  bowHold.addEventListener('click', (e) => {
    e.stopPropagation();
    if (phase === 'ready') launchLoveRain();
  });

  return () => {
    timers.forEach((t) => clearTimeout(t));
    cancelAnimationFrame(holdRaf);
    window.removeEventListener('mouseup', cancelHold);
    window.removeEventListener('touchend', cancelHold);
    layer.remove();
  };
}

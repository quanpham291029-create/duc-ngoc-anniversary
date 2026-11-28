import confetti from 'canvas-confetti';
import { CosmosEngine } from '../cosmos/cosmosEngine';
import { COUPLE_DATA, CouplePhoto } from '../data/content';
import { createLoveCta, spawnHeartBurst } from '../ui/cta';

export function runStage5EternalRoses(
  root: HTMLElement,
  cosmos: CosmosEngine,
  onOpenPhoto: (photo: CouplePhoto) => void,
  onComplete: () => void
): () => void {
  cosmos.setMode('stars');
  void confetti({
    particleCount: 40,
    spread: 75,
    origin: { y: 0.5 },
    colors: ['#ff4fa3', '#fde08d', '#fb7185', '#ffffff'],
  });

  const layer = document.createElement('section');
  layer.className = 'stage-layer active bouquet-enter';
  layer.innerHTML = `
    <div class="roses-layout">
      <div class="roses-copy" id="roses-copy">
        <h2 class="roses-title">${COUPLE_DATA.bouquetTitle}</h2>
        <div class="roses-badge">9 bông hồng ♥ Mãi mãi bên nhau</div>
        <p class="roses-poem">${COUPLE_DATA.bouquetPoem}</p>
      </div>
      <div class="roses-bouquet-wrap" id="roses-wrap">
        <img class="roses-bouquet-img" src="/assets/bouquet-red.png" alt="Bó hoa hồng đỏ bất tử" />
        <span class="butterfly-fly" style="top: 10%; left: 16%;">🦋</span>
        <span class="butterfly-fly" style="top: 14%; right: 14%; animation-delay: 1.4s;">🦋</span>
      </div>
    </div>
  `;

  const cta = createLoveCta('bqCta', 'Tiếp tục nhé');
  cta.style.marginTop = '8px';
  layer.querySelector('#roses-copy')!.appendChild(cta);
  root.appendChild(layer);

  const hotspots = [
    { top: '20%', left: '50%' },
    { top: '24%', left: '34%' },
    { top: '25%', left: '66%' },
    { top: '31%', left: '47%' },
    { top: '34%', left: '27%' },
    { top: '35%', left: '70%' },
    { top: '39%', left: '36%' },
    { top: '41%', left: '50%' },
    { top: '40%', left: '63%' },
  ];

  const wrap = layer.querySelector('#roses-wrap') as HTMLElement;
  hotspots.forEach((pos, idx) => {
    const btn = document.createElement('button');
    btn.className = 'rose-hotspot';
    btn.style.top = pos.top;
    btn.style.left = pos.left;
    btn.style.animationDelay = `${idx * 0.22}s`;
    btn.title = 'Nhấn để xem kỷ niệm';
    btn.addEventListener('click', () => {
      onOpenPhoto(COUPLE_DATA.photos[idx % COUPLE_DATA.photos.length]);
    });
    wrap.appendChild(btn);
  });

  const petalTimer = window.setInterval(() => {
    const petal = document.createElement('span');
    petal.textContent = Math.random() > 0.35 ? '🌹' : '♥';
    petal.style.position = 'fixed';
    petal.style.left = `${Math.random() * 100}vw`;
    petal.style.top = '-30px';
    petal.style.fontSize = `${12 + Math.random() * 10}px`;
    petal.style.color = '#ff4d88';
    petal.style.opacity = '0.8';
    petal.style.pointerEvents = 'none';
    petal.style.transition = 'transform 5s linear, opacity 5s linear';
    layer.appendChild(petal);
    requestAnimationFrame(() => {
      petal.style.transform = `translate(${(Math.random() - 0.5) * 140}px, 105vh) rotate(${Math.random() * 360}deg)`;
      petal.style.opacity = '0';
    });
    window.setTimeout(() => petal.remove(), 5100);
  }, 500);

  const finish = () => {
    clearInterval(petalTimer);
    spawnHeartBurst();
    layer.classList.add('fade-out');
    window.setTimeout(() => {
      layer.remove();
      onComplete();
    }, 650);
  };

  cta.addEventListener('click', finish);

  return () => {
    clearInterval(petalTimer);
    layer.remove();
  };
}

export function runStage6PhotoSphere(
  root: HTMLElement,
  cosmos: CosmosEngine,
  onComplete: () => void
): () => void {
  cosmos.initPhotoSphere(COUPLE_DATA.photos.map((p) => p.src));
  cosmos.setMode('photoSphere');
  cosmos.setSphereDistance(19.5, false);

  const layer = document.createElement('section');
  layer.className = 'stage-layer active';
  layer.style.pointerEvents = 'none';

  const cta = createLoveCta('sphere-click-hint', 'Nhấn vào quả cầu nhé', 'love-cta-bottom');
  cta.style.pointerEvents = 'auto';
  layer.appendChild(cta);
  root.appendChild(layer);

  // 4-step progression as requested:
  // 0 -> zoom closer ("Nhấn để bước vào trong")
  // 1 -> fly inside dense sphere ("Nhấn để ngắm ảnh trôi ngang")
  // 2 -> gentle horizontal panoramic glide ("Nhấn để quả cầu nổ tung")
  // 3 -> heart burst explosion into Rising Balloon Polaroids!
  let step = 0;
  const labelEl = cta.querySelector('.love-cta-label') as HTMLElement;

  const advance = () => {
    if (step === 0) {
      step = 1;
      cosmos.setSphereDistance(13.5, false);
      labelEl.textContent = 'Nhấn để bước vào trong';
    } else if (step === 1) {
      step = 2;
      cosmos.setSphereDistance(1.6, false);
      labelEl.textContent = 'Nhấn để ngắm ảnh trôi ngang';
    } else if (step === 2) {
      step = 3;
      cosmos.setSphereDistance(2.4, true);
      labelEl.textContent = 'Nhấn để quả cầu nổ tung';
    } else {
      spawnHeartBurst();
      layer.classList.add('fade-out');
      window.setTimeout(() => {
        layer.remove();
        onComplete();
      }, 650);
    }
  };

  cta.addEventListener('click', advance);

  return () => {
    layer.remove();
  };
}

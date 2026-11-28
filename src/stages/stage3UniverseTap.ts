import confetti from 'canvas-confetti';
import { CosmosEngine } from '../cosmos/cosmosEngine';
import { COUPLE_DATA } from '../data/content';

export function runStage3UniverseTap(
  root: HTMLElement,
  cosmos: CosmosEngine,
  onComplete: () => void
): () => void {
  cosmos.setMode('universe');

  const layer = document.createElement('section');
  layer.className = 'stage-layer active';
  layer.style.pointerEvents = 'none';

  const starsHtml = Array.from({ length: 16 }, () => {
    const left = Math.random() * 100;
    const top = Math.random() * 55;
    const delay = (Math.random() * 6).toFixed(2);
    return `<div class="shooting-star" style="left:${left}%;top:${top}%;animation-delay:${delay}s;"></div>`;
  }).join('');

  layer.innerHTML = `
    <div class="shooting-stars">${starsHtml}</div>
    <div class="start-wrap" id="start-wrap" style="pointer-events: auto;">
      <div class="start-label">Giữ hoặc chạm để bắt đầu</div>
      <svg viewBox="0 0 68 68" width="74" height="74">
        <circle cx="34" cy="34" r="30" fill="rgba(255,105,180,0.12)" stroke="rgba(255,182,193,0.3)" stroke-width="2" />
        <circle id="u-ring-fill" cx="34" cy="34" r="30" fill="none" stroke="#ff6b8a" stroke-width="3"
          stroke-dasharray="188.5" stroke-dashoffset="188.5" stroke-linecap="round" transform="rotate(-90 34 34)" />
        <circle cx="34" cy="34" r="8" fill="#fff" style="filter: drop-shadow(0 0 10px #ff6b8a);" />
      </svg>
    </div>
  `;
  root.appendChild(layer);

  const startWrap = layer.querySelector('#start-wrap') as HTMLElement;
  const ringFill = layer.querySelector('#u-ring-fill') as unknown as SVGCircleElement;

  let triggered = false;
  let holdRaf = 0;
  const timers: number[] = [];

  const triggerUniverse = () => {
    if (triggered) return;
    triggered = true;
    startWrap.style.opacity = '0';
    startWrap.style.pointerEvents = 'none';

    COUPLE_DATA.cosmosWords.forEach((word, idx) => {
      timers.push(
        window.setTimeout(() => {
          cosmos.burstUniverse();
          cosmos.morphToUniverseText(word);
          void confetti({
            particleCount: 40,
            spread: 75,
            origin: { y: 0.45 },
            colors: ['#ff1493', '#ff69b4', '#fde08d'],
          });
        }, idx * 3500 + 250)
      );
    });

    // Smooth vortex swirl transition into 3D Particle Heart!
    const totalDur = COUPLE_DATA.cosmosWords.length * 3500 + 500;
    timers.push(
      window.setTimeout(() => {
        cosmos.setMode('spiral');
      }, totalDur)
    );

    timers.push(
      window.setTimeout(() => {
        layer.classList.add('fade-out');
        cosmos.setMode('heart');
      }, totalDur + 1400)
    );

    timers.push(
      window.setTimeout(() => {
        layer.remove();
        onComplete();
      }, totalDur + 2100)
    );
  };

  let holdStart = 0;
  const startHold = () => {
    if (triggered) return;
    holdStart = performance.now();
    const tick = () => {
      const p = Math.min(1, (performance.now() - holdStart) / 600);
      ringFill.style.strokeDashoffset = String(188.5 * (1 - p));
      if (p >= 1) triggerUniverse();
      else holdRaf = requestAnimationFrame(tick);
    };
    holdRaf = requestAnimationFrame(tick);
  };
  const cancelHold = () => {
    cancelAnimationFrame(holdRaf);
    if (!triggered) ringFill.style.strokeDashoffset = '188.5';
  };

  startWrap.addEventListener('mousedown', startHold);
  startWrap.addEventListener('touchstart', startHold);
  window.addEventListener('mouseup', cancelHold);
  window.addEventListener('touchend', cancelHold);
  startWrap.addEventListener('click', triggerUniverse);

  return () => {
    timers.forEach((t) => clearTimeout(t));
    cancelAnimationFrame(holdRaf);
    window.removeEventListener('mouseup', cancelHold);
    window.removeEventListener('touchend', cancelHold);
    layer.remove();
  };
}

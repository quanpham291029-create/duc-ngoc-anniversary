import { CosmosEngine } from '../cosmos/cosmosEngine';
import { COUPLE_DATA } from '../data/content';

export function runStage4HeartMorph(
  root: HTMLElement,
  cosmos: CosmosEngine,
  onComplete: () => void
): () => void {
  cosmos.setMode('heart');

  const layer = document.createElement('section');
  layer.className = 'stage-layer active';
  layer.innerHTML = `
    <div id="heart-center-label" style="
      font-family: var(--font-script);
      font-size: clamp(34px, 5vw, 52px);
      color: #fff;
      text-shadow: 0 0 22px rgba(255, 79, 163, 0.9);
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.8s ease;
    ">${COUPLE_DATA.heartMorphWords[0]}</div>
  `;
  root.appendChild(layer);

  const label = layer.querySelector('#heart-center-label') as HTMLElement;
  const timers: number[] = [];

  timers.push(
    window.setTimeout(() => {
      label.style.opacity = '1';
    }, 1000)
  );

  timers.push(
    window.setTimeout(() => {
      label.style.opacity = '0';
      cosmos.morphToText(COUPLE_DATA.heartMorphWords[1]);
    }, 4200)
  );

  // Pixelated particle mosaic inside heart -> resolves into crisp couple photo
  timers.push(
    window.setTimeout(() => {
      void cosmos.morphToCouplePortrait(COUPLE_DATA.photos[0].src);
    }, 8400)
  );

  // Swirl particles upward before blooming into Red Rose Bouquet!
  timers.push(
    window.setTimeout(() => {
      cosmos.setMode('spiral');
      layer.classList.add('fade-out');
    }, 14800)
  );

  timers.push(
    window.setTimeout(() => {
      layer.remove();
      onComplete();
    }, 16100)
  );

  return () => {
    timers.forEach((t) => clearTimeout(t));
    layer.remove();
  };
}

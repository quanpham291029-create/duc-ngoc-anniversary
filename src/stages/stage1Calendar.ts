import confetti from 'canvas-confetti';
import { CosmosEngine } from '../cosmos/cosmosEngine';
import { COUPLE_DATA } from '../data/content';
import { musicEngine } from '../audio/musicEngine';
import { createLoveCta } from '../ui/cta';

interface CalendarDay {
  day: number;
  month: string;
  weekday: string;
  lunar: string;
  note: string;
  special?: boolean;
}

const CALENDAR_PAGES: CalendarDay[] = [
  { day: 27, month: 'THÁNG MƯỜI MỘT • 2026', weekday: 'THỨ SÁU', lunar: 'Tháng Mười 19 Bính Ngọ', note: 'Còn 4 ngày nữa' },
  { day: 28, month: 'THÁNG MƯỜI MỘT • 2026', weekday: 'THỨ BẢY', lunar: 'Tháng Mười 20 Bính Ngọ', note: 'Còn 3 ngày nữa' },
  { day: 29, month: 'THÁNG MƯỜI MỘT • 2026', weekday: 'CHỦ NHẬT', lunar: 'Tháng Mười 21 Bính Ngọ', note: 'Sắp đến rồi…' },
  { day: 30, month: 'THÁNG MƯỜI MỘT • 2026', weekday: 'THỨ HAI', lunar: 'Tháng Mười 22 Bính Ngọ', note: 'Ngày mai rồi…' },
  { day: 1, month: 'THÁNG MƯỜI HAI • 2026', weekday: 'THỨ BA', lunar: 'Kỷ niệm 1 năm', note: 'Ngày Đặc Biệt ♥', special: true },
];

export function runStage1Calendar(
  root: HTMLElement,
  cosmos: CosmosEngine,
  onMusicStarted: () => void,
  onComplete: () => void
): () => void {
  cosmos.setMode('stars');

  const layer = document.createElement('section');
  layer.className = 'stage-layer active';
  layer.style.background = 'radial-gradient(ellipse at 50% 42%, rgba(72, 12, 38, 0.42) 0%, rgba(16, 4, 24, 0.25) 60%, transparent 100%)';

  const motesHtml = Array.from({ length: 34 }, (_, i) => {
    const left = Math.random() * 100;
    const size = 4 + Math.random() * 8;
    const dur = 6 + Math.random() * 8;
    const delay = -Math.random() * 10;
    const isHeart = i % 5 === 0;
    return isHeart
      ? `<span class="cal-bg-heart" style="left:${left}%;font-size:${size + 6}px;animation-duration:${dur}s;animation-delay:${delay}s;">♥</span>`
      : `<span style="left:${left}%;width:${size}px;height:${size}px;animation-duration:${dur}s;animation-delay:${delay}s;"></span>`;
  }).join('');

  layer.innerHTML = `
    <div class="cal-motes">${motesHtml}</div>
    <div class="cal-board-wrap">
      <div class="cal-nail"></div>
      <svg class="cal-string" viewBox="0 0 116 32" fill="none">
        <path d="M58 2 L10 31 M58 2 L106 31" stroke="#f6d5a3" stroke-width="2.2" stroke-linecap="round" />
      </svg>
      <div class="cal-board cal-board-rich" id="cal-board">
        <div class="cal-header">
          <div class="cal-rings">
            <span></span><span></span><span></span><span></span>
          </div>
          <div class="cal-header-title">Lịch Tình Yêu • 2026</div>
        </div>
        <div class="cal-stubs"></div>
        <div class="cal-pages" id="cal-pages"></div>
        <div class="cal-stack-edge"></div>
      </div>
      <div class="cal-dedication" id="cal-dedication">Dành tặng ${COUPLE_DATA.girlName} ♥</div>
    </div>
  `;

  const cta = createLoveCta('calCta', 'Nhấn để lật lịch');
  cta.style.marginTop = '18px';
  layer.querySelector('.cal-board-wrap')!.appendChild(cta);
  root.appendChild(layer);

  const pagesEl = layer.querySelector('#cal-pages') as HTMLElement;
  const calBoard = layer.querySelector('#cal-board') as HTMLElement;
  const dedication = layer.querySelector('#cal-dedication') as HTMLElement;

  const pageNodes: HTMLElement[] = [];
  for (let i = CALENDAR_PAGES.length - 1; i >= 0; i--) {
    const p = CALENDAR_PAGES[i];
    const div = document.createElement('div');
    div.className = 'cal-page';
    div.innerHTML = `
      <div class="cal-month">${p.month}</div>
      <div class="cal-num ${p.special ? 'special' : ''}">
        <span>${p.day}</span>
        ${
          p.special
            ? `<svg class="cal-heart-svg" id="cal-heart-svg" viewBox="0 0 130 120" fill="none">
                 <path d="M65 106 C30 84, 8 60, 10 34 C12 16, 30 8, 47 16 C56 20, 62 28, 65 34 C68 28, 74 20, 83 16 C100 8, 118 16, 120 34 C122 60, 100 84, 65 106 Z"
                   stroke="#d11149" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
               </svg>`
            : ''
        }
      </div>
      <div class="cal-weekday">${p.weekday}</div>
      <div class="cal-lunar">
        <span>${p.lunar}</span>
        <span class="cal-note">${p.note}</span>
      </div>
    `;
    pagesEl.appendChild(div);
    pageNodes.unshift(div);
  }

  let started = false;
  const timers: number[] = [];

  const beginTearing = () => {
    if (started) return;
    started = true;
    musicEngine.start();
    onMusicStarted();
    cta.style.opacity = '0';
    cta.style.pointerEvents = 'none';

    for (let i = 0; i < CALENDAR_PAGES.length - 1; i++) {
      timers.push(
        window.setTimeout(() => {
          pageNodes[i].classList.add('tearing');
          void confetti({
            particleCount: 18,
            spread: 55,
            origin: { x: 0.5, y: 0.36 },
            colors: ['#fde08d', '#ff4fa3', '#ffffff'],
          });
        }, i * 1650 + 350)
      );
    }

    timers.push(
      window.setTimeout(() => {
        layer.querySelector('#cal-heart-svg')?.classList.add('drawn');
        dedication.classList.add('show');
      }, 4 * 1650 + 300)
    );

    // Slower, dreamy spiral galaxy transition (3.2s) into Photo Bouquet
    timers.push(
      window.setTimeout(() => {
        layer.classList.add('fade-out');
        cosmos.setMode('spiral');
      }, 4 * 1650 + 2400)
    );

    timers.push(
      window.setTimeout(() => {
        layer.remove();
        onComplete();
      }, 4 * 1650 + 5600)
    );
  };

  cta.addEventListener('click', beginTearing);
  calBoard.addEventListener('click', beginTearing);

  return () => {
    timers.forEach((t) => clearTimeout(t));
    layer.remove();
  };
}

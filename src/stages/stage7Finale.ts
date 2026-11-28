import { CosmosEngine } from '../cosmos/cosmosEngine';
import { COUPLE_DATA } from '../data/content';

interface Lantern {
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
  swayOffset: number;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
  isHeart: boolean;
}

interface FireworkParticle {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
}

interface Firefly {
  x: number;
  y: number;
  r: number;
  vy: number;
  phase: number;
}

const SKY_WORDS = ['Đức ♥ Ngọc', '1 Năm Bên Nhau', 'Mãi Bên Nhau ♥'];

export function runStage9Finale(
  root: HTMLElement,
  cosmos: CosmosEngine,
  onRestart: () => void
): () => void {
  cosmos.setMode('finale');

  const layer = document.createElement('section');
  layer.className = 'stage-layer active';
  layer.style.padding = '0';

  const bgImg = document.createElement('img');
  bgImg.src = '/assets/finale-bg.jpg';
  bgImg.alt = '';
  bgImg.className = 'finale-bg-img';
  layer.appendChild(bgImg);

  const canvas = document.createElement('canvas');
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.zIndex = '15';
  layer.appendChild(canvas);

  const panel = document.createElement('div');
  panel.className = 'fn-panel';
  panel.innerHTML = `
    <div class="fn-heading">${COUPLE_DATA.finaleFooterTitle}</div>
    <div class="fn-card">
      <div class="fn-card-label">${COUPLE_DATA.finaleCounterLabel}</div>
      <div class="fn-days" id="counter-days">365 ngày</div>
      <div class="fn-hms" id="counter-hms">00 giờ 00 phút 00 giây</div>
    </div>
    <button class="fn-replay" id="finale-restart-btn">↺ Xem lại từ đầu</button>
  `;
  layer.appendChild(panel);
  root.appendChild(layer);

  const ctx = canvas.getContext('2d')!;
  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const lanterns: Lantern[] = Array.from({ length: 26 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    w: 18 + Math.random() * 14,
    h: 24 + Math.random() * 18,
    vy: 0.32 + Math.random() * 0.42,
    swayOffset: Math.random() * Math.PI * 2,
  }));

  const fireflies: Firefly[] = Array.from({ length: 42 }, () => ({
    x: Math.random() * window.innerWidth,
    y: window.innerHeight * (0.55 + Math.random() * 0.45),
    r: 1.5 + Math.random() * 2.5,
    vy: 0.15 + Math.random() * 0.3,
    phase: Math.random() * Math.PI * 2,
  }));

  const rockets: Rocket[] = [];
  const fwParticles: FireworkParticle[] = [];
  const colors = ['#ff4fa3', '#fde08d', '#a78bfa', '#7dd3fc', '#ffffff', '#fb7185'];

  const launchRocket = (isHeart = false) => {
    rockets.push({
      x: window.innerWidth * (0.14 + Math.random() * 0.72),
      y: window.innerHeight * 0.85,
      vy: -(10.5 + Math.random() * 4),
      targetY: window.innerHeight * (0.12 + Math.random() * 0.28),
      color: colors[Math.floor(Math.random() * colors.length)],
      isHeart,
    });
  };

  const explodeAt = (cx: number, cy: number, col: string, isHeart: boolean) => {
    if (isHeart) {
      for (let i = 0; i < 90; i++) {
        const a = (i / 90) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(a), 3) * 0.22;
        const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 0.22;
        fwParticles.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: hx,
          vy: hy,
          alpha: 1,
          color: i % 4 === 0 ? '#ffffff' : '#ff4fa3',
        });
      }
      return;
    }

    for (let i = 0; i < 110; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 6.0;
      fwParticles.push({
        x: cx,
        y: cy,
        px: cx,
        py: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        alpha: 1,
        color: i % 5 === 0 ? '#ffffff' : col,
      });
    }
  };

  launchRocket(true);
  launchRocket(false);
  const fwTimer = window.setInterval(() => {
    launchRocket(Math.random() < 0.28);
    if (Math.random() < 0.5) launchRocket(false);
  }, 750);

  let skyWordIdx = 0;
  let skyWordAlpha = 0;
  const wordTimer = window.setInterval(() => {
    skyWordIdx = (skyWordIdx + 1) % SKY_WORDS.length;
    skyWordAlpha = 0;
    launchRocket(true);
  }, 4200);

  let rafId = 0;
  let t = 0;

  const drawPaperLantern = (l: Lantern, flicker: number) => {
    const { x, y, w, h } = l;
    const bloom = ctx.createRadialGradient(x, y + h * 0.2, 2, x, y, h * 1.9);
    bloom.addColorStop(0, `rgba(255, 220, 140, ${0.55 + flicker * 0.15})`);
    bloom.addColorStop(0.4, 'rgba(255, 110, 60, 0.24)');
    bloom.addColorStop(1, 'rgba(255, 70, 90, 0)');
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(x, y, h * 1.9, 0, Math.PI * 2);
    ctx.fill();

    const topW = w * 0.62;
    const botW = w * 0.38;
    const bodyGrad = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
    bodyGrad.addColorStop(0, '#ff8f4d');
    bodyGrad.addColorStop(0.55, '#ffc978');
    bodyGrad.addColorStop(1, '#fff3c4');

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(x - topW, y - h * 0.45);
    ctx.quadraticCurveTo(x, y - h * 0.58, x + topW, y - h * 0.45);
    ctx.lineTo(x + botW, y + h * 0.45);
    ctx.lineTo(x - botW, y + h * 0.45);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(130, 50, 20, 0.6)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - botW, y + h * 0.45);
    ctx.lineTo(x + botW, y + h * 0.45);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y + h * 0.25, 2.2 + flicker, 0, Math.PI * 2);
    ctx.fill();
  };

  const render = () => {
    rafId = requestAnimationFrame(render);
    t += 0.025;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Glowing fireflies rising from the forest
    for (const f of fireflies) {
      f.y -= f.vy;
      f.x += Math.sin(t + f.phase) * 0.3;
      if (f.y < h * 0.45) {
        f.y = h + 10;
        f.x = Math.random() * w;
      }
      const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.5 + f.phase));
      ctx.fillStyle = `rgba(253, 224, 141, ${alpha})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const l of lanterns) {
      l.y -= l.vy;
      l.x += Math.sin(t + l.swayOffset) * 0.28;
      if (l.y < -50) {
        l.y = h + 30;
        l.x = Math.random() * w;
      }
      drawPaperLantern(l, Math.sin(t * 4 + l.swayOffset) * 0.5);
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.y += r.vy;
      r.vy *= 0.985;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x, r.y + 18);
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
      ctx.fill();

      if (r.y <= r.targetY || r.vy > -1.5) {
        explodeAt(r.x, r.y, r.color, r.isHeart);
        rockets.splice(i, 1);
      }
    }

    for (let i = fwParticles.length - 1; i >= 0; i--) {
      const p = fwParticles[i];
      p.px = p.x;
      p.py = p.y;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.048;
      p.vx *= 0.984;
      p.alpha -= 0.012;
      if (p.alpha <= 0) {
        fwParticles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.alpha;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    skyWordAlpha = Math.min(1, skyWordAlpha + 0.025);
    ctx.save();
    ctx.globalAlpha = skyWordAlpha;
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.min(58, w * 0.095)}px "Dancing Script", cursive`;
    ctx.shadowColor = 'rgba(255, 79, 163, 0.9)';
    ctx.shadowBlur = 26;
    ctx.fillStyle = 'rgba(255, 236, 246, 0.96)';
    ctx.fillText(SKY_WORDS[skyWordIdx], w / 2, h * 0.25);
    ctx.restore();
  };
  render();

  const startMs = new Date(COUPLE_DATA.startDateIso).getTime();
  const daysEl = panel.querySelector('#counter-days') as HTMLElement;
  const hmsEl = panel.querySelector('#counter-hms') as HTMLElement;

  const updateCounter = () => {
    const diff = Math.max(0, Date.now() - startMs);
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    daysEl.textContent = `${days} ngày`;
    hmsEl.textContent = `${String(hours).padStart(2, '0')} giờ ${String(mins).padStart(2, '0')} phút ${String(secs).padStart(2, '0')} giây`;
  };
  updateCounter();
  const counterTimer = window.setInterval(updateCounter, 1000);

  panel.querySelector('#finale-restart-btn')?.addEventListener('click', () => {
    layer.classList.add('fade-out');
    window.setTimeout(() => {
      layer.remove();
      onRestart();
    }, 500);
  });

  return () => {
    cancelAnimationFrame(rafId);
    clearInterval(fwTimer);
    clearInterval(wordTimer);
    clearInterval(counterTimer);
    window.removeEventListener('resize', resize);
    layer.remove();
  };
}

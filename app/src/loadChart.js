import { stressAt, CHAPTERS, TOTAL } from './sim.js';

export class LoadChart {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.w = 0;
    this.h = 0;
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(10, rect.width);
    this.h = Math.max(10, rect.height);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.dpr = dpr;
  }

  draw(time) {
    const { ctx, w, h } = this;
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const padL = 22;
    const padR = 8;
    const padT = 8;
    const padB = 18;
    const x0 = padL;
    const x1 = w - padR;
    const y0 = padT;
    const y1 = h - padB;
    const bw = x1 - x0;
    const bh = y1 - y0;
    const X = (t) => x0 + (t / TOTAL) * bw;
    const Y = (v) => y1 - v * bh;

    // chapter bands
    for (let i = 0; i < CHAPTERS.length; i++) {
      const c = CHAPTERS[i];
      const a = X(c.start);
      const b = X(c.end);
      if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(125, 200, 230, 0.025)';
        ctx.fillRect(a, y0, b - a, bh);
      }
      if (c.id === 'failure') {
        ctx.fillStyle = 'rgba(255, 84, 108, 0.07)';
        ctx.fillRect(a, y0, b - a, bh);
      }
      if (i > 0) {
        ctx.strokeStyle = 'rgba(140, 200, 225, 0.09)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a, y0);
        ctx.lineTo(a, y1);
        ctx.stroke();
      }
    }

    // horizontal rules
    ctx.strokeStyle = 'rgba(140, 200, 225, 0.09)';
    ctx.lineWidth = 1;
    for (const v of [0, 0.5, 1]) {
      ctx.beginPath();
      ctx.moveTo(x0, Y(v));
      ctx.lineTo(x1, Y(v));
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(143, 171, 185, 0.75)';
    ctx.font = '9px "JetBrains Mono Variable", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('100', x0 - 5, Y(1) + 3);
    ctx.fillText('50', x0 - 5, Y(0.5) + 3);
    ctx.fillText('0', x0 - 5, Y(0) + 3);

    const samples = 360;
    const series = [
      { key: 'supraspinatus', color: '#ffad5a', width: 1.35, alpha: 0.95 },
      { key: 'biceps', color: '#7adcf6', width: 1.35, alpha: 0.95 },
      { key: 'labrum', color: '#ff5f7d', width: 1.35, alpha: 0.95 },
      { key: 'pain', color: '#f2f5ff', width: 1.0, alpha: 0.55, dash: [3, 3] },
    ];
    for (const s of series) {
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const t = (i / samples) * TOTAL;
        const v = stressAt(t)[s.key];
        const x = X(t);
        const y = Y(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = s.alpha;
      ctx.lineWidth = s.width;
      ctx.setLineDash(s.dash || []);
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }

    // pain event marker
    const evX = X(41.0);
    ctx.strokeStyle = 'rgba(255, 95, 125, 0.5)';
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(evX, y0);
    ctx.lineTo(evX, y1);
    ctx.stroke();
    ctx.setLineDash([]);

    // current time marker
    const x = X(Math.max(0, Math.min(TOTAL, time)));
    ctx.strokeStyle = 'rgba(233, 244, 252, 0.75)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y0 - 2);
    ctx.lineTo(x, y1 + 2);
    ctx.stroke();
    const st = stressAt(time);
    for (const s of series) {
      const v = st[s.key];
      if (s.key === 'pain') continue;
      ctx.beginPath();
      ctx.arc(x, Y(v), 2.2, 0, Math.PI * 2);
      ctx.fillStyle = '#071019';
      ctx.fill();
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // chapter ticks at bottom
    ctx.fillStyle = 'rgba(143, 171, 185, 0.8)';
    ctx.font = '9px "JetBrains Mono Variable", monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i < CHAPTERS.length; i++) {
      const c = CHAPTERS[i];
      const cx = X((c.start + c.end) / 2);
      ctx.fillText(c.num, cx, h - 4);
    }
  }
}

import * as THREE from 'three';

const SVG_NS = 'http://www.w3.org/2000/svg';

export class Annotations {
  constructor(container) {
    this.container = container;
    this.svg = document.createElementNS(SVG_NS, 'svg');
    this.svg.setAttribute('class', 'annotation-svg');
    this.svg.innerHTML = `
      <defs>
        <marker id="arrow-danger" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#ff5b45"></path>
        </marker>
        <marker id="arrow-warn" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#ffbe5a"></path>
        </marker>
        <marker id="arrow-cyan" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#7adcf6"></path>
        </marker>
        <marker id="arrow-good" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#6ce3ac"></path>
        </marker>
      </defs>
    `;
    this.container.appendChild(this.svg);
    this.labelsEl = document.createElement('div');
    this.labelsEl.className = 'annotation-labels';
    this.container.appendChild(this.labelsEl);
    this.items = [];
    this.arrows = [];
    this.resolve = () => null;
    this._v = new THREE.Vector3();
    this.signature = '';
  }

  setResolver(fn) {
    this.resolve = fn;
  }

  setScene(labels, arrows, signature) {
    if (signature === this.signature) return;
    this.signature = signature;
    this.labelsEl.innerHTML = '';
    this.svg.querySelectorAll('.annotation-dynamic').forEach((n) => n.remove());
    this.items = [];
    this.arrows = [];

    for (const l of labels) {
      const el = document.createElement('div');
      el.className = `anno-label tone-${l.tone || 'cyan'}`;
      el.innerHTML = `<div class="anno-title">${l.text}</div>${l.sub ? `<div class="anno-sub">${l.sub}</div>` : ''}`;
      this.labelsEl.appendChild(el);
      const line = document.createElementNS(SVG_NS, 'path');
      line.setAttribute('class', `anno-line annotation-dynamic tone-${l.tone || 'cyan'}`);
      this.svg.appendChild(line);
      const dot = document.createElementNS(SVG_NS, 'circle');
      dot.setAttribute('class', `anno-reticle annotation-dynamic tone-${l.tone || 'cyan'}`);
      dot.setAttribute('r', '3.4');
      this.svg.appendChild(dot);
      const ring = document.createElementNS(SVG_NS, 'circle');
      ring.setAttribute('class', `anno-pulse annotation-dynamic tone-${l.tone || 'cyan'}`);
      ring.setAttribute('r', '8.5');
      this.svg.appendChild(ring);
      this.items.push({ ...l, el, line, dot, ring, width: 0, height: 0, measured: false });
    }

    for (const a of arrows) {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('class', `force-arrow annotation-dynamic tone-${a.tone || 'danger'}`);
      path.setAttribute('marker-end', `url(#arrow-${a.tone || 'danger'})`);
      this.svg.appendChild(path);
      this.arrows.push({ ...a, path });
    }
  }

  _project(pos, camera, w, h) {
    this._v.copy(pos).project(camera);
    const inFront = this._v.z < 1;
    return { x: (this._v.x * 0.5 + 0.5) * w, y: (-this._v.y * 0.5 + 0.5) * h, inFront };
  }

  update(camera, safe) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (const item of this.items) {
      const target = this.resolve(item.target);
      if (!target) {
        item.el.style.opacity = '0';
        item.line.style.opacity = '0';
        item.dot.style.opacity = '0';
        item.ring.style.opacity = '0';
        continue;
      }
      const p = this._project(target, camera, w, h);
      const visible = p.inFront && p.x > -60 && p.x < w + 60 && p.y > -60 && p.y < h + 60;
      const op = visible ? '1' : '0';
      item.el.style.opacity = op;
      item.line.style.opacity = visible ? '0.85' : '0';
      item.dot.style.opacity = op;
      item.ring.style.opacity = visible ? '0.9' : '0';
      if (!visible) continue;
      if (!item.measured) {
        item.width = item.el.offsetWidth || 200;
        item.height = item.el.offsetHeight || 44;
        item.measured = true;
      }
      const gap = 58;
      const width = item.width;
      const height = item.height;
      let x = item.side === 'left' ? p.x - gap - width : p.x + gap;
      let y = p.y + (item.dy || 0) - height / 2;
      x = Math.max(safe.left, Math.min(safe.right - width, x));
      y = Math.max(safe.top, Math.min(safe.bottom - height, y));
      item.el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
      const lineSide = item.side === 'left' ? x + width : x;
      const lineY = y + height / 2;
      item.line.setAttribute('d', `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${lineSide.toFixed(1)} ${lineY.toFixed(1)}`);
      item.dot.setAttribute('cx', p.x.toFixed(1));
      item.dot.setAttribute('cy', p.y.toFixed(1));
      item.ring.setAttribute('cx', p.x.toFixed(1));
      item.ring.setAttribute('cy', p.y.toFixed(1));
      item.ring.style.transformOrigin = `${p.x}px ${p.y}px`;
    }

    for (const a of this.arrows) {
      const target = this.resolve(a.from);
      if (!target) {
        a.path.style.opacity = '0';
        continue;
      }
      const p = this._project(target, camera, w, h);
      const visible = p.inFront && p.x > -40 && p.x < w + 40 && p.y > -40 && p.y < h + 40;
      a.path.style.opacity = visible ? '0.95' : '0';
      if (!visible) continue;
      const ex = p.x + (a.dx || 0);
      const ey = p.y + (a.dy || 0);
      a.path.setAttribute('d', `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    }
  }
}

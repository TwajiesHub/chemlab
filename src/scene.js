// The atom uses schematic 3D coordinates projected to Canvas 2D.
export function createScene(canvas, getAtom) {
  const ctx = canvas.getContext('2d');
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const initial = { yaw: 0.45, pitch: 0.38, zoom: 1 };
  let { yaw, pitch, zoom } = initial;
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false;
  let frame = null;
  let lastTime = null;
  let time = 0;
  let drag = null;

  function rotate([x, y, z]) {
    const horizontal = x * Math.cos(yaw) + z * Math.sin(yaw);
    const depth = z * Math.cos(yaw) - x * Math.sin(yaw);
    return [
      horizontal,
      y * Math.cos(pitch) - depth * Math.sin(pitch),
      depth * Math.cos(pitch) + y * Math.sin(pitch),
    ];
  }

  function invalidate() {
    if (frame === null) frame = requestAnimationFrame(draw);
  }

  function draw(now) {
    frame = null;
    const animating = visible && !paused && !drag;
    if (animating && lastTime !== null) time += Math.min((now - lastTime) / 1000, 0.05);
    lastTime = animating ? now : null;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const atom = getAtom();
    const outerRadius = 1.25 + Math.max(0, atom.shells.findLastIndex(Boolean)) * 0.65;
    const scale = Math.min(width, height) * Math.min(0.19, 0.42 / outerRadius) * zoom;
    const project = point => {
      const [x, y, z] = rotate(point);
      const perspective = 12 / (12 - z);
      return [width / 2 + x * scale * perspective, height / 2 + y * scale * perspective, z, perspective];
    };

    const points = [];
    atom.shells.forEach((count, index) => {
      if (!count) return;
      const radius = 1.25 + index * 0.65;
      const tilt = index * 0.72 - 0.5;
      const position = angle => [
        radius * Math.cos(angle),
        radius * Math.sin(angle) * Math.cos(tilt),
        radius * Math.sin(angle) * Math.sin(tilt),
      ];
      ctx.beginPath();
      for (let step = 0; step <= 100; step++) {
        const [x, y] = project(position(step * Math.PI / 50));
        if (step === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(151, 198, 196, 0.33)';
      ctx.lineWidth = 1;
      ctx.stroke();

      for (let electron = 0; electron < count; electron++) {
        const angle = electron * 2 * Math.PI / count + time * (0.7 - index * 0.08) + index;
        points.push({ screen: project(position(angle)), radius: 0.10, color: '#a8f1e0' });
      }
    });

    const total = atom.p + atom.n;
    for (let index = 0; index < total; index++) {
      const fraction = (index + 0.5) / total;
      const phi = Math.acos(1 - 2 * fraction);
      const theta = index * 2.399963;
      const radius = total === 1 ? 0 : 0.42 * Math.cbrt(fraction * total / 12);
      const position = [
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta),
      ];
      points.push({
        screen: project(position),
        radius: 0.13,
        color: index < atom.p ? '#efa47d' : '#93b1d0',
      });
    }

    points.sort((a, b) => a.screen[2] - b.screen[2]);
    for (const { screen: [x, y, , perspective], radius, color } of points) {
      const size = Math.max(2, radius * scale * perspective);
      const gradient = ctx.createRadialGradient(x - size * 0.3, y - size * 0.3, 0, x, y, size);
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(0.38, color);
      gradient.addColorStop(1, '#263438');
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    }
    if (animating) invalidate();
  }

  function turn(horizontal, vertical) {
    yaw += horizontal;
    pitch = clamp(pitch + vertical, -1.5, 1.5);
    invalidate();
  }

  function zoomBy(delta) {
    zoom = clamp(zoom + delta, 0.65, 1.65);
    invalidate();
  }

  function reset() {
    ({ yaw, pitch, zoom } = initial);
    invalidate();
  }

  const keys = {
    ArrowLeft: () => turn(-0.15, 0),
    ArrowRight: () => turn(0.15, 0),
    ArrowUp: () => turn(0, -0.15),
    ArrowDown: () => turn(0, 0.15),
    '+': () => zoomBy(0.15),
    '=': () => zoomBy(0.15),
    '-': () => zoomBy(-0.15),
  };
  canvas.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || !Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    keys[event.key]();
  });
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
    invalidate();
  });
  canvas.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    turn((event.clientX - drag.x) * 0.009, (event.clientY - drag.y) * 0.009);
    drag.x = event.clientX;
    drag.y = event.clientY;
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, event => {
      if (drag?.id !== event.pointerId) return;
      drag = null;
      invalidate();
    });
  }
  canvas.addEventListener('wheel', event => {
    if (!event.shiftKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    zoomBy(-(event.deltaY || event.deltaX) * 0.001);
  }, { passive: false });

  new ResizeObserver(invalidate).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    invalidate();
  }).observe(canvas);

  return {
    get paused() { return paused; },
    toggle() {
      paused = !paused;
      invalidate();
    },
    reset,
    zoomBy,
    invalidate,
  };
}

import { useEffect, useRef } from 'react';

export default function SnowfallBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const snowflakes = Array.from({ length: 58 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.8,
      speedY: 0.25 + Math.random() * 0.65,
      speedX: (Math.random() - 0.5) * 0.35,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const bokeh = Array.from({ length: 14 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.85,
      r: 26 + Math.random() * 58,
      phase: Math.random() * Math.PI * 2,
      hue: Math.random() > 0.25 ? '245, 190, 82' : '214, 64, 78',
    }));

    const sparkles = [];
    let lastSpawn = 0;

    const handlePointerMove = (e) => {
      const now = performance.now();
      if (now - lastSpawn < 38) return;
      lastSpawn = now;
      sparkles.push({
        x: e.clientX + (Math.random() - 0.5) * 10,
        y: e.clientY + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -0.4 - Math.random() * 0.8,
        size: 1.8 + Math.random() * 2.4,
        life: 1,
      });
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const render = (time) => {
      ctx.clearRect(0, 0, width, height);

      bokeh.forEach((b) => {
        const pulse = 0.045 + Math.sin(time * 0.001 + b.phase) * 0.025;
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        grad.addColorStop(0, `rgba(${b.hue}, ${pulse * 1.6})`);
        grad.addColorStop(1, `rgba(${b.hue}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      });

      snowflakes.forEach((s) => {
        s.y += s.speedY;
        s.x += s.speedX + Math.sin(time * 0.0007 + s.r) * 0.15;
        if (s.y > height + 6) {
          s.y = -6;
          s.x = Math.random() * width;
        }
        if (s.x > width + 6) s.x = -6;
        if (s.x < -6) s.x = width + 6;

        ctx.fillStyle = `rgba(253, 247, 236, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      for (let i = sparkles.length - 1; i >= 0; i -= 1) {
        const sp = sparkles[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.028;
        if (sp.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(253, 225, 156, ${sp.life * 0.85})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="festive-canvas" aria-hidden="true" />;
}
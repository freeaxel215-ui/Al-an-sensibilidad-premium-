/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';

export default function BackgroundParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(canvas);

    // Particles configuration
    const particleCount = 40;
    const particles: Array<{
      x: number;
      y: number;
      radius: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
    }> = [];

    const colors = [
      'rgba(168, 85, 247, ', // Purple
      'rgba(59, 130, 246, ',  // Blue
      'rgba(236, 72, 153, ',  // Pink
      'rgba(34, 211, 238, ',  // Cyan
    ];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2 + 1,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.5 + 0.1,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    // Glowing orbs configuration
    const glows = [
      { x: width * 0.2, y: height * 0.2, rx: 200, ry: 200, tx: width * 0.2, ty: height * 0.2, vx: 0.15, vy: 0.12, color: 'rgba(59, 130, 246, 0.08)' },
      { x: width * 0.8, y: height * 0.7, rx: 250, ry: 250, tx: width * 0.8, ty: height * 0.7, vx: -0.12, vy: -0.15, color: 'rgba(168, 85, 247, 0.08)' },
      { x: width * 0.5, y: height * 0.5, rx: 180, ry: 180, tx: width * 0.5, ty: height * 0.5, vx: 0.1, vy: -0.1, color: 'rgba(236, 72, 153, 0.05)' },
    ];

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw glowing lights (Ambient glows)
      glows.forEach((g) => {
        // Simple organic drift
        g.x += g.vx;
        g.y += g.vy;

        if (g.x < 0 || g.x > width) g.vx *= -1;
        if (g.y < 0 || g.y > height) g.vy *= -1;

        const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.rx);
        grad.addColorStop(0, g.color);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      });

      // 2. Draw Floating Particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around screen boundaries
        if (p.x < 0) p.x = width;
        else if (p.x > width) p.x = 0;

        if (p.y < 0) p.y = height;
        else if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.alpha})`;
        ctx.shadowColor = p.color + '0.5)';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none -z-10 bg-[#06070d]"
      id="bg-ambient-particles"
    />
  );
}

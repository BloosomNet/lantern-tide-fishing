// render-fish.js — one painter for every species, five body plans.
// Round, long, flat, eel, and ray silhouettes, each with its own markings,
// so a Sunperch never reads as a Moonscale even shrunk to a thumbnail.

function bodyPath(ctx, shape, len, hgt) {
  ctx.beginPath();
  if (shape === 'eel') {
    ctx.moveTo(-len / 2, 0);
    ctx.bezierCurveTo(-len * 0.2, -hgt * 0.9, len * 0.25, hgt * 0.7, len / 2, -hgt * 0.1);
    ctx.bezierCurveTo(len * 0.25, hgt * 1.1, -len * 0.2, -hgt * 0.2, -len / 2, hgt * 0.35);
  } else if (shape === 'ray') {
    ctx.moveTo(len / 2, 0);
    ctx.bezierCurveTo(len * 0.1, -hgt * 1.15, -len * 0.42, -hgt * 0.55, -len / 2, 0);
    ctx.bezierCurveTo(-len * 0.42, hgt * 0.55, len * 0.1, hgt * 1.15, len / 2, 0);
  } else if (shape === 'flat') {
    ctx.ellipse(0, 0, len / 2, hgt * 0.78, 0, 0, Math.PI * 2);
  } else if (shape === 'long') {
    ctx.moveTo(len / 2, 0);
    ctx.bezierCurveTo(len * 0.18, -hgt * 0.62, -len * 0.3, -hgt * 0.4, -len / 2, 0);
    ctx.bezierCurveTo(-len * 0.3, hgt * 0.4, len * 0.18, hgt * 0.62, len / 2, 0);
  } else { // round
    ctx.moveTo(len / 2, 0);
    ctx.bezierCurveTo(len * 0.22, -hgt * 0.95, -len * 0.34, -hgt * 0.72, -len / 2, 0);
    ctx.bezierCurveTo(-len * 0.34, hgt * 0.72, len * 0.22, hgt * 0.95, len / 2, 0);
  }
  ctx.closePath();
}

function tailAndFins(ctx, species, len, hgt, wag) {
  ctx.fillStyle = species.fin;
  ctx.globalAlpha = 0.92;
  // Tail, wagging with the swim cycle.
  ctx.beginPath();
  const tx = -len / 2;
  const spread = hgt * (species.shape === 'eel' ? 0.5 : 0.95);
  ctx.moveTo(tx + 4, 0);
  ctx.lineTo(tx - len * 0.24, -spread + wag * 6);
  ctx.lineTo(tx - len * 0.17, wag * 4);
  ctx.lineTo(tx - len * 0.24, spread + wag * 6);
  ctx.closePath();
  ctx.fill();
  if (species.shape === 'ray') {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(tx, 0);
    ctx.quadraticCurveTo(tx - len * 0.45, wag * 14, tx - len * 0.72, wag * 22);
    ctx.stroke();
  }
  // Dorsal fin — a sail on the Runner, a ridge on the rest.
  ctx.beginPath();
  if (species.mark === 'sail') {
    ctx.moveTo(-len * 0.28, -hgt * 0.42);
    ctx.quadraticCurveTo(0, -hgt * 1.5, len * 0.3, -hgt * 0.4);
    ctx.quadraticCurveTo(0, -hgt * 0.62, -len * 0.28, -hgt * 0.42);
  } else if (species.shape !== 'eel' && species.shape !== 'ray') {
    ctx.moveTo(-len * 0.24, -hgt * 0.62);
    ctx.quadraticCurveTo(len * 0.02, -hgt * 1.18, len * 0.26, -hgt * 0.58);
    ctx.quadraticCurveTo(0, -hgt * 0.8, -len * 0.24, -hgt * 0.62);
  }
  ctx.fill();
  // Pectoral fin.
  ctx.beginPath();
  ctx.ellipse(len * 0.08, hgt * 0.34, len * 0.13, hgt * 0.3, 0.7 + wag * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function markings(ctx, species, len, hgt, time) {
  ctx.save();
  bodyPath(ctx, species.shape, len, hgt);
  ctx.clip();
  // Belly light from below.
  const belly = ctx.createLinearGradient(0, -hgt, 0, hgt);
  belly.addColorStop(0, 'rgba(255,255,255,0)');
  belly.addColorStop(1, species.belly);
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = belly;
  ctx.fillRect(-len / 2, -hgt, len, hgt * 2);
  ctx.globalAlpha = 1;

  if (species.mark === 'stripes' || species.mark === 'bands') {
    ctx.fillStyle = species.fin;
    ctx.globalAlpha = species.mark === 'bands' ? 0.95 : 0.55;
    const bands = species.mark === 'bands' ? [-0.28, 0.02, 0.3] : [-0.3, -0.08, 0.14, 0.34];
    for (const bx of bands) {
      ctx.beginPath();
      ctx.ellipse(bx * len, 0, len * 0.055, hgt * 0.95, 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.mark === 'spots' || species.mark === 'dots') {
    ctx.fillStyle = species.fin;
    ctx.globalAlpha = 0.6;
    for (let i = 0; i < 16; i++) {
      const px = -len * 0.42 + ((i * 37) % 83) / 83 * len * 0.84;
      const py = -hgt * 0.55 + ((i * 53) % 71) / 71 * hgt * 1.05;
      ctx.beginPath();
      ctx.arc(px, py, 2.4 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.mark === 'scales') {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.6;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        ctx.beginPath();
        ctx.arc(-len * 0.36 + col * len * 0.12 + (row % 2) * 7, -hgt * 0.42 + row * hgt * 0.28, len * 0.062, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (species.mark === 'patches' || species.mark === 'moss') {
    ctx.fillStyle = species.mark === 'moss' ? '#6b8f5a' : species.fin;
    ctx.globalAlpha = 0.65;
    const blobs = [[-0.3, -0.3, 0.16], [-0.05, 0.25, 0.13], [0.18, -0.35, 0.11], [0.34, 0.2, 0.09]];
    for (const [bx, by, br] of blobs) {
      ctx.beginPath();
      ctx.ellipse(bx * len, by * hgt, br * len, br * hgt * 1.3, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.mark === 'stripe' || species.mark === 'sweep') {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = hgt * 0.16;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.moveTo(-len * 0.46, hgt * 0.1);
    ctx.quadraticCurveTo(0, -hgt * 0.34, len * 0.44, -hgt * 0.05);
    ctx.stroke();
  } else if (species.mark === 'glowdots' || species.mark === 'glowheart') {
    const pulse = 0.65 + Math.sin(time * 3.4) * 0.35;
    ctx.fillStyle = species.mark === 'glowheart' ? '#ffe066' : '#a7f3ea';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 14 * pulse;
    if (species.mark === 'glowheart') {
      ctx.beginPath();
      ctx.arc(len * 0.14, 0, hgt * 0.3 * pulse + 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(-len * 0.4 + i * len * 0.13, Math.sin(i * 1.7) * hgt * 0.3, 3.2 * pulse + 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

// Draw one fish centred at (x, y), facing dir (1 right, -1 left), len px long.
export function drawFish(ctx, species, x, y, len, dir, time, opts = {}) {
  const hgt = len * (species.shape === 'flat' ? 0.4 : species.shape === 'eel' ? 0.2 : species.shape === 'ray' ? 0.34 : species.shape === 'long' ? 0.29 : 0.35);
  const wag = Math.sin(time * (opts.thrash ? 14 : 5.2) + (opts.phase ?? 0));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate((opts.tilt ?? 0) + wag * 0.03);
  if (opts.glow) { ctx.shadowColor = species.body; ctx.shadowBlur = 26; }
  tailAndFins(ctx, species, len, hgt, wag);
  bodyPath(ctx, species.shape, len, hgt);
  const grad = ctx.createLinearGradient(0, -hgt, 0, hgt);
  grad.addColorStop(0, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  markings(ctx, species, len, hgt, time);
  // Gill curve and eye: the two lines that make it a face.
  ctx.strokeStyle = 'rgba(20,30,40,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(len * 0.24, 0, hgt * 0.52, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#12202e';
  ctx.beginPath();
  ctx.arc(len * 0.34, -hgt * 0.18, Math.max(2.4, len * 0.035), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(len * 0.35, -hgt * 0.22, Math.max(1, len * 0.013), 0, Math.PI * 2);
  ctx.fill();
  // Mouth, open when it is fighting the hook.
  ctx.strokeStyle = 'rgba(20,30,40,0.55)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (opts.thrash) ctx.arc(len * 0.47, hgt * 0.08, hgt * 0.16, 0, Math.PI * 2);
  else { ctx.moveTo(len * 0.4, hgt * 0.14); ctx.quadraticCurveTo(len * 0.48, hgt * 0.2, len * 0.5, hgt * 0.05); }
  ctx.stroke();
  ctx.restore();
}

export function fishLengthPx(species, weightKg) {
  const base = species.shape === 'eel' ? 120 : species.shape === 'ray' ? 150 : 92;
  return Math.round(base * Math.cbrt(weightKg + 0.25) + 34);
}

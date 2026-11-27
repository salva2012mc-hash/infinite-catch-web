/**
 * Tailored procedural Canvas 2D artwork for the 46 Volcanic Underworld species (IDs 115..160).
 * Each species is rendered once onto an offscreen 320x180 transparent canvas and cached.
 */

function drawFlameAura(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  innerColor = 'rgba(254, 240, 138, 0.5)',
  outerColor = 'rgba(234, 88, 12, 0)'
) {
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.55, 'rgba(249, 115, 22, 0.22)');
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawEmberDots(
  ctx: CanvasRenderingContext2D,
  points: Array<[number, number, number]>,
  color = '#fde047'
) {
  ctx.save();
  ctx.fillStyle = color;
  for (const [x, y, r] of points) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawGlowingEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r = 4.5,
  iris = '#fef08a',
  pupil = '#0f172a'
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = iris;
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + r * 0.18, y, r * 0.5, 0, Math.PI * 2);
  ctx.fillStyle = pupil;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + r * 0.35, y - r * 0.25, Math.max(1, r * 0.22), 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}

function drawFlameTuft(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  outer = '#ea580c',
  inner = '#fef08a'
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - w * 0.5, y);
  ctx.quadraticCurveTo(x - w * 0.45, y - h * 0.65, x, y - h);
  ctx.quadraticCurveTo(x + w * 0.45, y - h * 0.65, x + w * 0.5, y);
  ctx.closePath();
  ctx.fillStyle = outer;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x - w * 0.24, y);
  ctx.quadraticCurveTo(x - w * 0.2, y - h * 0.42, x, y - h * 0.66);
  ctx.quadraticCurveTo(x + w * 0.2, y - h * 0.42, x + w * 0.24, y);
  ctx.closePath();
  ctx.fillStyle = inner;
  ctx.fill();
  ctx.restore();
}

function drawMagmaCracks(
  ctx: CanvasRenderingContext2D,
  segments: Array<[number, number, number, number]>,
  color = '#fde047',
  width = 2.2
) {
  ctx.save();
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = width + 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const [x1, y1, x2, y2] of segments) {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

export function drawUnderworldCreature(
  ctx: CanvasRenderingContext2D,
  fishId: number,
  primary: string,
  accent: string
): boolean {
  if (fishId < 115 || fishId > 160) return false;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const darkOutline = '#18181b';

  switch (fishId) {
    // 115: Tilapia de magma/fuego
    case 115: {
      drawFlameAura(ctx, 165, 92, 74);
      // Tail & dorsal flames
      ctx.beginPath();
      ctx.moveTo(92, 82);
      ctx.quadraticCurveTo(56, 52, 42, 62);
      ctx.quadraticCurveTo(64, 92, 42, 122);
      ctx.quadraticCurveTo(58, 130, 92, 102);
      ctx.closePath();
      ctx.fillStyle = '#f97316';
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Spiny blazing dorsal fin
      ctx.beginPath();
      ctx.moveTo(106, 56);
      for (let i = 0; i < 6; i++) {
        ctx.lineTo(116 + i * 16, 36 + (i % 2) * 5);
        ctx.lineTo(124 + i * 16, 54);
      }
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.stroke();

      // Plump tilapia body
      const g = ctx.createLinearGradient(165, 48, 165, 138);
      g.addColorStop(0, '#9a3412');
      g.addColorStop(0.45, primary);
      g.addColorStop(0.85, '#f59e0b');
      g.addColorStop(1, accent);
      ctx.beginPath();
      ctx.ellipse(168, 92, 82, 44, 0, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Vertical volcanic stripes
      ctx.fillStyle = 'rgba(69, 10, 10, 0.35)';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(118 + i * 24, 54, 10, 68);
      }
      drawMagmaCracks(ctx, [
        [135, 76, 152, 92],
        [152, 92, 174, 84],
        [168, 104, 190, 98],
      ]);
      drawGlowingEye(ctx, 224, 82, 6.5, '#fef08a', '#7f1d1d');
      drawEmberDots(ctx, [
        [62, 50, 3],
        [244, 62, 2.5],
        [202, 40, 2.5],
      ]);
      break;
    }

    // 116: Murciélago
    case 116: {
      drawFlameAura(ctx, 160, 92, 66, 'rgba(251, 146, 60, 0.32)');
      // Spread bat wings
      ctx.beginPath();
      ctx.moveTo(160, 88);
      ctx.quadraticCurveTo(108, 30, 44, 58);
      ctx.quadraticCurveTo(68, 86, 62, 112);
      ctx.quadraticCurveTo(92, 98, 106, 118);
      ctx.quadraticCurveTo(132, 102, 146, 114);
      ctx.lineTo(174, 114);
      ctx.quadraticCurveTo(188, 102, 214, 118);
      ctx.quadraticCurveTo(228, 98, 258, 112);
      ctx.quadraticCurveTo(252, 86, 276, 58);
      ctx.quadraticCurveTo(212, 30, 160, 88);
      ctx.closePath();
      const wg = ctx.createLinearGradient(160, 40, 160, 120);
      wg.addColorStop(0, '#27272a');
      wg.addColorStop(0.65, primary);
      wg.addColorStop(1, '#c2410c');
      ctx.fillStyle = wg;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Wing ribs
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(134, 80);
      ctx.lineTo(66, 106);
      ctx.moveTo(136, 86);
      ctx.lineTo(106, 114);
      ctx.moveTo(186, 80);
      ctx.lineTo(254, 106);
      ctx.moveTo(184, 86);
      ctx.lineTo(214, 114);
      ctx.stroke();

      // Fuzzy body & ears
      ctx.fillStyle = '#27272a';
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(160, 96, 20, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(146, 74);
      ctx.lineTo(140, 48);
      ctx.lineTo(156, 66);
      ctx.lineTo(164, 66);
      ctx.lineTo(180, 48);
      ctx.lineTo(174, 74);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawGlowingEye(ctx, 152, 84, 4.2, '#fde047', '#dc2626');
      drawGlowingEye(ctx, 168, 84, 4.2, '#fde047', '#dc2626');
      // Little white fangs
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(154, 96);
      ctx.lineTo(156, 103);
      ctx.lineTo(158, 96);
      ctx.moveTo(162, 96);
      ctx.lineTo(164, 103);
      ctx.lineTo(166, 96);
      ctx.fill();
      break;
    }

    // 117: Piedra pómez ardiente
    case 117: {
      drawFlameAura(ctx, 160, 96, 76);
      drawFlameTuft(ctx, 134, 54, 24, 34);
      drawFlameTuft(ctx, 168, 48, 30, 42);
      drawFlameTuft(ctx, 198, 60, 22, 30);

      // Irregular porous pumice boulder
      ctx.beginPath();
      ctx.moveTo(86, 102);
      ctx.quadraticCurveTo(90, 56, 140, 50);
      ctx.quadraticCurveTo(196, 44, 228, 74);
      ctx.quadraticCurveTo(246, 108, 214, 134);
      ctx.quadraticCurveTo(156, 150, 102, 132);
      ctx.closePath();
      const rg = ctx.createRadialGradient(148, 82, 12, 160, 96, 86);
      rg.addColorStop(0, '#78716c');
      rg.addColorStop(0.65, primary);
      rg.addColorStop(1, '#292524');
      ctx.fillStyle = rg;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Porous pumice craters glowing inside
      const pores: Array<[number, number, number]> = [
        [122, 82, 8],
        [152, 72, 6],
        [184, 80, 9],
        [136, 112, 7],
        [176, 114, 8],
        [206, 102, 5.5],
        [108, 104, 5],
      ];
      for (const [px, py, pr] of pores) {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fillStyle = '#431407';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px, py, pr * 0.55, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
      }
      drawMagmaCracks(ctx, [
        [122, 82, 152, 96],
        [152, 96, 184, 80],
        [152, 96, 176, 114],
      ]);
      break;
    }

    // 118: Grillo de ceniza
    case 118: {
      drawFlameAura(ctx, 160, 98, 62, 'rgba(251, 146, 60, 0.28)');
      // Long back jumping leg
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(148, 100);
      ctx.lineTo(116, 56);
      ctx.lineTo(84, 126);
      ctx.lineTo(70, 126);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Front & mid legs
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(176, 104);
      ctx.lineTo(172, 134);
      ctx.moveTo(202, 102);
      ctx.lineTo(220, 132);
      ctx.stroke();

      // Abdomen + glowing ash wing case
      ctx.beginPath();
      ctx.ellipse(144, 96, 54, 22, -0.14, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Glowing ember abdomen stripes
      ctx.fillStyle = accent;
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(108 + i * 16, 86, 6, 20);
      }

      // Thorax & head
      ctx.beginPath();
      ctx.ellipse(208, 86, 24, 18, 0.12, 0, Math.PI * 2);
      ctx.fillStyle = '#475569';
      ctx.fill();
      ctx.stroke();

      // Long whip antennae
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(228, 78);
      ctx.quadraticCurveTo(258, 42, 286, 56);
      ctx.moveTo(226, 82);
      ctx.quadraticCurveTo(264, 62, 288, 78);
      ctx.stroke();

      drawGlowingEye(ctx, 218, 82, 4.8, '#fde047', '#0f172a');
      drawEmberDots(ctx, [
        [94, 72, 2.5],
        [136, 62, 2],
        [244, 52, 2.5],
      ]);
      break;
    }

    // 119: Sanguijuela de fuego
    case 119: {
      drawFlameAura(ctx, 160, 94, 68);
      ctx.beginPath();
      ctx.moveTo(64, 108);
      ctx.bezierCurveTo(106, 48, 166, 134, 218, 72);
      ctx.quadraticCurveTo(246, 56, 258, 76);
      ctx.quadraticCurveTo(250, 96, 226, 100);
      ctx.bezierCurveTo(170, 152, 114, 82, 76, 122);
      ctx.closePath();
      const lg = ctx.createLinearGradient(64, 60, 258, 124);
      lg.addColorStop(0, '#7f1d1d');
      lg.addColorStop(0.5, primary);
      lg.addColorStop(1, '#f97316');
      ctx.fillStyle = lg;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Segmented glowing bands
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      const segs: Array<[number, number, number, number]> = [
        [98, 86, 108, 104],
        [124, 80, 132, 102],
        [152, 92, 156, 114],
        [178, 96, 186, 114],
        [204, 82, 216, 98],
        [228, 68, 240, 86],
      ];
      for (const [x1, y1, x2, y2] of segs) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      // Sucker mouth with tiny fangs
      ctx.beginPath();
      ctx.ellipse(254, 78, 8, 11, 0.25, 0, Math.PI * 2);
      ctx.fillStyle = '#450a0a';
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      drawEmberDots(ctx, [
        [118, 62, 3],
        [192, 128, 2.5],
        [258, 56, 2.5],
      ]);
      break;
    }

    // 120: Cangrejo de escoria (aspecto de magma)
    case 120: {
      drawFlameAura(ctx, 160, 96, 76);
      // 6 Volcanic legs
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 6;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(160 + side * 38, 102 + i * 8);
          ctx.lineTo(160 + side * (72 + i * 6), 94 + i * 16);
          ctx.lineTo(160 + side * (86 + i * 5), 118 + i * 12);
          ctx.stroke();
        }
      }
      // Big glowing magma claws
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(160 + side * 66, 62, 22, 0.3, Math.PI * 1.85);
        ctx.lineTo(160 + side * 66, 62);
        ctx.closePath();
        ctx.fillStyle = '#ea580c';
        ctx.fill();
        ctx.strokeStyle = darkOutline;
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }
      // Cracked volcanic carapace
      ctx.beginPath();
      ctx.ellipse(160, 100, 52, 34, 0, 0, Math.PI * 2);
      const cg = ctx.createRadialGradient(156, 92, 8, 160, 100, 54);
      cg.addColorStop(0, '#ea580c');
      cg.addColorStop(0.65, primary);
      cg.addColorStop(1, '#292524');
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.stroke();
      drawMagmaCracks(ctx, [
        [136, 92, 160, 100],
        [160, 100, 186, 90],
        [160, 100, 160, 122],
      ]);
      // Eye stalks
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(142, 72);
      ctx.lineTo(138, 56);
      ctx.moveTo(178, 72);
      ctx.lineTo(182, 56);
      ctx.stroke();
      drawGlowingEye(ctx, 138, 54, 5.5, '#fef08a', '#7f1d1d');
      drawGlowingEye(ctx, 182, 54, 5.5, '#fef08a', '#7f1d1d');
      break;
    }

    // 121: Rata cloacuda ígnea
    case 121: {
      drawFlameAura(ctx, 165, 98, 68);
      // Long fiery tail
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(108, 108);
      ctx.bezierCurveTo(64, 128, 48, 72, 72, 54);
      ctx.stroke();
      drawFlameTuft(ctx, 72, 56, 18, 26);

      // Rounded scruffy body
      ctx.beginPath();
      ctx.ellipse(158, 102, 52, 32, -0.06, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Snout & head
      ctx.beginPath();
      ctx.moveTo(192, 80);
      ctx.quadraticCurveTo(234, 82, 256, 102);
      ctx.quadraticCurveTo(226, 118, 192, 116);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Big round ember-rimmed ears
      ctx.beginPath();
      ctx.arc(194, 70, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#451a03';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(194, 70, 8, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();

      // Feet & whiskers
      ctx.fillStyle = '#f97316';
      ctx.fillRect(130, 128, 16, 8);
      ctx.fillRect(184, 126, 16, 8);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(246, 100);
      ctx.lineTo(272, 92);
      ctx.moveTo(246, 104);
      ctx.lineTo(274, 108);
      ctx.stroke();

      // Glowing red nose & eye
      ctx.beginPath();
      ctx.arc(256, 101, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      drawGlowingEye(ctx, 218, 92, 5, '#fef08a', '#dc2626');
      break;
    }

    // 122: Rana de magma
    case 122: {
      drawFlameAura(ctx, 160, 98, 72);
      // Folded hind legs
      ctx.fillStyle = '#9a3412';
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(116, 116, 30, 20, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Plump frog body
      const fg = ctx.createRadialGradient(162, 82, 10, 162, 100, 62);
      fg.addColorStop(0, '#f97316');
      fg.addColorStop(0.6, primary);
      fg.addColorStop(1, '#7c2d12');
      ctx.beginPath();
      ctx.ellipse(164, 100, 56, 38, -0.1, 0, Math.PI * 2);
      ctx.fillStyle = fg;
      ctx.fill();
      ctx.stroke();

      // Glowing lava belly + spots
      ctx.beginPath();
      ctx.ellipse(178, 114, 34, 16, -0.05, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      drawEmberDots(
        ctx,
        [
          [138, 88, 6],
          [158, 80, 5],
          [146, 104, 4.5],
          [176, 90, 5],
        ],
        '#fef08a'
      );

      // Front leg & webbed toes
      ctx.beginPath();
      ctx.moveTo(196, 112);
      ctx.lineTo(212, 136);
      ctx.lineTo(232, 136);
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 8;
      ctx.stroke();

      // Big bulging volcanic eyes
      ctx.beginPath();
      ctx.arc(194, 66, 14, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      drawGlowingEye(ctx, 196, 65, 8, '#fef08a', '#7f1d1d');
      // Wide grin
      ctx.beginPath();
      ctx.moveTo(190, 96);
      ctx.quadraticCurveTo(212, 104, 224, 92);
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      break;
    }

    // 123: Geco de roca caliente
    case 123: {
      drawFlameAura(ctx, 162, 96, 68);
      // Curled glowing tail
      ctx.strokeStyle = primary;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(122, 102);
      ctx.bezierCurveTo(72, 116, 48, 72, 82, 58);
      ctx.quadraticCurveTo(100, 54, 96, 72);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Splayed gecko legs
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(142, 104);
      ctx.lineTo(128, 134);
      ctx.moveTo(198, 100);
      ctx.lineTo(214, 132);
      ctx.moveTo(148, 86);
      ctx.lineTo(136, 62);
      ctx.moveTo(194, 82);
      ctx.lineTo(206, 60);
      ctx.stroke();

      // Slender gecko torso + rocky scales
      ctx.beginPath();
      ctx.ellipse(172, 94, 54, 19, -0.06, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Triangular head
      ctx.beginPath();
      ctx.ellipse(234, 88, 22, 15, 0.05, 0, Math.PI * 2);
      ctx.fillStyle = '#92400e';
      ctx.fill();
      ctx.stroke();

      drawMagmaCracks(ctx, [
        [142, 94, 166, 90],
        [166, 90, 196, 96],
      ]);
      drawGlowingEye(ctx, 240, 84, 5.5, '#fef08a', '#0f172a');
      break;
    }

    // 124: Escarabajo de carbón
    case 124: {
      drawFlameAura(ctx, 164, 96, 68);
      // 6 chitin legs
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4.5;
      for (const lx of [122, 156, 190]) {
        ctx.beginPath();
        ctx.moveTo(lx, 112);
        ctx.lineTo(lx - 14, 138);
        ctx.moveTo(lx + 10, 112);
        ctx.lineTo(lx + 24, 138);
        ctx.stroke();
      }
      // Charcoal domed shell
      const bg = ctx.createRadialGradient(148, 76, 8, 156, 94, 62);
      bg.addColorStop(0, '#475569');
      bg.addColorStop(0.55, primary);
      bg.addColorStop(1, '#09090b');
      ctx.beginPath();
      ctx.ellipse(152, 96, 56, 36, 0, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Head & rhinoceros horn
      ctx.beginPath();
      ctx.ellipse(214, 98, 22, 20, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(226, 92);
      ctx.quadraticCurveTo(256, 84, 266, 54);
      ctx.quadraticCurveTo(252, 72, 232, 78);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.stroke();

      // Glowing magma seam along carapace
      drawMagmaCracks(ctx, [
        [106, 96, 152, 92],
        [152, 92, 198, 96],
        [146, 68, 160, 118],
      ]);
      drawGlowingEye(ctx, 218, 94, 4.5, '#fde047', '#dc2626');
      break;
    }

    // 125: Caracol de obsidiana
    case 125: {
      drawFlameAura(ctx, 160, 96, 70, 'rgba(192, 132, 252, 0.35)', 'rgba(126, 34, 206, 0)');
      // Glowing lava-orange snail foot
      ctx.beginPath();
      ctx.moveTo(78, 128);
      ctx.quadraticCurveTo(160, 112, 244, 112);
      ctx.quadraticCurveTo(256, 128, 234, 136);
      ctx.quadraticCurveTo(156, 144, 78, 128);
      ctx.closePath();
      ctx.fillStyle = '#f97316';
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Eye stalks
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(234, 112);
      ctx.lineTo(246, 86);
      ctx.moveTo(226, 114);
      ctx.lineTo(234, 92);
      ctx.stroke();
      drawGlowingEye(ctx, 246, 84, 4.5, '#fef08a', '#0f172a');
      drawGlowingEye(ctx, 234, 90, 4, '#fef08a', '#0f172a');

      // Glossy spiral obsidian shell
      const sg = ctx.createRadialGradient(140, 74, 6, 150, 88, 52);
      sg.addColorStop(0, '#6d28d9');
      sg.addColorStop(0.55, primary);
      sg.addColorStop(1, '#09090b');
      ctx.beginPath();
      ctx.arc(150, 88, 46, 0, Math.PI * 2);
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Purple-crystal spiral highlight
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 4.2; a += 0.22) {
        const rr = 4 + a * 2.6;
        const px = 150 + Math.cos(a) * rr;
        const py = 88 + Math.sin(a) * rr;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      break;
    }

    // 126: Sardina de chispa
    case 126: {
      drawFlameAura(ctx, 165, 92, 64);
      // Forked spark tail
      ctx.beginPath();
      ctx.moveTo(86, 86);
      ctx.lineTo(44, 62);
      ctx.lineTo(64, 92);
      ctx.lineTo(44, 122);
      ctx.lineTo(86, 98);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Sleek silvery-gold sardine body
      const sg = ctx.createLinearGradient(165, 68, 165, 118);
      sg.addColorStop(0, '#ea580c');
      sg.addColorStop(0.4, primary);
      sg.addColorStop(0.75, '#e2e8f0');
      sg.addColorStop(1, accent);
      ctx.beginPath();
      ctx.ellipse(172, 92, 92, 23, 0, 0, Math.PI * 2);
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.stroke();

      // Sparkle streak along side
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(96, 90);
      ctx.lineTo(132, 84);
      ctx.lineTo(148, 96);
      ctx.lineTo(192, 86);
      ctx.lineTo(222, 92);
      ctx.stroke();
      drawGlowingEye(ctx, 240, 88, 5, '#fef9c3', '#0f172a');
      drawEmberDots(ctx, [
        [44, 48, 3],
        [68, 130, 2.5],
        [118, 56, 2.5],
        [210, 56, 2],
      ]);
      break;
    }

    // 127: Pez borrón de fuego
    case 127: {
      drawFlameAura(ctx, 160, 96, 78);
      drawFlameTuft(ctx, 134, 48, 22, 30);
      drawFlameTuft(ctx, 166, 44, 28, 36);
      drawFlameTuft(ctx, 198, 52, 20, 26);

      // Droopy molten blobfish silhouette
      ctx.beginPath();
      ctx.moveTo(76, 116);
      ctx.quadraticCurveTo(84, 52, 164, 48);
      ctx.quadraticCurveTo(238, 50, 244, 108);
      ctx.quadraticCurveTo(246, 144, 186, 144);
      ctx.quadraticCurveTo(114, 146, 76, 116);
      ctx.closePath();
      const bg = ctx.createRadialGradient(156, 82, 14, 160, 98, 86);
      bg.addColorStop(0, '#fde047');
      bg.addColorStop(0.45, primary);
      bg.addColorStop(1, '#9a3412');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Big bulbous droopy blobfish nose
      ctx.beginPath();
      ctx.ellipse(174, 100, 22, 18, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fb923c';
      ctx.fill();
      ctx.stroke();

      // Sad frown + grumpy glowing eyes
      ctx.beginPath();
      ctx.moveTo(132, 126);
      ctx.quadraticCurveTo(174, 112, 212, 128);
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 4;
      ctx.stroke();

      drawGlowingEye(ctx, 142, 86, 6.5, '#fef9c3', '#0f172a');
      drawGlowingEye(ctx, 204, 86, 6.5, '#fef9c3', '#0f172a');
      break;
    }

    // 128: Esponja de Bob22 de magma (parodia volcánica/ardiente)
    case 128: {
      drawFlameAura(ctx, 160, 92, 82);
      drawFlameTuft(ctx, 128, 36, 20, 26);
      drawFlameTuft(ctx, 160, 32, 26, 32);
      drawFlameTuft(ctx, 192, 36, 20, 26);

      // Fiery stick arms & legs
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(106, 92);
      ctx.lineTo(74, 78);
      ctx.moveTo(214, 92);
      ctx.lineTo(246, 76);
      ctx.moveTo(140, 140);
      ctx.lineTo(136, 162);
      ctx.moveTo(180, 140);
      ctx.lineTo(184, 162);
      ctx.stroke();

      // Wavy-edged rectangular magma sponge torso
      ctx.beginPath();
      ctx.roundRect(104, 34, 112, 92, 14);
      const sg = ctx.createLinearGradient(104, 34, 216, 126);
      sg.addColorStop(0, '#fde047');
      sg.addColorStop(0.55, primary);
      sg.addColorStop(1, '#ea580c');
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Charred obsidian pants + volcanic red tie
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.roundRect(104, 116, 112, 26, [0, 0, 8, 8]);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(154, 116);
      ctx.lineTo(166, 116);
      ctx.lineTo(170, 134);
      ctx.lineTo(160, 142);
      ctx.lineTo(150, 134);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing magma sponge pores
      drawEmberDots(
        ctx,
        [
          [118, 48, 6],
          [202, 50, 5.5],
          [116, 102, 5],
          [202, 98, 6],
          [160, 44, 4.5],
        ],
        '#9a3412'
      );

      // Goofy oversized glowing eyes + big buck-tooth smile
      drawGlowingEye(ctx, 142, 72, 13, '#ffffff', '#ea580c');
      drawGlowingEye(ctx, 178, 72, 13, '#ffffff', '#ea580c');
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(132, 94);
      ctx.quadraticCurveTo(160, 112, 188, 94);
      ctx.stroke();
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(150, 100, 8, 9);
      ctx.fillRect(162, 100, 8, 9);
      ctx.strokeRect(150, 100, 8, 9);
      ctx.strokeRect(162, 100, 8, 9);
      break;
    }

    // 129: Salamandra de acero
    case 129: {
      drawFlameAura(ctx, 162, 96, 70);
      // Steel plated sinuous tail & torso
      ctx.beginPath();
      ctx.moveTo(50, 106);
      ctx.quadraticCurveTo(96, 74, 152, 82);
      ctx.quadraticCurveTo(208, 74, 246, 86);
      ctx.quadraticCurveTo(260, 96, 244, 108);
      ctx.quadraticCurveTo(196, 114, 148, 108);
      ctx.quadraticCurveTo(98, 102, 50, 106);
      ctx.closePath();
      const mg = ctx.createLinearGradient(160, 68, 160, 116);
      mg.addColorStop(0, '#e2e8f0');
      mg.addColorStop(0.5, primary);
      mg.addColorStop(1, '#475569');
      ctx.fillStyle = mg;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Blazing steel ridge spikes
      ctx.fillStyle = accent;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(116 + i * 18, 80);
        ctx.lineTo(124 + i * 18, 62);
        ctx.lineTo(132 + i * 18, 80);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Armored legs
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(136, 104);
      ctx.lineTo(124, 134);
      ctx.moveTo(204, 104);
      ctx.lineTo(216, 134);
      ctx.stroke();
      drawGlowingEye(ctx, 236, 90, 5.2, '#fb923c', '#0f172a');
      break;
    }

    // 130: Hormiga de cueva ardiente
    case 130: {
      drawFlameAura(ctx, 160, 96, 70);
      // 6 insect legs
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 4;
      for (const lx of [146, 166, 188]) {
        ctx.beginPath();
        ctx.moveTo(lx, 106);
        ctx.lineTo(lx - 18, 138);
        ctx.moveTo(lx, 106);
        ctx.lineTo(lx + 18, 138);
        ctx.stroke();
      }
      // Glowing ember abdomen (gaster)
      const ag = ctx.createRadialGradient(104, 88, 6, 108, 96, 36);
      ag.addColorStop(0, '#fef08a');
      ag.addColorStop(0.55, accent);
      ag.addColorStop(1, primary);
      ctx.beginPath();
      ctx.ellipse(106, 96, 36, 26, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = ag;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Thorax
      ctx.beginPath();
      ctx.ellipse(166, 96, 26, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.stroke();

      // Head + fiery mandibles + antennae
      ctx.beginPath();
      ctx.ellipse(216, 90, 22, 18, 0.15, 0, Math.PI * 2);
      ctx.fillStyle = '#7f1d1d';
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(234, 96);
      ctx.quadraticCurveTo(256, 96, 252, 82);
      ctx.moveTo(232, 102);
      ctx.quadraticCurveTo(254, 110, 250, 96);
      ctx.stroke();

      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(222, 74);
      ctx.lineTo(240, 50);
      ctx.lineTo(260, 56);
      ctx.stroke();
      drawGlowingEye(ctx, 222, 86, 5, '#fef08a', '#0f172a');
      break;
    }

    // 131: Anguila de chispa roja
    case 131: {
      drawFlameAura(ctx, 160, 94, 72);
      ctx.beginPath();
      ctx.moveTo(268, 90);
      ctx.bezierCurveTo(212, 50, 146, 136, 72, 90);
      ctx.quadraticCurveTo(44, 78, 34, 94);
      ctx.quadraticCurveTo(54, 114, 84, 108);
      ctx.bezierCurveTo(154, 148, 212, 72, 268, 102);
      ctx.closePath();
      const eg = ctx.createLinearGradient(34, 64, 268, 128);
      eg.addColorStop(0, '#7f1d1d');
      eg.addColorStop(0.5, primary);
      eg.addColorStop(1, '#f97316');
      ctx.fillStyle = eg;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Electric-red/gold spark bolts
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(96, 74);
      ctx.lineTo(114, 58);
      ctx.lineTo(126, 72);
      ctx.lineTo(146, 56);
      ctx.moveTo(164, 126);
      ctx.lineTo(184, 142);
      ctx.lineTo(196, 124);
      ctx.lineTo(218, 134);
      ctx.stroke();
      drawGlowingEye(ctx, 254, 92, 4.8, '#fef08a', '#0f172a');
      break;
    }

    // 132: Serpiente en llamas
    case 132: {
      drawFlameAura(ctx, 162, 92, 78);
      drawFlameTuft(ctx, 110, 62, 24, 34);
      drawFlameTuft(ctx, 164, 54, 28, 38);
      drawFlameTuft(ctx, 216, 48, 24, 32);

      // Coiled serpent S-body
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.moveTo(64, 126);
      ctx.bezierCurveTo(94, 62, 148, 142, 186, 86);
      ctx.quadraticCurveTo(212, 54, 244, 68);
      ctx.stroke();

      ctx.strokeStyle = primary;
      ctx.lineWidth = 18;
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.setLineDash([10, 10]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Viper head + forked tongue
      ctx.beginPath();
      ctx.ellipse(248, 68, 20, 14, 0.15, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(268, 72);
      ctx.lineTo(286, 74);
      ctx.lineTo(294, 68);
      ctx.moveTo(286, 74);
      ctx.lineTo(294, 82);
      ctx.stroke();
      drawGlowingEye(ctx, 252, 64, 4.8, '#fef08a', '#7f1d1d');
      break;
    }

    // 133: Tiburón carbonizado pequeño (fuego/carbón)
    case 133: {
      drawFlameAura(ctx, 164, 94, 74);
      // Shark tail & dorsal fin
      ctx.beginPath();
      ctx.moveTo(88, 92);
      ctx.lineTo(44, 54);
      ctx.lineTo(66, 94);
      ctx.lineTo(52, 128);
      ctx.lineTo(88, 104);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Iconic dorsal fin
      ctx.beginPath();
      ctx.moveTo(148, 68);
      ctx.quadraticCurveTo(154, 30, 176, 36);
      ctx.quadraticCurveTo(176, 56, 186, 68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Charred torpedo body
      ctx.beginPath();
      ctx.moveTo(82, 96);
      ctx.quadraticCurveTo(154, 52, 266, 94);
      ctx.quadraticCurveTo(222, 124, 152, 118);
      ctx.quadraticCurveTo(106, 114, 82, 96);
      ctx.closePath();
      const sg = ctx.createLinearGradient(160, 56, 160, 124);
      sg.addColorStop(0, '#18181b');
      sg.addColorStop(0.55, primary);
      sg.addColorStop(1, '#52525b');
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.stroke();

      // Pectoral fin
      ctx.beginPath();
      ctx.moveTo(182, 108);
      ctx.lineTo(156, 140);
      ctx.lineTo(198, 116);
      ctx.closePath();
      ctx.fillStyle = '#18181b';
      ctx.fill();
      ctx.stroke();

      // Glowing magma gills + charred cracks + sharp teeth
      drawMagmaCracks(ctx, [
        [204, 88, 200, 102],
        [212, 88, 208, 102],
        [220, 88, 216, 102],
        [124, 88, 158, 94],
        [158, 94, 172, 78],
      ]);
      ctx.fillStyle = '#fef9c3';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(232 + i * 7, 104);
        ctx.lineTo(235 + i * 7, 112);
        ctx.lineTo(238 + i * 7, 104);
        ctx.fill();
      }
      drawGlowingEye(ctx, 240, 86, 5, '#fb923c', '#0f172a');
      break;
    }

    // 134: Ciempiés de magma
    case 134: {
      drawFlameAura(ctx, 160, 96, 72);
      const count = 8;
      for (let i = 0; i < count; i++) {
        const x = 66 + i * 25;
        const y = 96 + Math.sin(i * 0.9) * 14;
        // Glowing legs
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y + 10);
        ctx.lineTo(x - 6, y + 30);
        ctx.moveTo(x + 4, y + 10);
        ctx.lineTo(x + 12, y + 30);
        ctx.stroke();
        // Armored segment
        ctx.beginPath();
        ctx.ellipse(x, y, 16, 13, 0, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? primary : '#7f1d1d';
        ctx.fill();
        ctx.strokeStyle = darkOutline;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y - 3, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
      }
      // Pincers + eyes on head
      const hx = 66 + (count - 1) * 25;
      const hy = 96 + Math.sin((count - 1) * 0.9) * 14;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(hx + 14, hy - 4);
      ctx.lineTo(hx + 34, hy - 14);
      ctx.moveTo(hx + 14, hy + 4);
      ctx.lineTo(hx + 34, hy + 14);
      ctx.stroke();
      drawGlowingEye(ctx, hx + 6, hy - 4, 4.2, '#fef08a', '#0f172a');
      break;
    }

    // 135: Búho de ceniza
    case 135: {
      drawFlameAura(ctx, 160, 90, 74);
      // Outstretched ash wings
      ctx.beginPath();
      ctx.moveTo(130, 82);
      ctx.quadraticCurveTo(72, 46, 48, 86);
      ctx.quadraticCurveTo(72, 118, 128, 112);
      ctx.closePath();
      ctx.fillStyle = '#475569';
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(190, 82);
      ctx.quadraticCurveTo(248, 46, 272, 86);
      ctx.quadraticCurveTo(248, 118, 192, 112);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Round owl body + ear tufts
      ctx.beginPath();
      ctx.ellipse(160, 96, 36, 44, 0, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(132, 60);
      ctx.lineTo(124, 36);
      ctx.lineTo(148, 54);
      ctx.moveTo(188, 60);
      ctx.lineTo(196, 36);
      ctx.lineTo(172, 54);
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.stroke();

      // Ember chest feathers + beak + glowing eyes
      drawEmberDots(
        ctx,
        [
          [148, 108, 3.5],
          [160, 116, 3.5],
          [172, 108, 3.5],
          [160, 100, 3.5],
        ],
        accent
      );
      drawGlowingEye(ctx, 146, 76, 9, '#fde047', '#0f172a');
      drawGlowingEye(ctx, 174, 76, 9, '#fde047', '#0f172a');
      ctx.beginPath();
      ctx.moveTo(155, 84);
      ctx.lineTo(165, 84);
      ctx.lineTo(160, 96);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.stroke();
      break;
    }

    // 136: Tortuga de roca ígnea
    case 136: {
      drawFlameAura(ctx, 160, 96, 76);
      // Sturdy rock legs & head
      ctx.fillStyle = '#78716c';
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(102, 112, 24, 28, 8);
      ctx.roundRect(184, 112, 24, 28, 8);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(238, 102, 24, 16, -0.1, 0, Math.PI * 2);
      ctx.fillStyle = '#57534e';
      ctx.fill();
      ctx.stroke();

      // Domed igneous shell
      ctx.beginPath();
      ctx.arc(158, 112, 62, Math.PI, 0);
      ctx.closePath();
      const tg = ctx.createRadialGradient(154, 74, 10, 158, 106, 66);
      tg.addColorStop(0, '#78716c');
      tg.addColorStop(0.65, primary);
      tg.addColorStop(1, '#1c1917');
      ctx.fillStyle = tg;
      ctx.fill();
      ctx.stroke();

      // Glowing lava hexagonal fissure grid on shell
      drawMagmaCracks(ctx, [
        [116, 92, 144, 76],
        [144, 76, 176, 76],
        [176, 76, 200, 94],
        [144, 76, 134, 110],
        [176, 76, 184, 110],
        [158, 52, 158, 76],
      ]);
      drawGlowingEye(ctx, 246, 96, 5, '#fde047', '#7f1d1d');
      break;
    }

    // 137: Pez linterna de magma
    case 137: {
      drawFlameAura(ctx, 244, 54, 34, 'rgba(254, 240, 138, 0.75)');
      // Tail
      ctx.beginPath();
      ctx.moveTo(96, 96);
      ctx.lineTo(54, 70);
      ctx.lineTo(68, 98);
      ctx.lineTo(54, 126);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Round abyssal magma body
      ctx.beginPath();
      ctx.ellipse(160, 98, 66, 48, 0, 0, Math.PI * 2);
      const ag = ctx.createRadialGradient(156, 84, 10, 160, 98, 68);
      ag.addColorStop(0, '#b91c1c');
      ag.addColorStop(0.7, primary);
      ag.addColorStop(1, '#2a0606');
      ctx.fillStyle = ag;
      ctx.fill();
      ctx.stroke();

      // Glowing fireball lure stalk
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(192, 58);
      ctx.quadraticCurveTo(222, 24, 244, 52);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(244, 56, 11, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Fanged mouth
      ctx.fillStyle = '#2a0606';
      ctx.beginPath();
      ctx.arc(204, 112, 24, -0.4, 0.85);
      ctx.lineTo(192, 112);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef9c3';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(196 + i * 7, 104);
        ctx.lineTo(199 + i * 7, 116);
        ctx.lineTo(202 + i * 7, 104);
        ctx.fill();
      }
      drawGlowingEye(ctx, 198, 82, 6.5, '#fef08a', '#7f1d1d');
      break;
    }

    // 138: Iguanodon de fuego
    case 138: {
      drawFlameAura(ctx, 164, 92, 78);
      drawFlameTuft(ctx, 152, 50, 26, 36);
      drawFlameTuft(ctx, 184, 46, 24, 34);
      // Heavy tail + bipedal dino body
      ctx.beginPath();
      ctx.moveTo(42, 112);
      ctx.quadraticCurveTo(96, 78, 154, 72);
      ctx.quadraticCurveTo(202, 52, 232, 52);
      ctx.quadraticCurveTo(256, 56, 250, 74);
      ctx.quadraticCurveTo(224, 82, 206, 98);
      ctx.quadraticCurveTo(176, 128, 130, 124);
      ctx.quadraticCurveTo(86, 122, 42, 112);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Hind leg + spiked thumb forelimb
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.roundRect(142, 104, 24, 42, 8);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(198, 96);
      ctx.lineTo(224, 106);
      ctx.lineTo(236, 94); // thumb spike
      ctx.stroke();
      drawGlowingEye(ctx, 234, 60, 5, '#fef08a', '#0f172a');
      break;
    }

    // 139: Gólem de ceniza
    case 139: {
      drawFlameAura(ctx, 160, 92, 82);
      // Massive blocky arms
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(76, 56, 32, 76, 10);
      ctx.roundRect(212, 56, 32, 76, 10);
      ctx.fill();
      ctx.stroke();

      // Broad stone chest & legs
      ctx.beginPath();
      ctx.roundRect(112, 48, 96, 84, 14);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#334155';
      ctx.fillRect(122, 130, 28, 28);
      ctx.fillRect(170, 130, 28, 28);
      ctx.strokeRect(122, 130, 28, 28);
      ctx.strokeRect(170, 130, 28, 28);

      // Head block
      ctx.beginPath();
      ctx.roundRect(136, 22, 48, 34, 8);
      ctx.fillStyle = '#64748b';
      ctx.fill();
      ctx.stroke();

      // Blazing magma core in chest
      ctx.beginPath();
      ctx.arc(160, 88, 18, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(160, 88, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#fef08a';
      ctx.fill();

      drawGlowingEye(ctx, 148, 38, 4.5, '#fb923c', '#fef08a');
      drawGlowingEye(ctx, 172, 38, 4.5, '#fb923c', '#fef08a');
      break;
    }

    // 140: Escorpión de magma
    case 140: {
      drawFlameAura(ctx, 162, 92, 78);
      // Curved arching stinger tail
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(116, 104);
      ctx.bezierCurveTo(64, 98, 62, 34, 126, 34);
      ctx.quadraticCurveTo(154, 34, 158, 52);
      ctx.stroke();
      ctx.strokeStyle = primary;
      ctx.lineWidth = 12;
      ctx.stroke();

      // Glowing yellow stinger barb
      ctx.beginPath();
      ctx.moveTo(154, 48);
      ctx.lineTo(174, 58);
      ctx.lineTo(152, 62);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Body + legs
      ctx.beginPath();
      ctx.ellipse(156, 106, 48, 24, 0, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Huge front lava pincers
      for (const dy of [-18, 18]) {
        ctx.beginPath();
        ctx.arc(236, 98 + dy, 20, 0.35, Math.PI * 1.75);
        ctx.lineTo(236, 98 + dy);
        ctx.closePath();
        ctx.fillStyle = '#ea580c';
        ctx.fill();
        ctx.stroke();
      }
      drawGlowingEye(ctx, 194, 98, 4.5, '#fef08a', '#7f1d1d');
      drawGlowingEye(ctx, 194, 110, 4.5, '#fef08a', '#7f1d1d');
      break;
    }

    // 141: Mantarraya de lava
    case 141: {
      drawFlameAura(ctx, 160, 92, 82);
      // Whip tail
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(100, 94);
      ctx.quadraticCurveTo(62, 108, 34, 92);
      ctx.stroke();

      // Sweeping diamond manta wings
      ctx.beginPath();
      ctx.moveTo(256, 92);
      ctx.quadraticCurveTo(212, 66, 154, 28);
      ctx.quadraticCurveTo(132, 66, 92, 92);
      ctx.quadraticCurveTo(132, 118, 154, 156);
      ctx.quadraticCurveTo(212, 118, 256, 92);
      ctx.closePath();
      const mg = ctx.createRadialGradient(170, 92, 10, 168, 92, 86);
      mg.addColorStop(0, '#fde047');
      mg.addColorStop(0.5, primary);
      mg.addColorStop(1, '#7c2d12');
      ctx.fillStyle = mg;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Lava veins along wingtips
      drawMagmaCracks(ctx, [
        [154, 46, 176, 86],
        [154, 138, 176, 98],
        [176, 92, 232, 92],
      ]);
      drawGlowingEye(ctx, 224, 80, 4.5, '#fef08a', '#0f172a');
      drawGlowingEye(ctx, 224, 104, 4.5, '#fef08a', '#0f172a');
      break;
    }

    // 142: Basilisco de carbón
    case 142: {
      drawFlameAura(ctx, 162, 92, 78);
      // Charcoal serpent body
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.moveTo(54, 122);
      ctx.bezierCurveTo(96, 68, 148, 140, 198, 86);
      ctx.lineTo(234, 72);
      ctx.stroke();
      ctx.strokeStyle = primary;
      ctx.lineWidth = 18;
      ctx.stroke();

      // Crimson volcanic crown crest on head
      ctx.beginPath();
      ctx.moveTo(212, 58);
      ctx.lineTo(222, 30);
      ctx.lineTo(234, 50);
      ctx.lineTo(246, 32);
      ctx.lineTo(250, 60);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Reptile head
      ctx.beginPath();
      ctx.ellipse(244, 72, 24, 16, 0.1, 0, Math.PI * 2);
      ctx.fillStyle = '#111827';
      ctx.fill();
      ctx.stroke();
      drawGlowingEye(ctx, 248, 68, 5.5, '#ef4444', '#fef08a');
      break;
    }

    // 143: Fénix joven de acero
    case 143: {
      drawFlameAura(ctx, 160, 86, 80);
      // Sweeping metallic-steel & flame wings
      ctx.beginPath();
      ctx.moveTo(148, 88);
      ctx.quadraticCurveTo(96, 26, 46, 46);
      ctx.quadraticCurveTo(72, 86, 66, 114);
      ctx.quadraticCurveTo(106, 98, 144, 112);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(172, 88);
      ctx.quadraticCurveTo(224, 26, 274, 46);
      ctx.quadraticCurveTo(248, 86, 254, 114);
      ctx.quadraticCurveTo(214, 98, 176, 112);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Flame-tipped wing plumes & tail feathers
      drawFlameTuft(ctx, 64, 58, 20, 26);
      drawFlameTuft(ctx, 256, 58, 20, 26);
      drawFlameTuft(ctx, 160, 160, 32, 36);

      // Sleek armored bird torso & head crest
      ctx.beginPath();
      ctx.ellipse(160, 96, 22, 32, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#cbd5e1';
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(160, 58, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(156, 44);
      ctx.lineTo(160, 22);
      ctx.lineTo(166, 44);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
      drawGlowingEye(ctx, 165, 56, 4.5, '#fb923c', '#0f172a');
      break;
    }

    // 144: Caimán de fosa ardiente
    case 144: {
      drawFlameAura(ctx, 160, 98, 76);
      // Long armored tail & torso
      ctx.beginPath();
      ctx.moveTo(36, 108);
      ctx.quadraticCurveTo(106, 76, 198, 82);
      ctx.lineTo(274, 88);
      ctx.lineTo(274, 102);
      ctx.lineTo(216, 114);
      ctx.quadraticCurveTo(126, 124, 36, 108);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Jagged dorsal lava plates
      ctx.fillStyle = accent;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.moveTo(82 + i * 20, 84);
        ctx.lineTo(90 + i * 20, 68);
        ctx.lineTo(98 + i * 20, 84);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Teeth & claws
      ctx.fillStyle = '#fef9c3';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(222 + i * 10, 98);
        ctx.lineTo(225 + i * 10, 107);
        ctx.lineTo(228 + i * 10, 98);
        ctx.fill();
      }
      ctx.fillStyle = '#451a03';
      ctx.fillRect(126, 114, 18, 22);
      ctx.fillRect(192, 112, 18, 22);
      drawGlowingEye(ctx, 218, 84, 5, '#fef08a', '#dc2626');
      break;
    }

    // 145: Hiena infernal
    case 145: {
      drawFlameAura(ctx, 162, 92, 76);
      // Blazing dorsal mane
      for (let i = 0; i < 5; i++) {
        drawFlameTuft(ctx, 128 + i * 18, 66 - i * 3, 22, 30);
      }
      // Muscular sloped hyena silhouette
      ctx.fillStyle = primary;
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(154, 96, 52, 28, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 4 legs
      ctx.fillRect(114, 112, 14, 34);
      ctx.fillRect(136, 114, 14, 32);
      ctx.fillRect(178, 106, 14, 40);
      ctx.fillRect(196, 108, 14, 38);

      // Head + pointed ears + fiery snout
      ctx.beginPath();
      ctx.ellipse(222, 74, 24, 19, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(208, 58);
      ctx.lineTo(204, 38);
      ctx.lineTo(220, 54);
      ctx.fill();
      ctx.stroke();

      drawEmberDots(
        ctx,
        [
          [134, 94, 5],
          [156, 102, 5],
          [172, 90, 4.5],
        ],
        accent
      );
      drawGlowingEye(ctx, 228, 70, 5.2, '#fde047', '#dc2626');
      break;
    }

    // 146: Kraken de magma
    case 146: {
      drawFlameAura(ctx, 160, 88, 82);
      // 6 writhing lava tentacles
      ctx.strokeStyle = primary;
      ctx.lineWidth = 12;
      const tOffsets = [-64, -40, -16, 16, 40, 64];
      for (const dx of tOffsets) {
        ctx.beginPath();
        ctx.moveTo(160 + dx * 0.45, 98);
        ctx.quadraticCurveTo(160 + dx * 1.1, 130, 160 + dx * 1.25, 146);
        ctx.stroke();
      }
      // Bulbous volcanic mantle head
      const kg = ctx.createRadialGradient(152, 58, 10, 160, 74, 56);
      kg.addColorStop(0, '#f97316');
      kg.addColorStop(0.6, primary);
      kg.addColorStop(1, '#450a0a');
      ctx.beginPath();
      ctx.ellipse(160, 72, 46, 44, 0, 0, Math.PI * 2);
      ctx.fillStyle = kg;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 3;
      ctx.stroke();

      drawMagmaCracks(ctx, [
        [136, 48, 160, 66],
        [160, 66, 184, 50],
      ]);
      drawGlowingEye(ctx, 142, 82, 7.5, '#fef08a', '#7f1d1d');
      drawGlowingEye(ctx, 178, 82, 7.5, '#fef08a', '#7f1d1d');
      break;
    }

    // 147: Cthulhu de Fuego
    case 147: {
      drawFlameAura(ctx, 160, 88, 86);
      // Giant flame bat wings
      ctx.beginPath();
      ctx.moveTo(136, 78);
      ctx.quadraticCurveTo(78, 22, 44, 56);
      ctx.quadraticCurveTo(72, 92, 66, 126);
      ctx.quadraticCurveTo(106, 104, 138, 114);
      ctx.closePath();
      ctx.fillStyle = '#991b1b';
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(184, 78);
      ctx.quadraticCurveTo(242, 22, 276, 56);
      ctx.quadraticCurveTo(248, 92, 254, 126);
      ctx.quadraticCurveTo(214, 104, 182, 114);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Eldritch fiery torso & octopus head
      ctx.beginPath();
      ctx.ellipse(160, 110, 28, 34, 0, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(160, 62, 30, 26, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#b91c1c';
      ctx.fill();
      ctx.stroke();

      // Writhing beard tentacles
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      for (const dx of [-16, -6, 6, 16]) {
        ctx.beginPath();
        ctx.moveTo(160 + dx, 78);
        ctx.quadraticCurveTo(160 + dx * 1.4, 98, 160 + dx * 0.9, 116);
        ctx.stroke();
      }
      // 4 glowing eldritch eyes
      drawGlowingEye(ctx, 148, 56, 5.5, '#fef08a', '#7f1d1d');
      drawGlowingEye(ctx, 172, 56, 5.5, '#fef08a', '#7f1d1d');
      drawGlowingEye(ctx, 152, 68, 3.2, '#fb923c', '#0f172a');
      drawGlowingEye(ctx, 168, 68, 3.2, '#fb923c', '#0f172a');
      break;
    }

    // 148: Dragón de Metal
    case 148: {
      drawFlameAura(ctx, 164, 90, 82);
      // Angular chrome dragon wings
      ctx.beginPath();
      ctx.moveTo(148, 84);
      ctx.lineTo(82, 26);
      ctx.lineTo(66, 86);
      ctx.lineTo(126, 98);
      ctx.closePath();
      ctx.fillStyle = '#94a3b8';
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Metallic armored neck, torso, tail
      const dg = ctx.createLinearGradient(160, 42, 160, 134);
      dg.addColorStop(0, '#f8fafc');
      dg.addColorStop(0.5, primary);
      dg.addColorStop(1, '#475569');
      ctx.beginPath();
      ctx.moveTo(46, 120);
      ctx.quadraticCurveTo(108, 86, 174, 86);
      ctx.lineTo(226, 48);
      ctx.lineTo(266, 60);
      ctx.lineTo(246, 80);
      ctx.lineTo(202, 114);
      ctx.quadraticCurveTo(124, 132, 46, 120);
      ctx.closePath();
      ctx.fillStyle = dg;
      ctx.fill();
      ctx.stroke();

      // Glowing orange furnace vents along ribs
      ctx.fillStyle = accent;
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(132 + i * 16, 96, 8, 12);
      }
      drawGlowingEye(ctx, 240, 62, 5.2, '#fb923c', '#0f172a');
      break;
    }

    // 149: Mosasaurus de fuego
    case 149: {
      drawFlameAura(ctx, 162, 92, 84);
      // Massive aquatic tail & streamlined body
      ctx.beginPath();
      ctx.moveTo(30, 88);
      ctx.quadraticCurveTo(64, 66, 82, 92);
      ctx.quadraticCurveTo(142, 58, 224, 72);
      ctx.lineTo(282, 82);
      ctx.lineTo(272, 102);
      ctx.lineTo(214, 112);
      ctx.quadraticCurveTo(138, 126, 82, 104);
      ctx.quadraticCurveTo(60, 128, 30, 88);
      ctx.closePath();
      const mg = ctx.createLinearGradient(160, 60, 160, 124);
      mg.addColorStop(0, '#7f1d1d');
      mg.addColorStop(0.5, primary);
      mg.addColorStop(1, '#f97316');
      ctx.fillStyle = mg;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Huge aquatic flippers
      ctx.beginPath();
      ctx.moveTo(186, 106);
      ctx.quadraticCurveTo(166, 148, 146, 144);
      ctx.quadraticCurveTo(166, 114, 168, 104);
      ctx.closePath();
      ctx.fillStyle = '#991b1b';
      ctx.fill();
      ctx.stroke();

      // Flame ridge & fangs
      for (let i = 0; i < 5; i++) {
        drawFlameTuft(ctx, 112 + i * 22, 74, 16, 24);
      }
      ctx.fillStyle = '#fef9c3';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(232 + i * 9, 92);
        ctx.lineTo(236 + i * 9, 102);
        ctx.lineTo(240 + i * 9, 92);
        ctx.fill();
      }
      drawGlowingEye(ctx, 236, 80, 5.5, '#fef08a', '#0f172a');
      break;
    }

    // 150: Motero de lava (flaming biker on magma chopper!)
    case 150: {
      drawFlameAura(ctx, 164, 92, 84);
      // Two blazing lava wheels
      for (const wx of [92, 230]) {
        ctx.beginPath();
        ctx.arc(wx, 126, 24, 0, Math.PI * 2);
        ctx.fillStyle = '#18181b';
        ctx.fill();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 4.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(wx, 126, 11, 0, Math.PI * 2);
        ctx.fillStyle = '#fde047';
        ctx.fill();
      }
      // Chopper frame & handlebars
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(92, 126);
      ctx.lineTo(156, 98);
      ctx.lineTo(208, 72);
      ctx.lineTo(230, 126);
      ctx.moveTo(92, 126);
      ctx.lineTo(176, 124);
      ctx.lineTo(204, 86);
      ctx.stroke();

      // Magma fuel tank
      ctx.beginPath();
      ctx.ellipse(174, 92, 24, 12, -0.25, 0, Math.PI * 2);
      ctx.fillStyle = '#dc2626';
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Biker jacket + flaming skull head
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(126, 56, 32, 42, 8);
      ctx.fill();
      ctx.stroke();

      // Reaching arm to handlebar
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(152, 68);
      ctx.lineTo(198, 72);
      ctx.stroke();

      // Flaming skull helmet/head
      drawFlameTuft(ctx, 144, 40, 28, 34);
      ctx.beginPath();
      ctx.arc(146, 44, 15, 0, Math.PI * 2);
      ctx.fillStyle = '#fef3c7';
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      drawGlowingEye(ctx, 152, 43, 4, '#ef4444', '#fef08a');
      drawFlameTuft(ctx, 64, 126, 20, 26);
      break;
    }

    // 151: Titán de obsidiana
    case 151: {
      drawFlameAura(ctx, 160, 90, 86, 'rgba(168, 85, 247, 0.4)', 'rgba(249, 115, 22, 0)');
      // Jagged crystal shoulder pauldrons & colossal arms
      ctx.fillStyle = primary;
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(116, 46);
      ctx.lineTo(66, 30);
      ctx.lineTo(74, 126);
      ctx.lineTo(110, 122);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(204, 46);
      ctx.lineTo(254, 30);
      ctx.lineTo(246, 126);
      ctx.lineTo(210, 122);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Colossal obsidian torso
      ctx.beginPath();
      ctx.moveTo(106, 44);
      ctx.lineTo(214, 44);
      ctx.lineTo(196, 148);
      ctx.lineTo(124, 148);
      ctx.closePath();
      ctx.fillStyle = '#1e1b4b';
      ctx.fill();
      ctx.stroke();

      // Horned obsidian helm
      ctx.beginPath();
      ctx.moveTo(136, 44);
      ctx.lineTo(126, 16);
      ctx.lineTo(148, 30);
      ctx.lineTo(172, 30);
      ctx.lineTo(194, 16);
      ctx.lineTo(184, 44);
      ctx.closePath();
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.stroke();

      drawMagmaCracks(
        ctx,
        [
          [132, 64, 160, 88],
          [188, 64, 160, 88],
          [160, 88, 160, 134],
        ],
        '#f97316',
        3
      );
      drawGlowingEye(ctx, 148, 36, 4.5, '#c084fc', '#ffffff');
      drawGlowingEye(ctx, 172, 36, 4.5, '#c084fc', '#ffffff');
      break;
    }

    // 152: Hidra de magma (3 heads!)
    case 152: {
      drawFlameAura(ctx, 160, 88, 86);
      // Heavy scaled volcanic body
      ctx.beginPath();
      ctx.ellipse(154, 122, 58, 30, 0, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // 3 serpentine necks & dragon heads
      const heads: Array<[number, number, number, number]> = [
        [124, 108, 84, 52],
        [156, 102, 162, 34],
        [188, 108, 240, 56],
      ];
      for (const [bx, by, hx, hy] of heads) {
        ctx.strokeStyle = darkOutline;
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo((bx + hx) / 2, hy + 24, hx, hy);
        ctx.stroke();
        ctx.strokeStyle = primary;
        ctx.lineWidth = 13;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(hx, hy, 19, 13, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#b91c1c';
        ctx.fill();
        ctx.strokeStyle = darkOutline;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        drawGlowingEye(ctx, hx + 4, hy - 3, 4.2, '#fef08a', '#7f1d1d');
        drawFlameTuft(ctx, hx, hy - 10, 14, 18);
      }
      break;
    }

    // 153: Titanoboa de fuego
    case 153: {
      drawFlameAura(ctx, 160, 92, 86);
      // Massive thick coiled rings
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 30;
      ctx.beginPath();
      ctx.moveTo(52, 128);
      ctx.bezierCurveTo(64, 48, 140, 148, 180, 96);
      ctx.bezierCurveTo(212, 52, 232, 136, 252, 66);
      ctx.stroke();

      ctx.strokeStyle = primary;
      ctx.lineWidth = 24;
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 7;
      ctx.setLineDash([12, 12]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Giant head + blazing hood
      drawFlameTuft(ctx, 250, 44, 28, 32);
      ctx.beginPath();
      ctx.ellipse(254, 62, 26, 18, 0.1, 0, Math.PI * 2);
      ctx.fillStyle = '#991b1b';
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.8;
      ctx.stroke();
      drawGlowingEye(ctx, 260, 56, 5.5, '#fef08a', '#0f172a');
      break;
    }

    // 154: Wyvern de obsidiana
    case 154: {
      drawFlameAura(ctx, 160, 88, 86, 'rgba(168, 85, 247, 0.42)', 'rgba(30, 27, 75, 0)');
      // Wide jagged wyvern wings
      ctx.beginPath();
      ctx.moveTo(148, 92);
      ctx.lineTo(54, 26);
      ctx.lineTo(44, 96);
      ctx.lineTo(96, 86);
      ctx.lineTo(126, 114);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(172, 92);
      ctx.lineTo(266, 26);
      ctx.lineTo(276, 96);
      ctx.lineTo(224, 86);
      ctx.lineTo(194, 114);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wyvern body, whip tail & horned head
      ctx.beginPath();
      ctx.ellipse(160, 96, 24, 34, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(160, 128);
      ctx.quadraticCurveTo(186, 152, 140, 158);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 8;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(160, 54, 18, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1e1b4b';
      ctx.fill();
      ctx.stroke();
      drawGlowingEye(ctx, 152, 52, 4.5, '#c084fc', '#ffffff');
      drawGlowingEye(ctx, 168, 52, 4.5, '#c084fc', '#ffffff');
      break;
    }

    // 155: Escupe llamas (diseño inspirado/parecido al Ghast de Minecraft!)
    case 155: {
      drawFlameAura(ctx, 160, 88, 86, 'rgba(248, 113, 113, 0.35)');
      // Dangling blocky pale tentacles underneath
      const tentXs = [110, 126, 142, 158, 174, 190, 206];
      for (let i = 0; i < tentXs.length; i++) {
        const tx = tentXs[i];
        const len = 34 + (i % 3) * 12;
        ctx.fillStyle = i % 2 === 0 ? '#e2e8f0' : '#cbd5e1';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(tx - 5, 112, 10, len, 3);
        ctx.fill();
        ctx.stroke();
      }

      // Iconic floating white-ash cube body (3/4 isometric perspective)
      // Right shaded side
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(208, 30);
      ctx.lineTo(226, 42);
      ctx.lineTo(226, 122);
      ctx.lineTo(208, 114);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Main front square face
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.rect(108, 30, 100, 84);
      ctx.fill();
      ctx.stroke();

      // Subtle sad/pixelated Ghast cheek stripes
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(116, 40, 12, 6);
      ctx.fillRect(188, 40, 12, 6);
      ctx.fillRect(116, 84, 8, 22);
      ctx.fillRect(192, 84, 8, 22);

      // Glowing red rectangular shooting eyes
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(126, 56, 20, 10);
      ctx.fillRect(170, 56, 20, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(132, 59, 8, 4);
      ctx.fillRect(176, 59, 8, 4);

      // Wide open square mouth spitting a blazing fireball!
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(146, 76, 24, 24);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(150, 80, 16, 16);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(154, 84, 8, 8);

      // Spat fireball flying out to the right
      drawFlameAura(ctx, 258, 92, 26, 'rgba(254, 240, 138, 0.8)');
      ctx.beginPath();
      ctx.arc(258, 92, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#f97316';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(258, 92, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#fef08a';
      ctx.fill();
      break;
    }

    // 156: Dragón de komodo de magma
    case 156: {
      drawFlameAura(ctx, 164, 96, 84);
      // Heavy volcanic lizard body & thick tail
      ctx.beginPath();
      ctx.moveTo(34, 114);
      ctx.quadraticCurveTo(96, 78, 178, 76);
      ctx.quadraticCurveTo(234, 74, 262, 92);
      ctx.quadraticCurveTo(240, 112, 198, 114);
      ctx.quadraticCurveTo(116, 126, 34, 114);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Clawed legs
      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.roundRect(114, 108, 22, 34, 6);
      ctx.roundRect(194, 106, 22, 34, 6);
      ctx.fill();
      ctx.stroke();

      // Blazing forked tongue & lava cracks
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(260, 96);
      ctx.lineTo(286, 98);
      ctx.lineTo(296, 90);
      ctx.moveTo(286, 98);
      ctx.lineTo(296, 106);
      ctx.stroke();
      drawMagmaCracks(ctx, [
        [108, 96, 146, 88],
        [146, 88, 186, 98],
        [186, 98, 218, 90],
      ]);
      drawGlowingEye(ctx, 236, 86, 5.8, '#fef08a', '#7f1d1d');
      break;
    }

    // 157: Leviatán de magma
    case 157: {
      drawFlameAura(ctx, 160, 90, 90);
      // Colossal undulating magma sea-serpent
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 34;
      ctx.beginPath();
      ctx.moveTo(38, 116);
      ctx.bezierCurveTo(82, 38, 138, 148, 194, 72);
      ctx.quadraticCurveTo(226, 40, 256, 66);
      ctx.stroke();

      const lg = ctx.createLinearGradient(38, 40, 260, 140);
      lg.addColorStop(0, '#9a3412');
      lg.addColorStop(0.5, primary);
      lg.addColorStop(1, '#facc15');
      ctx.strokeStyle = lg;
      ctx.lineWidth = 26;
      ctx.stroke();

      // Crowned sea-leviathan horns & fin crests
      for (const [fx, fy] of [
        [90, 62],
        [156, 96],
        [208, 52],
      ]) {
        drawFlameTuft(ctx, fx, fy, 20, 28);
      }
      ctx.beginPath();
      ctx.ellipse(256, 66, 28, 18, 0.12, 0, Math.PI * 2);
      ctx.fillStyle = '#ea580c';
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Swept molten horns
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(242, 52);
      ctx.quadraticCurveTo(222, 26, 200, 30);
      ctx.stroke();
      drawGlowingEye(ctx, 262, 62, 6, '#fef9c3', '#dc2626');
      break;
    }

    // 158: Emperador del volcán
    case 158: {
      drawFlameAura(ctx, 160, 88, 90, 'rgba(250, 204, 21, 0.55)');
      // Fiery imperial cape
      ctx.beginPath();
      ctx.moveTo(126, 66);
      ctx.lineTo(82, 152);
      ctx.lineTo(238, 152);
      ctx.lineTo(194, 66);
      ctx.closePath();
      ctx.fillStyle = '#991b1b';
      ctx.fill();
      ctx.strokeStyle = darkOutline;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Armored obsidian & gold torso
      ctx.beginPath();
      ctx.roundRect(124, 64, 72, 82, 12);
      ctx.fillStyle = '#1c1917';
      ctx.fill();
      ctx.stroke();
      drawMagmaCracks(ctx, [
        [136, 78, 160, 98],
        [184, 78, 160, 98],
        [160, 98, 160, 134],
      ]);

      // Head + royal volcanic crown
      ctx.beginPath();
      ctx.arc(160, 50, 18, 0, Math.PI * 2);
      ctx.fillStyle = '#292524';
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(138, 38);
      ctx.lineTo(134, 14);
      ctx.lineTo(148, 26);
      ctx.lineTo(160, 10);
      ctx.lineTo(172, 26);
      ctx.lineTo(186, 14);
      ctx.lineTo(182, 38);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.stroke();

      // Blazing volcanic scepter
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(224, 42);
      ctx.lineTo(212, 152);
      ctx.stroke();
      drawFlameTuft(ctx, 224, 44, 24, 30);

      drawGlowingEye(ctx, 152, 50, 4.5, '#fef08a', '#ea580c');
      drawGlowingEye(ctx, 168, 50, 4.5, '#fef08a', '#ea580c');
      break;
    }

    // 159: Señor de las llamas eternas
    case 159: {
      drawFlameAura(ctx, 160, 88, 92, 'rgba(254, 240, 138, 0.7)');
      // Solar halo ring behind head
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(160, 62, 42, 0, Math.PI * 2);
      ctx.stroke();

      // Eternal flame pillar body
      drawFlameTuft(ctx, 160, 156, 110, 126, '#dc2626', '#f97316');
      drawFlameTuft(ctx, 160, 152, 68, 100, '#f97316', '#fef08a');

      // Blazing curved demon-sovereign horns
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(140, 56);
      ctx.quadraticCurveTo(112, 30, 124, 12);
      ctx.moveTo(180, 56);
      ctx.quadraticCurveTo(208, 30, 196, 12);
      ctx.stroke();

      // Radiant spectral face & blazing eyes
      ctx.beginPath();
      ctx.arc(160, 66, 20, 0, Math.PI * 2);
      ctx.fillStyle = '#450a0a';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      drawGlowingEye(ctx, 151, 64, 5.5, '#ffffff', '#f59e0b');
      drawGlowingEye(ctx, 169, 64, 5.5, '#ffffff', '#f59e0b');
      break;
    }

    // 160: Espectro del núcleo ardiente (Secreto!)
    case 160: {
      drawFlameAura(ctx, 160, 88, 92, 'rgba(251, 146, 60, 0.65)');
      // Tattered dark-obsidian wraith cloak floating
      ctx.beginPath();
      ctx.moveTo(160, 22);
      ctx.quadraticCurveTo(214, 48, 224, 128);
      ctx.lineTo(198, 116);
      ctx.lineTo(182, 152);
      ctx.lineTo(160, 132);
      ctx.lineTo(138, 152);
      ctx.lineTo(122, 116);
      ctx.lineTo(96, 128);
      ctx.quadraticCurveTo(106, 48, 160, 22);
      ctx.closePath();
      const wg = ctx.createLinearGradient(160, 22, 160, 152);
      wg.addColorStop(0, '#0f172a');
      wg.addColorStop(0.65, '#1e1b4b');
      wg.addColorStop(1, '#7c2d12');
      ctx.fillStyle = wg;
      ctx.fill();
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // White-hot incandescent planetary core orb floating in its chest
      drawFlameAura(ctx, 160, 96, 36, 'rgba(255, 255, 255, 0.9)');
      ctx.beginPath();
      ctx.arc(160, 96, 18, 0, Math.PI * 2);
      ctx.fillStyle = '#f97316';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(160, 96, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#fef9c3';
      ctx.fill();

      // Orbiting magma ring around core
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(160, 96, 34, 11, -0.22, 0, Math.PI * 2);
      ctx.stroke();

      // Hollow hood + twin piercing ember eyes
      ctx.beginPath();
      ctx.ellipse(160, 54, 17, 15, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#020617';
      ctx.fill();
      drawGlowingEye(ctx, 152, 54, 4.5, '#fef08a', '#ea580c');
      drawGlowingEye(ctx, 168, 54, 4.5, '#fef08a', '#ea580c');
      break;
    }

    default:
      ctx.restore();
      return false;
  }

  ctx.restore();
  return true;
}

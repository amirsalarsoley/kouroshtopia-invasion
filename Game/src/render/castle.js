'use strict';
/** Permanent destruction is derived from the cleared defenses. Only the
 * falling fragments have a lifetime, so a skipped frame cannot heal a wall. */
const Castle = (() => {
  const { clamp, glow, line, tau } = CanvasKit;
  const horizon = new Image();
  horizon.src = 'art/horizon.webp';
  const skyline = document.getElementById('skyline');
  const facade = document.getElementById('wings');
  // Each fracture is traced in the coordinates of its source painting.
  // For skyline cutouts the rim is just the surviving edge, not the sky.
  const sections = [
    {
      name: 'gate pinnacle', x: 1058, y: 431, fill: 'stone',
      cut: 'M1038 416 1049 379 1049 357 1057 356 1057 372 1066 372 1076 417 1075 446 1068 450 1072 456 1063 473 1067 482 1054 479 1050 488 1044 482 1044 431Z',
      rim: 'M1044 482 1050 488 1054 479 1067 482 1063 473 1072 456 1068 450 1075 446',
    },
    {
      name: 'west spire', x: 853, y: 203, fill: 'sky',
      cut: 'M840 211 852 120 867 211 864 231 856 237 852 229 846 234 842 229Z',
      rim: 'M842 229 846 234 852 229 856 237 864 231',
    },
    {
      name: 'gate glass', x: 1032, y: 448, fill: 'glass',
      cut: 'M1022 501 1025 485 1021 481 1020 448 1023 440 1021 429 1025 412 1034 417 1039 398 1045 415 1042 436 1045 453 1040 465 1044 488 1039 497 1042 507 1030 493Z',
    },
    {
      name: 'west buttress', x: 860, y: 259, fill: 'sky',
      cut: 'M842 227 865 228 879 215 883 226 880 237 875 237 871 248 864 253 864 284 857 287 861 301 853 307 850 302 843 309 841 275Z',
      rim: 'M843 309 850 302 853 307 861 301 857 287 864 284 M879 215 883 226 880 237 875 237 871 248',
    },
    {
      name: 'bell spire', x: 890, y: 165, fill: 'sky',
      cut: 'M875 183 890 86 907 180 902 201 898 209 893 203 886 209 882 204 878 210Z',
      rim: 'M878 210 882 204 886 209 893 203 898 209 902 201',
    },
    {
      name: 'balcony tracery', x: 1090, y: 295, fill: 'velvet',
      cut: 'M1043 315 1044 282 1053 281 1056 269 1068 270 1074 262 1105 258 1101 274 1092 278 1097 290 1091 308 1079 306 1071 314 1057 309Z M1126 257 1152 258 1157 265 1176 262 1182 279 1172 287 1174 307 1158 305 1154 299 1147 308 1132 307 1137 288 1128 281Z',
    },
    {
      name: 'central arcade', x: 890, y: 251, fill: 'sky',
      cut: 'M873 192 905 195 922 181 928 191 923 201 918 200 917 211 910 213 906 238 901 245 901 282 895 279 891 294 885 295 882 285 875 287 873 276 860 277 860 239 866 218Z',
      rim: 'M875 287 882 285 885 295 891 294 895 279 901 282 M922 181 928 191 923 201 918 200 917 211 910 213',
    },
    {
      name: 'gallery glass', x: 978, y: 255, fill: 'glass', far: true,
      cut: 'M965 295 967 274 962 260 966 238 961 235 976 211 981 226 990 221 991 237 988 252 992 266 986 279 989 300 979 293 972 300Z',
    },
    {
      name: 'black spire', x: 937, y: 150, fill: 'sky',
      cut: 'M918 144 937 35 955 147 952 176 945 186 948 204 941 210 941 232 933 227 931 242 923 236 919 241 917 249 901 266 898 195 917 174Z',
      rim: 'M919 241 923 236 931 242 933 227 941 232 941 210 948 204 945 186 952 176',
    },
    {
      name: 'keystone and gate', x: 1126, y: 389, fill: 'gold',
      cut: 'M1061 345 1088 337 1096 345 1113 334 1133 337 1146 332 1157 341 1186 339 1179 353 1185 369 1176 386 1182 399 1171 419 1164 424 1135 402 1124 411 1105 432 1094 422 1087 438 1079 425 1084 401 1075 388 1078 372 1067 364Z M1178 410 1191 353 1201 359 1215 416 1202 442 1191 431 1184 447Z',
    },
  ].map((s) => ({
    ...s, far: s.far || s.fill === 'sky',
    shape: new Path2D(s.cut), edge: new Path2D(s.rim || s.cut),
  }));
  const chip = new Path2D('M-1-.6 -.3-1 1-.47 .64.8 -.6 1Z');
  const face = new Path2D('M-1-.6 -.3-1 1-.47 0 .02Z');
  const tones = {
    sky: ['#4d4758', '#827787'], stone: ['#51404a', '#aa8770'],
    velvet: ['#684338', '#b99367'], glass: ['#40558b', '#79c8ed'], gold: ['#795150', '#ceae7e'],
  };
  function fragment(c, fill, x, y, r, angle) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(r, fill === 'glass' ? r * .38 : r * .78);
    c.fillStyle = tones[fill][0];
    c.fill(chip);
    c.lineWidth = 1 / r;
    c.strokeStyle = '#1e1726';
    c.stroke(chip);
    c.fillStyle = tones[fill][1];
    c.fill(face);
    c.restore();
  }
  function reveal(c, s, t) {
    const { x, y, fill } = s;
    c.save();
    c.clip(s.shape);
    if (fill === 'sky') {
      c.drawImage(horizon, 825, 0);
    } else {
      const glowY = fill === 'glass' ? y + 36 : y + 13;
      const back = c.createRadialGradient(x, glowY, 2, x, glowY, 74);
      back.addColorStop(0, fill === 'gold' ? '#ffbd71' : fill === 'glass' ? '#903832' : '#412b37');
      back.addColorStop(.58, fill === 'gold' ? '#753339' : '#2e2332');
      back.addColorStop(1, '#1c1928');
      c.fillStyle = back;
      c.fillRect(x - 120, y - 110, 240, 220);
      if (fill === 'stone' || fill === 'gold') {
        // Dark courses run behind the broken ashlar, below the balcony.
        for (let i = 0; i < 13; i++) {
          const v = 349 + i * 11;
          line(c, x - 110, v, x + 110, v, '#151322a6', 1.6);
          for (let k = -4; k < 5; k++) {
            const u = x + 23 * k + 12 * (i % 2);
            line(c, u, v, u, v + 11, '#161322aa', 1.2);
          }
        }
      }
      if (fill === 'velvet') {
        // Torn red drapery behind the balcony rail.
        for (let i = 0; i < 10; i++) {
          const u = 1041 + i * 15;
          line(c, u, 253, u + 8, 320, '#4d1a26', 11);
          line(c, u, 253, u + 7, 319, '#752a35', 3);
        }
      } else if (fill !== 'stone') {
        glow(c, x, glowY, 45, '#ff7938', .43 + .13 * Math.sin(7 * t + x));
        for (let i = 0; i < 17; i++) {
          const u = x + Math.sin(i * 34 + t) * 14;
          const v = y + 55 - (17 * i + t * (16 + i)) % 102;
          line(c, u, v, u + 1, v - 3, '#ffce74', 1.5);
        }
      }
      c.lineWidth = 11;
      c.lineJoin = 'bevel';
      c.strokeStyle = '#0e0c1966';
      c.stroke(s.shape);
      c.translate(2, -3);
      c.lineWidth = 4;
      c.strokeStyle = fill === 'glass' ? '#42334a' : '#47353a';
      c.stroke(s.shape);
    }
    c.restore();
    // Ink the fractured rim with a lit bevel on the exposed stone.
    c.save();
    c.lineJoin = 'round';
    c.strokeStyle = '#171421';
    c.lineWidth = 2.6;
    c.stroke(s.edge);
    c.translate(.6, 1);
    c.lineWidth = .9;
    c.strokeStyle = tones[fill][1] + (fill === 'sky' ? 'dc' : '70');
    c.stroke(s.edge);
    c.restore();
    if (fill === 'glass' || fill === 'stone' || fill === 'gold') {
      const floor = s.far ? 400 : 570;
      for (let i = 0; i < 19; i++) {
        const dx = Math.sin(i * 9.1) * 29;
        const h = (1 - Math.abs(dx / 30)) * (i % 5);
        fragment(c, fill, x + dx, floor - h * 4 - (s.far ? .18 * dx : 0),
          3 + (i * 7) % 6, i);
      }
    }
    if (fill === 'glass' || fill === 'gold') {
      // Smoke curls through the broken windows; little tongues of fire
      // and a warm pool of light spill onto the surviving stone.
      const v = fill === 'glass' ? y + 37 : y;
      glow(c, x, v, 46, '#ff753d', .42 + .09 * Math.sin(t * 8));
      for (let i = 0; i < 8; i++) {
        const age = (t * .41 + i / 8) % 1;
        const r = 24 + age * 51;
        City.cloud(c, i, false, x - age * 27 + 5 * Math.sin(6 * age + t), v - 114 * age,
          r, r, age * 3, .61 * (1 - age));
      }
    }
    if (fill === 'velvet') {
      for (const u of [1056, 1081, 1141, 1161])
        fragment(c, fill, u, 309, 6, u);
    }
  }

  const cracks = new Path2D(
    'M-16 -43 -6 -33 -8 -23 2 -11 -4 0 4 6 -5 18 -2 23 -15 34 ' +
    'M-4 0 10 -6 16 -19 23 -24 M-5 18 9 16 19 27 M-8 -23 -21 -17',
  );
  function fracture(c, s, damage) {
    if (damage < .12) return;
    const x = s.fill === 'velvet' ? s.x - 19 : s.fill === 'gold' ? s.x - 32 : s.x;
    c.save();
    c.clip(s.shape);
    if (s.fill === 'sky') {
      c.beginPath();
      c.rect(x - 9, s.y - 35, 18, 70);
      c.clip();
    }
    c.translate(x, s.y);
    c.scale(.4 + damage, .3 + damage);
    c.strokeStyle = '#140f1d';
    c.lineWidth = 3;
    c.stroke(cracks);
    c.strokeStyle = damage > .72 ? '#ffc979' : '#bd9174';
    c.lineWidth = .85;
    c.stroke(cracks);
    if (damage > .72) glow(c, 0, 0, 34, '#ff8a36', .48);
    c.restore();
  }

  function collapse(c, s, p) {
    const { x, y, fill } = s;
    const image = s.far ? skyline : facade;
    // Break the actual painted section into separately turning slabs.
    const w = fill === 'velvet' || fill === 'gold' ? 220 : 80;
    c.save();
    c.globalAlpha = clamp((.84 - p) * 4);
    for (let i = 0; i < 5; i++) {
      const h = y - 124 + 43 * i;
      const side = Math.sin(i * 6.9 + x);
      c.save();
      c.translate(x + side * 94 * p, h + 21 + 359 * p * p - (86 - 17 * i) * p);
      c.rotate(side * p * 3.5);
      c.translate(-x, -h - 21);
      c.clip(s.shape);
      c.drawImage(image, x - w / 2, h, w, 43, x - w / 2, h, w, 43);
      c.restore();
    }
    c.restore();
    glow(c, x, y, 105, fill === 'glass' ? '#94eaff' : '#ffb572', clamp(1 - 3 * p));
    c.save();
    c.globalAlpha = clamp(4 * (1 - p));
    for (let i = 0; i < 32; i++) {
      const a = i * 2.4;
      const r = (65 + i % 9 * 18) * p;
      const u = x + Math.cos(a) * r;
      const v = y + Math.sin(a) * r + 369 * p * p - 93 * p;
      if (v < (s.far ? 452 : 587)) fragment(c, fill, u, v, 2 + i % 7, a + 8 * p);
    }
    c.restore();
    for (let i = 0; i < 8; i++) {
      const r = 28 + 126 * p;
      City.cloud(c, i, i % 3 !== 0, x + Math.sin(i * 8) * r * .57,
        y + Math.cos(i * 8) * r * .39 - 46 * p, r, r, i + p, .64 * (1 - p));
    }
  }

  function draw(c, far, cleared, damage, effects, time, low) {
    if (!horizon.naturalWidth) return;
    for (let i = 0; i < cleared; i++) {
      const s = sections[i];
      if (s.far === far) reveal(c, s, low ? 0 : time);
    }
    const next = sections[cleared];
    if (next?.far === far) fracture(c, next, damage);
    if (low) return;
    for (const effect of effects) {
      if (effect.kind !== 'collapse') continue;
      const s = sections[effect.index];
      const p = (time - effect.birth) / effect.life;
      if (s.far === far && p >= 0 && p < 1) collapse(c, s, p);
    }
  }
  return { draw };
})();

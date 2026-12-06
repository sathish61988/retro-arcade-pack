(() => {
  "use strict";

  // Pre-baked offscreen 16-bit pixel-art sprite engine
  function bakeFrame(rows, palette, scale = 2) {
    const h = rows.length;
    const w = rows[0].length;
    const c = document.createElement("canvas");
    c.width = w * scale;
    c.height = h * scale;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === "." || ch === " ") continue;
        const col = palette[ch];
        if (!col) continue;
        g.fillStyle = col;
        g.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    return c;
  }

  function bakeAnim(frames, palette, scale = 2) {
    return frames.map((rows) => bakeFrame(rows, palette, scale));
  }

  const PAL = {
    // Shared skin, metal, fire
    K: "#0b0f19", // dark outline
    W: "#f8fafc", // white
    S: "#fcd34d", // gold / skin highlight
    F: "#fbbf24", // bright yellow
    P: "#f59e0b", // amber
    O: "#f97316", // orange
    R: "#ef4444", // red
    D: "#991b1b", // dark red
    B: "#3b82f6", // blue
    N: "#1d4ed8", // navy
    C: "#00f0ff", // cyan
    T: "#0d9488", // teal
    G: "#22c55e", // green
    E: "#15803d", // dark green
    V: "#a855f7", // purple
    U: "#581c87", // dark purple
    M: "#94a3b8", // light metal
    L: "#cbd5e1", // silver
    A: "#475569", // dark steel
    H: "#fdba74", // peach skin
    Y: "#92400e", // brown
    Z: "#451a03", // dark brown
    I: "#ec4899"  // neon pink
  };

  const SPRITES = {};

  // 1. CONTRA COMMANDO
  SPRITES.contra_run = bakeAnim([
    [
      "...RRRRRR...",
      "..RRRRRRRR..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "...HHHHHH...",
      "..BBBBBBBB..",
      ".HHBBBBBBMM.",
      ".HHBBBBMMMMM",
      "...BBBBBB...",
      "...NN..NN...",
      "..NN....NN..",
      "..KK....KK.."
    ],
    [
      "...RRRRRR...",
      "..RRRRRRRR..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "...HHHHHH...",
      "..BBBBBBBB..",
      "..HHBBBBBMM.",
      "..HHBBBMMMMM",
      "...BBBBBB...",
      "....NNNN....",
      "...NN..NN...",
      "...KK..KK..."
    ],
    [
      "...RRRRRR...",
      "..RRRRRRRR..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "...HHHHHH...",
      "..BBBBBBBB..",
      ".HHBBBBBBMM.",
      ".HHBBBBMMMMM",
      "...BBBBBB...",
      "..NN....NN..",
      ".NN......NN.",
      ".KK......KK."
    ]
  ], PAL, 2);

  SPRITES.contra_jump = bakeAnim([
    [
      "...RRRRRR...",
      "..HHHHHHHH..",
      "..BBKHHKBB..",
      ".BBBBBBBBMM.",
      ".NNBBBBMMMM.",
      "..NNNNNNNN..",
      "..KK....KK.."
    ]
  ], PAL, 2);

  SPRITES.soldier_run = bakeAnim([
    [
      "...GGGGGG...",
      "..GGGGGGGG..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "...EEEEEE...",
      "..EEEEEEEE..",
      ".MMMEEEEEHH.",
      "MMMMMEEEE...",
      "...EEEEEE...",
      "..EE....EE..",
      "..KK....KK.."
    ],
    [
      "...GGGGGG...",
      "..GGGGGGGG..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "...EEEEEE...",
      "..EEEEEEEE..",
      ".MMMEEEEEHH.",
      "MMMMMEEEE...",
      "...EEEEEE...",
      "...EE..EE...",
      "...KK..KK..."
    ]
  ], PAL, 2);

  SPRITES.turret = bakeAnim([
    [
      "....AAAA....",
      "..AAMMMMAA..",
      "MMMMAAAAMMMM",
      "MMAAKRRKAAMM",
      "..AAAAAAAA..",
      ".AAAMMMMAAA.",
      "AAAAAAAAAAAA"
    ]
  ], PAL, 3);

  SPRITES.capsule_s = bakeAnim([
    [
      "..WWWWWWWW..",
      ".WRRRRRRRRW.",
      "WRRFFFFFFRRW",
      "WRRFSSSSFRRW",
      "WRRRRRRRRRRW",
      ".WRRRRRRRRW.",
      "..WWWWWWWW.."
    ]
  ], PAL, 2);

  SPRITES.capsule_r = bakeAnim([
    [
      "..WWWWWWWW..",
      ".WBBBBBBBBW.",
      "WBBCCCCCCBBW",
      "WBBCWWWWCBBW",
      "WBBBBBBBBBBW",
      ".WBBBBBBBBW.",
      "..WWWWWWWW.."
    ]
  ], PAL, 2);

  SPRITES.contra_boss = bakeAnim([
    [
      "..AAAAAAAAAAAAAAAA..",
      ".AAMMMMMMMMMMMMMMAA.",
      "AAMAAKKKKKKKKKKAAAMA",
      "AMAAKRRRRRRRRRRKAAMA",
      "AMAAKRCCCCCCCCRKAAMA",
      "MMAAKRCWWWWWWCRKAAMM",
      "MMAAKRCCCCCCCCRKAAMM",
      "AMAAKRRRRRRRRRRKAAMA",
      "AMAAKKKKKKKKKKKKAAAMA",
      "AAMMMMMMMMMMMMMMMMAA",
      ".AAKKAA..AA..AAKKAA.",
      ".AAKKAA..AA..AAKKAA."
    ]
  ], PAL, 4);

  // 2. METAL SLUG SQUAD
  SPRITES.slug_hero = bakeAnim([
    [
      "...YYYYYY...",
      "..YYYYYYYY..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "..OOOOOOOO..",
      ".HHOOOOOOMM.",
      ".HHOOOOMMMMM",
      "...YYYYYY...",
      "..YY....YY..",
      "..KK....KK.."
    ],
    [
      "...YYYYYY...",
      "..YYYYYYYY..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "..OOOOOOOO..",
      ".HHOOOOOOMM.",
      ".HHOOOOMMMMM",
      "...YYYYYY...",
      "...YY..YY...",
      "...KK..KK..."
    ]
  ], PAL, 2);

  SPRITES.sv001_tank = bakeAnim([
    [
      ".....LLLLLL...........",
      "....LFFFFFFL..........",
      "...LFFFFFFFFLMMMMMMM..",
      "..LFFFFCCFFFFLMMMMMMM.",
      ".PPPPPPPPPPPPPP.......",
      "PPPPPPPPPPPPPPPP......",
      "KKKKKKKKKKKKKKKK......",
      "KAAKAAKAAKAAKAAK......",
      ".KKKKKKKKKKKKKK......."
    ],
    [
      ".....LLLLLL...........",
      "....LFFFFFFL..........",
      "...LFFFFFFFFLMMMMMMM..",
      "..LFFFFCCFFFFLMMMMMMM.",
      ".PPPPPPPPPPPPPP.......",
      "PPPPPPPPPPPPPPPP......",
      "KKKKKKKKKKKKKKKK......",
      "KMAKMAKMAKMAKMAK......",
      ".KKKKKKKKKKKKKK......."
    ]
  ], PAL, 3);

  // 3. ADVENTURE ISLAND RUNNER
  SPRITES.islander_run = bakeAnim([
    [
      "...WWWWWW...",
      "..WWWWWWWW..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "...HHHHHH...",
      "..HHHHHHHH..",
      "..GGGGGGGG..",
      "..GGGGGGGG..",
      "..HH....HH..",
      "..YY....YY.."
    ],
    [
      "...WWWWWW...",
      "..WWWWWWWW..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "...HHHHHH...",
      "..HHHHHHHH..",
      "..GGGGGGGG..",
      "..GGGGGGGG..",
      "...HH..HH...",
      "...YY..YY..."
    ],
    [
      "...WWWWWW...",
      "..WWWWWWWW..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "...HHHHHH...",
      "..HHHHHHHH..",
      "..GGGGGGGG..",
      "..GGGGGGGG..",
      ".HH......HH.",
      ".YY......YY."
    ]
  ], PAL, 2);

  SPRITES.islander_skate = bakeAnim([
    [
      "...WWWWWW...",
      "..WWWWWWWW..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "...HHHHHH...",
      "..GGGGGGGG..",
      "..HH....HH..",
      "IIIIIIIIIIII",
      ".KK......KK."
    ]
  ], PAL, 2);

  SPRITES.axe_spin = bakeAnim([
    [
      "..LLLL..",
      ".LLLLLL.",
      "..YYYY..",
      "...YY...",
      "...YY..."
    ],
    [
      "...YY...",
      "..LLLL..",
      ".LLLLLL.",
      "...YY...",
      "...YY..."
    ]
  ], PAL, 2);

  SPRITES.fruit_pine = bakeAnim([
    [
      "..G..G..",
      ".GGGGGG.",
      "..FFFF..",
      ".FFPPFF.",
      ".FPPPPF.",
      "..PPPP.."
    ]
  ], PAL, 3);

  SPRITES.snail = bakeAnim([
    [
      "..OOOO..",
      ".OFFFFO.",
      "OFPFFPFO",
      "OFFFFFFO",
      "GGGGGGGG"
    ]
  ], PAL, 3);

  SPRITES.cobra = bakeAnim([
    [
      "...VVV..",
      "..VVWVV.",
      "...VVV..",
      "..VVVV..",
      ".VVVVVV."
    ]
  ], PAL, 3);

  // 4. DOUBLE DRAGON STREET QUEST
  SPRITES.dd_hero_walk = bakeAnim([
    [
      "...ZZZZZZ...",
      "..ZZZZZZZZ..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "..BBBBBBBB..",
      ".HHBBBBBBHH.",
      "..BBBBBBBB..",
      "...NN..NN...",
      "..NN....NN..",
      "..KK....KK.."
    ],
    [
      "...ZZZZZZ...",
      "..ZZZZZZZZ..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "..BBBBBBBB..",
      "..HHBBBBHH..",
      "..BBBBBBBB..",
      "....NNNN....",
      "...NN..NN...",
      "...KK..KK..."
    ]
  ], PAL, 3);

  SPRITES.dd_hero_punch = bakeAnim([
    [
      "...ZZZZZZ...",
      "..ZZZZZZZZ..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "..BBBBBBBBHHHH",
      "..BBBBBBBBWWWW",
      "..BBBBBBBB..",
      "...NN..NN...",
      "..NN....NN..",
      "..KK....KK.."
    ]
  ], PAL, 3);

  SPRITES.dd_thug = bakeAnim([
    [
      "....RRRR....",
      "..ZZZZZZZZ..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "..IIIIIIII..",
      ".HHIIIIIIHH.",
      "..IIIIIIII..",
      "...AA..AA...",
      "..AA....AA..",
      "..KK....KK.."
    ],
    [
      "....RRRR....",
      "..ZZZZZZZZ..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "..IIIIIIII..",
      "..HHIIIIHH..",
      "..IIIIIIII..",
      "....AAAA....",
      "...AA..AA...",
      "...KK..KK..."
    ]
  ], PAL, 3);

  SPRITES.dd_boss = bakeAnim([
    [
      "...YYYYYY...",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      ".HHHHHHHHHH.",
      "HHVVVVVVVVHH",
      "HHVVVVVVVVHH",
      ".HVVVVVVVVH.",
      "..UU....UU..",
      ".UU......UU.",
      ".KK......KK."
    ]
  ], PAL, 4);

  // 5. ALIEN PLANET BLASTER
  SPRITES.marine_jet = bakeAnim([
    [
      "....LLLL....",
      "...LCCCCL...",
      "...LCCCCL...",
      "..MMWWWWMM..",
      ".AAMWWWWMM..",
      ".AA.WWWW....",
      "OO..MM.MM...",
      "FF..KK.KK..."
    ],
    [
      "....LLLL....",
      "...LCCCCL...",
      "...LCCCCL...",
      "..MMWWWWMM..",
      ".AAMWWWWMM..",
      ".AA.WWWW....",
      "FF..MM.MM...",
      "OO..KK.KK..."
    ]
  ], PAL, 3);

  SPRITES.xenomorph = bakeAnim([
    [
      "..UUUUUU..",
      ".UVVVVVVU.",
      "UVVRRRRVVU",
      ".UVVVVVVU.",
      "..GGGGGG..",
      ".GG.GG.GG.",
      "GG..GG..GG"
    ],
    [
      "..UUUUUU..",
      ".UVVVVVVU.",
      "UVVRRRRVVU",
      ".UVVVVVVU.",
      "..GGGGGG..",
      "GG..GG..GG",
      ".GG.GG.GG."
    ]
  ], PAL, 3);

  SPRITES.biomech_boss = bakeAnim([
    [
      "...UUUUUUUUUU...",
      "..UVVVVVVVVVVU..",
      ".UVVRRRRRRRRVVU.",
      "UVVRCCCCCCCCRVVU",
      "UVVRCWWWWWWCRVVU",
      "UVVRCCCCCCCCRVVU",
      ".UVVRRRRRRRRVVU.",
      "..UVVVVVVVVVVU..",
      ".GG..GG..GG..GG.",
      "GG...GG..GG...GG"
    ]
  ], PAL, 4);

  // SHARED FX SPRITES (4-STAGE PIXEL EXPLOSION & MUZZLE FLASH & HEART)
  SPRITES.explosion = bakeAnim([
    [
      "..WW..",
      ".WFFW.",
      "WFFFFW",
      "WFFFFW",
      ".WFFW.",
      "..WW.."
    ],
    [
      ".FFFF.",
      "FOOOOF",
      "FOWWOF",
      "FOWWOF",
      "FOOOOF",
      ".FFFF."
    ],
    [
      "ORRRRO",
      "ROFFOR",
      "RFOOFR",
      "RFOOFR",
      "ROFFOR",
      "ORRRRO"
    ],
    [
      ".AAAA.",
      "A.MM.A",
      ".M..M.",
      ".M..M.",
      "A.MM.A",
      ".AAAA."
    ]
  ], PAL, 4);

  SPRITES.muzzle = bakeAnim([
    [
      "..FF.",
      ".WFFF",
      "WWFFF",
      ".WFFF",
      "..FF."
    ]
  ], PAL, 2);

  SPRITES.heart = bakeAnim([
    [
      ".RR.RR.",
      "RRRRRRR",
      "RRRRRRR",
      ".RRRRR.",
      "..RRR..",
      "...R..."
    ]
  ], PAL, 2);

  // 6. SUPER JUMPER
  SPRITES.jumper_run = bakeAnim([
    [
      "...RRRRRR...",
      "..RRRRRRRR..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      ".RRRRBBBB...",
      "DRRBBBBBBHH.",
      "DR.BBBBBB...",
      "...NN..NN...",
      "..YY....YY.."
    ],
    [
      "...RRRRRR...",
      "..RRRRRRRR..",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      ".RRRRBBBB...",
      ".DRBBBBBBHH.",
      "..RBBBBBB...",
      "....NNNN....",
      "...YY..YY..."
    ]
  ], PAL, 2);

  SPRITES.jumper_jump = bakeAnim([
    [
      "...RRRRRR...",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "DRRRRBBBBHH.",
      "DR..BBBBBB..",
      "...NN....NN.",
      "..YY......YY"
    ]
  ], PAL, 2);

  SPRITES.goomba = bakeAnim([
    [
      "...YYYYYY...",
      "..YYYYYYYY..",
      ".YYWWYYWWYY.",
      ".YYKWYYKWYY.",
      "..YYYYYYYY..",
      "...HHHHHH...",
      "..ZZ....ZZ.."
    ],
    [
      "...YYYYYY...",
      "..YYYYYYYY..",
      ".YYWWYYWWYY.",
      ".YYKWYYKWYY.",
      "..YYYYYYYY..",
      "...HHHHHH...",
      "...ZZ..ZZ..."
    ]
  ], PAL, 2);

  SPRITES.q_block = bakeAnim([
    [
      "KFFFFFFFFFFK",
      "FPPPPPPPPPPF",
      "FPFFFKKFFFPF",
      "FPFFKWWKFFPF",
      "FPFFFFKWFFPF",
      "FPFFFKWFFFPF",
      "FPFFFFFFFFPF",
      "FPFFFKWFFFPF",
      "FPPPPPPPPPPF",
      "KPPPPPPPPPPK"
    ],
    [
      "KSSSSSSSSSSK",
      "SFFFFFFFFFFS",
      "SFFFFKKFFFFS",
      "SFFFKWWKFFFS",
      "SFFFFFKWFFFS",
      "SFFFFKWFFFFS",
      "SFFFFFFFFFFS",
      "SFFFFKWFFFFS",
      "SFFFFFFFFFFS",
      "KPPPPPPPPPPK"
    ]
  ], PAL, 2);

  SPRITES.brick_tile = bakeAnim([
    [
      "YYYYKYYYYKYY",
      "YYYYKYYYYKYY",
      "KKKKKKKKKKKK",
      "YYKYYYYKYYYY",
      "YYKYYYYKYYYY",
      "KKKKKKKKKKKK",
      "YYYYKYYYYKYY",
      "YYYYKYYYYKYY",
      "KKKKKKKKKKKK"
    ]
  ], PAL, 2);

  SPRITES.coin_spin = bakeAnim([
    [
      ".FFFF.",
      "FFSSFF",
      "FSWWFF",
      "FSWWFF",
      "FFSSFF",
      ".PPPP."
    ],
    [
      "..FF..",
      ".FSSF.",
      ".FSWF.",
      ".FSWF.",
      ".FSSF.",
      "..PP.."
    ]
  ], PAL, 2);

  // 7. SKY STRIKER 1945 (P-38 LIGHTNING & ENEMIES & BATTLESHIP)
  SPRITES.p38_jet = bakeAnim([
    [
      "..WW........WW..",
      "..LL...LL...LL..",
      "..MM..LCCL..MM..",
      "MMMM..LCCL..MMMM",
      "LLLLLLLLLLLLLLLL",
      ".MM..LLLLLL..MM.",
      ".MM...LLLL...MM.",
      ".MM...LLLL...MM.",
      ".MMMMM....MMMMM.",
      "..KK........KK.."
    ],
    [
      ".WWWW......WWWW.",
      "..LL...LL...LL..",
      "..MM..LCCL..MM..",
      "MMMM..LCCL..MMMM",
      "LLLLLLLLLLLLLLLL",
      ".MM..LLLLLL..MM.",
      ".MM...LLLL...MM.",
      ".MM...LLLL...MM.",
      ".MMMMM....MMMMM.",
      "..KK........KK.."
    ]
  ], PAL, 2);

  SPRITES.enemy_plane = bakeAnim([
    [
      ".....RRRR.....",
      "RRRRRRRRRRRRRR",
      ".DDRRFFFFRRDD.",
      "...DDRRRRDDD..",
      ".....RRRR.....",
      "...RRRRRRRR...",
      ".....WWWW....."
    ],
    [
      ".....RRRR.....",
      "RRRRRRRRRRRRRR",
      ".DDRRFFFFRRDD.",
      "...DDRRRRDDD..",
      ".....RRRR.....",
      "...RRRRRRRR...",
      "....WWWWWW...."
    ]
  ], PAL, 2);

  SPRITES.battleship_boss = bakeAnim([
    [
      "......AAAAAAAA......",
      "....AAMMMMMMMMAA....",
      "..AAMMAAMMMMAAMMAA..",
      ".AMMAAKKKKKKKKAAAMA.",
      "AMMMAAKRFFFFRKAAAMMA",
      "AMMMAAKRRRRRRKAAAMMA",
      "AMMMMMMMMMMMMMMMMMMA",
      ".AAMMAAKKKKKKAAMMAA.",
      "..AAMMMMMMMMMMMMAA..",
      "....AAAAAAAAAAAA...."
    ]
  ], PAL, 5);

  // 8. KUNG-FU MASTER
  SPRITES.kf_hero = bakeAnim([
    [
      "...ZZZZZZ...",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "..WWWWWWWW..",
      ".HHWWWWWWMM.",
      "..KKKKKKKK..",
      "..WWWWWWWW..",
      "...WW..WW...",
      "..KK....KK.."
    ],
    [
      "...ZZZZZZ...",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "..WWWWWWWW..",
      "..HHWWWWHH..",
      "..KKKKKKKK..",
      "..WWWWWWWW..",
      "....WWWW....",
      "...KK..KK..."
    ]
  ], PAL, 3);

  SPRITES.kf_kick = bakeAnim([
    [
      "...ZZZZZZ.....",
      "..HHHHHHHH....",
      "..HHKHHKHH....",
      "..WWWWWWWW....",
      "..KKKKKKKKWWWW",
      "..WWWWWWWWWWWW",
      "...WW.........",
      "..KK.........."
    ]
  ], PAL, 3);

  SPRITES.kf_knife = bakeAnim([
    [
      "...UUUUUU...",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "..VVVVVVVV..",
      ".HHVVVVVVLL.",
      "..VVVVVVVV..",
      "...UU..UU...",
      "..KK....KK.."
    ],
    [
      "...UUUUUU...",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      "..VVVVVVVV..",
      "..HHVVVVLL..",
      "..VVVVVVVV..",
      "....UUUU....",
      "...KK..KK..."
    ]
  ], PAL, 3);

  SPRITES.kf_boss = bakeAnim([
    [
      "...DDDDDD...",
      "..HHHHHHHH..",
      "..HHKHHKHH..",
      ".RRRRRRRRRR.",
      "HHRRRRRRRRHH",
      ".KKKKKKKKKK.",
      ".RRRRRRRRRR.",
      "..DD....DD..",
      ".KK......KK."
    ]
  ], PAL, 4);

  window.RetroSprites = {
    SPRITES,
    draw(ctx, key, x, y, flipX = false, frame = 0, targetW = null, targetH = null) {
      const list = SPRITES[key];
      if (!list || list.length === 0) return;
      const img = list[Math.abs(Math.floor(frame)) % list.length];
      const dw = targetW || img.width;
      const dh = targetH || img.height;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (flipX) {
        ctx.translate(Math.round(x + dw), Math.round(y));
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, dw, dh);
      } else {
        ctx.drawImage(img, Math.round(x), Math.round(y), dw, dh);
      }
      ctx.restore();
    }
  };
})();

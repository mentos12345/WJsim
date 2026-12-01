/* WJSIM — more boards (ESP32-S2/S3/C3/C6/H2/P4, XIAO, Pico, STM32 Nucleo, ATtiny85, boards with a screen).
 * All drawn from scratch for WJSIM; header pitch is 9.6 px (0.1") so they sit on a breadboard like the real ones.
 * parts.js merges IOTF_BOARDKIT.custom into its drawings and IOTF_BOARDKIT.boards into its board list. */
(function () {
  'use strict';
  const PITCH = 9.6;
  const esc = (s) => String(s).replace(/[<&>]/g, (c) => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;' }[c]));
  const T = (x, y, size, text, fill = '#fff', anchor = 'middle', weight = 'normal') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}">${esc(text)}</text>`;
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  // repeated names (GND, 3V3 …) get .1, .2 so every pin has its own name
  function uniq(names) {
    const count = {}, seen = {};
    names.forEach((n) => { count[n] = (count[n] || 0) + 1; });
    return names.map((n) => (count[n] > 1 ? n + '.' + (seen[n] = (seen[n] || 0) + 1) : n));
  }
  const powerOf = (n) => (/^(GND|G)(\.\d+)?$/.test(n) ? 'GND' : /^(3V3|3\.3V|5V|VBUS|VSYS|VIN|VBAT)(\.\d+)?$/.test(n) ? 'VCC' : null);
  const label = (n) => String(n).replace(/\.\d+$/, '');

  /* two header rows along the long edges (top and bottom), USB on the left */
  function dual(o) {
    const top = uniq(o.top.concat(o.bottom)).slice(0, o.top.length), bot = uniq(o.top.concat(o.bottom)).slice(o.top.length);
    const x0 = o.x0 ?? 14, yT = o.yTop ?? 7, yB = o.yBot ?? o.h - 7;
    const pins = top.map((n, i) => ({ name: n, x: x0 + i * PITCH, y: yT })).concat(bot.map((n, i) => ({ name: n, x: x0 + i * PITCH, y: yB })))
      .map((q) => Object.assign(q, { power: powerOf(q.name), analog: (o.analogNames || []).includes(q.name) }));
    const svg = function () {
      let b = `<rect x="0" y="0" width="${o.w}" height="${o.h}" rx="${o.r ?? 6}" fill="${o.color}"/>`;
      if (o.usb) b += o.usb === 'c' ? `<rect x="-6" y="${o.h / 2 - 9}" width="22" height="18" rx="5" fill="#c9ced4" stroke="#8a9099"/><rect x="-3" y="${o.h / 2 - 4}" width="15" height="8" rx="3" fill="#3a3f45"/>`
        : `<rect x="-5" y="${o.h / 2 - 8}" width="20" height="16" rx="2" fill="#c9ced4" stroke="#8a9099"/><rect x="-2" y="${o.h / 2 - 3}" width="13" height="6" rx="1" fill="#3a3f45"/>`;
      if (o.usb2) b += `<rect x="-6" y="${o.h / 2 + 12}" width="22" height="18" rx="5" fill="#c9ced4" stroke="#8a9099"/><rect x="-3" y="${o.h / 2 + 17}" width="15" height="8" rx="3" fill="#3a3f45"/>`;
      if (o.module) { const m = o.module; b += `<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" rx="2" fill="#c9ced4" stroke="#8a9099"/>` + T(m.x + m.w / 2, m.y + m.h / 2 + 3, m.fs || 8, m.label, '#444', 'middle', 'bold');
        if (m.antenna) b += `<path d="M${m.x + m.w - 14} ${m.y + 5}h8v6h-6v6h8v6h-6" stroke="#8a9099" fill="none" stroke-width="1.6"/>`; }
      if (o.chip) { const c = o.chip; b += `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="1.5" fill="#1b1b1b"/>` + (c.label ? T(c.x + c.w / 2, c.y + c.h / 2 + 2, c.fs || 5, c.label, '#999') : ''); }
      if (o.extra) b += o.extra;
      [[top, yT, o.labelsOut ? -1 : 1], [bot, yB, o.labelsOut ? 1 : -1]].forEach(([row, y, dir]) => {
        row.forEach((n, i) => {
          const x = x0 + i * PITCH;
          b += `<circle cx="${x}" cy="${y}" r="3.4" fill="${o.pad || '#d9b54a'}"/><circle cx="${x}" cy="${y}" r="1.5" fill="#202020"/>`;
          b += `<text transform="translate(${x + 1.6} ${y + dir * 6}) rotate(${dir > 0 ? 90 : -90})" font-size="4.6" fill="${o.ink || '#fff'}" text-anchor="start">${esc(label(n))}</text>`;
        });
      });
      if (o.led !== false) b += `<rect class="l13" x="${o.ledX ?? o.w - 34}" y="${o.ledY ?? o.h / 2 - 12}" width="6" height="4" rx="1" fill="#5a4a1a"/>`;
      b += `<rect class="lon" x="${o.onX ?? o.w - 34}" y="${o.onY ?? o.h / 2 + 8}" width="6" height="4" rx="1" fill="#1b4d2a"/>`;
      if (o.title) b += T(o.tx ?? o.w / 2, o.ty ?? o.h / 2 + 4, o.tfs || 9, o.title, o.ink || '#fff', 'middle', 'bold');
      if (o.sub) b += T(o.tx ?? o.w / 2, (o.ty ?? o.h / 2 + 4) + 10, 6, o.sub, o.ink || '#ddd');
      if (o.screen) b += screen(o.screen);
      return b;
    };
    return { w: o.w, h: o.h, scale: 1, pins, svg, screen: o.screen };
  }
  // a built-in display: a canvas the simulated TFT library draws on (native size cw×ch, shown turned when rot is set)
  function screen(s) {
    const tr = s.rot ? `transform:translateY(${s.cw}px) rotate(-90deg);transform-origin:0 0;` : '';
    const k = s.w / (s.rot ? s.ch : s.cw);
    return `<rect x="${s.x - 3}" y="${s.y - 3}" width="${s.w + 6}" height="${s.h + 6}" rx="3" fill="#0a0a0a"/>` +
      `<foreignObject x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${s.rot ? s.ch : s.cw}px;height:${s.rot ? s.cw : s.ch}px;transform:scale(${k});transform-origin:0 0">` +
      `<canvas width="${s.cw}" height="${s.ch}" style="display:block;background:#000;${tr}"></canvas></div></foreignObject>`;
  }

  const custom = {}, boards = {};
  const add = (key, tag, drawing, def) => { custom[tag] = drawing; boards[key] = Object.assign({ tag }, def); };

  /* ---------- ESP32 family ---------- */
  const espGpio = (extra) => (n) => { n = String(n).replace(/^(\d+)\.\d+$/, '$1'); if (/^\d+$/.test(n)) return +n; return extra[n]; };
  const espBase = { vref: 3.3, adcMax: 4095, family: 'esp32', pwmPreferred: [], led: { pin: 2, prop: 'led13' } };
  const nums = (a) => a.map(String);

  // ESP32-S3-DevKitC-1
  add('esp32s3', 'iotf-esp32-s3', dual({ w: 232, h: 104, color: '#1d1f24', usb: 'c', usb2: true, x0: 15,
    top: ['GND', '5V', '14', '13', '12', '11', '10', '9', '46', '3', '8', '18', '17', '16', '15', '7', '6', '5', '4', 'RST', '3V3', '3V3'],
    bottom: ['GND', 'GND', '19', '20', '21', '47', '48', '45', '0', '35', '36', '37', '38', '39', '40', '41', '42', '2', '1', 'RX', 'TX', 'GND'],
    module: { x: 150, y: 26, w: 70, h: 52, label: 'ESP32-S3', antenna: true }, chip: { x: 98, y: 40, w: 22, h: 22 }, title: 'ESP32-S3', sub: 'DevKitC-1', tx: 62, ty: 54, ledX: 128, ledY: 30, onX: 128, onY: 70 }),
  Object.assign({}, espBase, { name: 'ESP32-S3 DevKitC-1', wifi: true, led: { pin: 48, prop: 'led13' },
    gpio: espGpio({ TX: 43, RX: 44 }), consts: { LED_BUILTIN: 48, RGB_BUILTIN: 48, SDA: 8, SCL: 9, SS: 10, MOSI: 11, MISO: 13, SCK: 12, TX: 43, RX: 44, A0: 1, A1: 2, A2: 3, A3: 4, A4: 5, A5: 6, A6: 7, A7: 8, A8: 9, A9: 10, A10: 11, A11: 12, A12: 13, A13: 14, A14: 15, A15: 16, A16: 17, A17: 18, A18: 19, A19: 20 },
    digital: [4, 5, 6, 7, 15, 16, 17, 18, 8, 3, 46, 9, 10, 11, 12, 13, 14, 1, 2, 42, 41, 40, 39, 38, 37, 36, 35, 0, 45, 48, 47, 21], analog: range(1, 10), inputOnly: [],
    i2c: { sda: 8, scl: 9 }, spi: { ss: 10, sck: 12, miso: 13, mosi: 11 }, uart: { rx: 18, tx: 17 },
    blockPins: nums([1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 21, 35, 36, 37, 38, 39, 40, 41, 42, 45, 47, 48]), blockAnalog: nums(range(1, 10)), level: 'basic' }));

  // ESP32-S2-DevKitM-1
  add('esp32s2', 'iotf-esp32-s2', dual({ w: 232, h: 104, color: '#1d1f24', usb: 'micro', x0: 15,
    top: ['GND', '5V', '18', '17', '16', '15', '14', '13', '12', '11', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1', '0', '3V3'],
    bottom: ['GND', 'GND', '19', '20', '21', '26', '33', '34', '35', '36', '37', '38', '39', '40', '41', '42', 'TX', 'RX', '45', '46', 'RST', 'GND'],
    module: { x: 150, y: 26, w: 70, h: 52, label: 'ESP32-S2', antenna: true }, chip: { x: 98, y: 40, w: 22, h: 22 }, title: 'ESP32-S2', sub: 'DevKitM-1', tx: 62, ty: 54, ledX: 128, ledY: 30, onX: 128, onY: 70 }),
  Object.assign({}, espBase, { name: 'ESP32-S2 DevKitM-1', wifi: true, led: { pin: 18, prop: 'led13' },
    gpio: espGpio({ TX: 43, RX: 44 }), consts: { LED_BUILTIN: 18, SDA: 8, SCL: 9, SS: 34, MOSI: 35, MISO: 37, SCK: 36, TX: 43, RX: 44, A0: 1, A1: 2, A2: 3, A3: 4, A4: 5, A5: 6, A6: 7, A7: 8, A8: 9, A9: 10, DAC1: 17, DAC2: 18 },
    digital: range(0, 18).concat([21, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 45]), analog: range(1, 10), inputOnly: [46],
    i2c: { sda: 8, scl: 9 }, spi: { ss: 34, sck: 36, miso: 37, mosi: 35 }, uart: { rx: 44, tx: 43 },
    blockPins: nums(range(1, 18).concat([21, 33, 34, 35, 36, 37, 38])), blockAnalog: nums(range(1, 10)), level: 'advanced' }));

  // Franzininho WiFi (ESP32-S2)
  add('franzwifi', 'iotf-franzininho-wifi', dual({ w: 214, h: 96, color: '#2e7d32', usb: 'micro', x0: 16, pad: '#e0c060',
    top: ['3V3', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '5V', 'GND'],
    bottom: ['GND', 'GND', '16', '17', '18', '19', '20', '21', '33', '34', '35', '36', '37', '38', '39', '40', '41', '42', 'TX'],
    module: { x: 128, y: 22, w: 74, h: 52, label: 'ESP32-S2', antenna: true }, title: 'FRANZININHO', sub: 'WiFi', tx: 66, ty: 50, ledX: 108, ledY: 30, onX: 108, onY: 62 }),
  Object.assign({}, espBase, { name: 'Franzininho WiFi (ESP32-S2)', wifi: true, led: { pin: 21, prop: 'led13' },
    gpio: espGpio({ TX: 43, RX: 44 }), consts: { LED_BUILTIN: 21, SDA: 8, SCL: 9, SS: 34, MOSI: 35, MISO: 37, SCK: 36, TX: 43, RX: 44, A0: 1, A1: 2, A2: 3, A3: 4, A4: 5, A5: 6 },
    digital: range(0, 21).concat(range(33, 42)), analog: range(1, 10), inputOnly: [], i2c: { sda: 8, scl: 9 }, spi: { ss: 34, sck: 36, miso: 37, mosi: 35 }, uart: { rx: 44, tx: 43 },
    blockPins: nums(range(1, 21)), blockAnalog: nums(range(1, 10)), level: 'advanced' }));

  // ESP32-C3-DevKitM-1
  add('esp32c3', 'iotf-esp32-c3', dual({ w: 170, h: 96, color: '#1d1f24', usb: 'micro', x0: 15,
    top: ['GND', '3V3', '3V3', '2', '3', 'GND', 'RST', 'GND', '0', '1', '10', 'GND', '5V', '5V', 'GND'],
    bottom: ['GND', 'TX', 'RX', 'GND', '9', '8', 'GND', '18', '19', 'GND', '4', '5', '6', '7', 'GND'],
    module: { x: 98, y: 24, w: 62, h: 48, label: 'ESP32-C3', antenna: true }, title: 'ESP32-C3', sub: 'DevKitM-1', tx: 52, ty: 50, ledX: 82, ledY: 28, onX: 82, onY: 64 }),
  Object.assign({}, espBase, { name: 'ESP32-C3 DevKitM-1', wifi: true, led: { pin: 8, prop: 'led13' },
    gpio: espGpio({ TX: 21, RX: 20 }), consts: { LED_BUILTIN: 8, RGB_BUILTIN: 8, SDA: 8, SCL: 9, SS: 7, MOSI: 6, MISO: 5, SCK: 4, TX: 21, RX: 20, A0: 0, A1: 1, A2: 2, A3: 3, A4: 4, A5: 5 },
    digital: range(0, 10).concat([18, 19]), analog: range(0, 4), inputOnly: [], i2c: { sda: 8, scl: 9 }, spi: { ss: 7, sck: 4, miso: 5, mosi: 6 }, uart: { rx: 20, tx: 21 },
    blockPins: nums(range(0, 10).concat([18, 19])), blockAnalog: nums(range(0, 4)), level: 'basic' }));

  // ESP32-C6-DevKitC-1
  add('esp32c6', 'iotf-esp32-c6', dual({ w: 180, h: 96, color: '#1d1f24', usb: 'c', usb2: true, x0: 15,
    top: ['NC', 'GND', '5V', '3', '2', '11', '10', '8', '1', '0', '7', '6', '5', '4', 'RST', '3V3'],
    bottom: ['NC', 'GND', '12', '13', 'GND', '9', '18', '19', '20', '21', '22', '23', '15', 'RX', 'TX', 'GND'],
    module: { x: 106, y: 24, w: 64, h: 48, label: 'ESP32-C6', antenna: true }, title: 'ESP32-C6', sub: 'DevKitC-1', tx: 58, ty: 50, ledX: 88, ledY: 28, onX: 88, onY: 64 }),
  Object.assign({}, espBase, { name: 'ESP32-C6 DevKitC-1', wifi: true, led: { pin: 8, prop: 'led13' },
    gpio: espGpio({ TX: 16, RX: 17 }), consts: { LED_BUILTIN: 8, RGB_BUILTIN: 8, SDA: 23, SCL: 22, SS: 18, MOSI: 19, MISO: 20, SCK: 21, TX: 16, RX: 17, A0: 0, A1: 1, A2: 2, A3: 3, A4: 4, A5: 5, A6: 6 },
    digital: range(0, 23).filter((g) => ![14, 16, 17].includes(g)), analog: range(0, 6), inputOnly: [], i2c: { sda: 23, scl: 22 }, spi: { ss: 18, sck: 21, miso: 20, mosi: 19 }, uart: { rx: 17, tx: 16 },
    blockPins: nums(range(0, 23).filter((g) => ![14, 16, 17].includes(g))), blockAnalog: nums(range(0, 6)), level: 'advanced' }));

  // ESP32-H2-DevKitM-1 (no WiFi: Bluetooth LE / Thread / Zigbee)
  add('esp32h2', 'iotf-esp32-h2', dual({ w: 160, h: 96, color: '#1d1f24', usb: 'c', usb2: true, x0: 15,
    top: ['GND', '5V', 'NC', '5', '4', '14', '13', '3', '2', '1', '0', 'RST', '3V3', 'GND'],
    bottom: ['GND', '9', '26', '27', '22', '8', '12', '25', '11', '10', 'RX', 'TX', 'GND', 'GND'],
    module: { x: 94, y: 24, w: 58, h: 48, label: 'ESP32-H2', antenna: true }, title: 'ESP32-H2', sub: 'DevKitM-1', tx: 52, ty: 50, ledX: 78, ledY: 28, onX: 78, onY: 64 }),
  Object.assign({}, espBase, { name: 'ESP32-H2 DevKitM-1', wifi: false, led: { pin: 8, prop: 'led13' },
    gpio: espGpio({ TX: 24, RX: 23 }), consts: { LED_BUILTIN: 8, RGB_BUILTIN: 8, SDA: 12, SCL: 22, SS: 0, MOSI: 25, MISO: 11, SCK: 10, TX: 24, RX: 23, A0: 1, A1: 2, A2: 3, A3: 4, A4: 5 },
    digital: [0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 14, 22, 25, 26, 27], analog: range(1, 5), inputOnly: [], i2c: { sda: 12, scl: 22 }, spi: { ss: 0, sck: 10, miso: 11, mosi: 25 }, uart: { rx: 23, tx: 24 },
    blockPins: nums([0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 14, 22, 25, 26, 27]), blockAnalog: nums(range(1, 5)), level: 'advanced' }));

  // ESP32-P4 Function EV Board (40-pin header; WiFi through its ESP32-C6 companion)
  add('esp32p4', 'iotf-esp32-p4', dual({ w: 260, h: 170, color: '#151515', usb: 'c', x0: 34, yTop: 30, yBot: 39.6, labelsOut: true, pad: '#c8a640', led: false, onX: 236, onY: 150,
    top: ['5V', '5V', 'GND', '37', '38', '21', 'GND', '22', '23', 'GND', '5', '4', 'GND', '1', '0', 'GND', '32', 'GND', '27', '45'],
    bottom: ['3V3', '7', '8', 'GND', '24', '25', '33', '3V3', '20', '6', '2', 'GND', '3', '36', '26', '54', '48', '53', '46', '47'],
    module: { x: 196, y: 70, w: 50, h: 40, label: 'ESP32-C6', fs: 7, antenna: true }, chip: { x: 100, y: 70, w: 44, h: 44, label: 'ESP32-P4', fs: 7 },
    title: 'ESP32-P4', sub: 'Function EV Board', tx: 60, ty: 130 }),
  Object.assign({}, espBase, { name: 'ESP32-P4 Function EV Board', wifi: true, led: { pin: 999, prop: 'led13' },
    gpio: espGpio({}), consts: { SDA: 7, SCL: 8, SS: 26, MOSI: 32, MISO: 33, SCK: 36, TX: 37, RX: 38, A0: 16, A1: 17, A2: 18, A3: 19, A4: 20, A5: 21, A6: 22, A7: 23 },
    digital: [0, 1, 2, 3, 4, 5, 6, 20, 21, 22, 23, 24, 25, 26, 27, 32, 33, 36, 45, 46, 47, 48, 53, 54], analog: [20, 21, 22, 23, 49, 50, 51, 52, 53, 54], inputOnly: [], i2c: { sda: 7, scl: 8 }, spi: { ss: 26, sck: 36, miso: 33, mosi: 32 }, uart: { rx: 38, tx: 37 },
    blockPins: nums([0, 1, 2, 3, 4, 5, 6, 20, 21, 22, 23, 24, 25, 26, 27, 32, 33, 45, 46, 47, 48]), blockAnalog: nums([20, 21, 22, 23, 53, 54]), level: 'advanced' }));

  // ESP32-S3-BOX-3 (320×240 screen; PMOD expansion header)
  add('s3box3', 'iotf-esp32-s3-box3', dual({ w: 220, h: 200, color: '#e9ecef', r: 22, ink: '#333', pad: '#9aa0a6', x0: 41, yTop: 172, yBot: 999, led: false, onX: 196, onY: 166, usb: 'c',
    top: ['GND', '3V3', '9', '10', '11', '12', '13', '14', '21', '38', '39', '40', '41', '42'], bottom: [],
    screen: { x: 30, y: 22, w: 160, h: 120, cw: 320, ch: 240 }, title: 'ESP32-S3-BOX-3', tx: 110, ty: 162, tfs: 8 }),
  Object.assign({}, espBase, { name: 'ESP32-S3-BOX-3', wifi: true, led: { pin: 999, prop: 'led13' }, screen: { cw: 320, ch: 240 },
    gpio: espGpio({}), consts: { SDA: 41, SCL: 40, A0: 9, A1: 10, A2: 11, A3: 12, A4: 13, A5: 14 },
    digital: [9, 10, 11, 12, 13, 14, 21, 38, 39, 40, 41, 42], analog: [9, 10], inputOnly: [], i2c: { sda: 41, scl: 40 }, spi: { ss: 10, sck: 12, miso: 13, mosi: 11 }, uart: { rx: 44, tx: 43 },
    blockPins: nums([9, 10, 11, 12, 13, 14, 21, 38, 39, 40, 41, 42]), blockAnalog: ['9', '10'], level: 'advanced' }));

  // M5Stack CoreS3 (320×240 screen; Grove ports A/B/C along the bottom)
  add('m5cores3', 'iotf-m5-cores3', dual({ w: 210, h: 210, color: '#2b2b2b', r: 14, pad: '#9aa0a6', x0: 22, yTop: 184, yBot: 999, led: false, onX: 186, onY: 176, usb: 'c',
    top: ['GND', '5V', '2', '1', 'GND', '5V', '9', '8', 'GND', '5V', '18', '17', '3V3', '5', '6', '7', '10'], bottom: [],
    screen: { x: 25, y: 20, w: 160, h: 120, cw: 320, ch: 240 }, title: 'M5Stack CoreS3', tx: 105, ty: 162, tfs: 8,
    extra: T(22, 175, 5, 'PORT.A (I2C)', '#ff6b6b', 'start') + T(80, 175, 5, 'PORT.B', '#bbb', 'start') + T(118, 175, 5, 'PORT.C (UART)', '#4aa3ff', 'start') }),
  Object.assign({}, espBase, { name: 'M5Stack CoreS3', wifi: true, led: { pin: 999, prop: 'led13' }, screen: { cw: 320, ch: 240 },
    gpio: espGpio({}), consts: { SDA: 2, SCL: 1, A0: 1, A1: 2, A2: 5, A3: 6, A4: 7, A5: 8, A6: 9, A7: 10 },
    digital: [1, 2, 5, 6, 7, 8, 9, 10, 17, 18], analog: [1, 2, 5, 6, 7, 8, 9, 10], inputOnly: [], i2c: { sda: 2, scl: 1 }, spi: { ss: 10, sck: 36, miso: 35, mosi: 37 }, uart: { rx: 18, tx: 17 },
    blockPins: nums([1, 2, 5, 6, 7, 8, 9, 10, 17, 18]), blockAnalog: nums([1, 2, 5, 6, 7, 8, 9, 10]), level: 'advanced' }));

  // "Cheap Yellow Display" ESP32-2432S028R (classic ESP32 + 2.8" ILI9341)
  add('cyd', 'iotf-esp32-cyd', dual({ w: 336, h: 200, color: '#e8a317', r: 8, ink: '#222', pad: '#c9c9c9', x0: 30, yTop: 10, yBot: 190, led: false, onX: 312, onY: 100, usb: 'micro',
    top: ['VIN', 'TX', 'RX', 'GND', 'GND', '35', '22', '21'], bottom: ['GND', '22', '27', '3V3', 'SPK+', 'SPK-'],
    screen: { x: 64, y: 28, w: 192, h: 144, cw: 240, ch: 320, rot: true }, extra: T(326, 20, 6, 'ESP32-2432S028R', '#222', 'end', 'bold') + T(36, 30, 5, 'P1', '#222', 'start') + T(84, 30, 5, 'P3', '#222', 'start') + T(36, 176, 5, 'CN1', '#222', 'start') }),
  Object.assign({}, espBase, { name: 'ESP32-2432S028R (Cheap Yellow Display)', wifi: true, classic: true, led: { pin: 999, prop: 'led13' }, screen: { cw: 240, ch: 320 },
    gpio: espGpio({ TX: 1, RX: 3, 'SPK+': 26 }), consts: { SDA: 27, SCL: 22, TFT_BL: 21, LED_RED: 4, LED_GREEN: 16, LED_BLUE: 17, LDR: 34, SPEAKER: 26, A0: 35, A1: 34 },
    digital: [21, 22, 27, 4, 16, 17, 26], analog: [34, 35], inputOnly: [34, 35, 36, 39], i2c: { sda: 27, scl: 22 }, spi: { ss: 5, sck: 18, miso: 19, mosi: 23 }, uart: { rx: 3, tx: 1 },
    blockPins: nums([21, 22, 27, 35]), blockAnalog: ['35'], level: 'basic' }));

  // Seeed XIAO family (D0–D10)
  function xiao(key, tag, chipName, map, def) {
    add(key, tag, dual({ w: 84, h: 72, color: '#1a1a1a', usb: 'c', x0: 13.2, yTop: 7, yBot: 64.6, pad: '#d9b54a', led: def.ledDrawn !== false, ledX: 16, ledY: 30, onX: 16, onY: 38,
      top: ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6'], bottom: ['5V', 'GND', '3V3', 'D10', 'D9', 'D8', 'D7'],
      module: { x: 30, y: 20, w: 46, h: 32, label: chipName, fs: 6 } }),
    Object.assign({}, espBase, { gpio: (n) => { const m = /^D(\d+)$/.exec(n); if (m) return map[+m[1]]; }, level: 'advanced' }, def));
  }
  xiao('xiaoc3', 'iotf-xiao-esp32c3', 'ESP32-C3', [2, 3, 4, 5, 6, 7, 21, 20, 8, 9, 10], { name: 'Seeed XIAO ESP32-C3', wifi: true, led: { pin: 999, prop: 'led13' }, ledDrawn: false,
    consts: { D0: 2, D1: 3, D2: 4, D3: 5, D4: 6, D5: 7, D6: 21, D7: 20, D8: 8, D9: 9, D10: 10, A0: 2, A1: 3, A2: 4, A3: 5, SDA: 6, SCL: 7, SCK: 8, MISO: 9, MOSI: 10, SS: 20, TX: 21, RX: 20 },
    digital: [2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 21], analog: [2, 3, 4], inputOnly: [], i2c: { sda: 6, scl: 7 }, spi: { ss: 20, sck: 8, miso: 9, mosi: 10 }, uart: { rx: 20, tx: 21 },
    blockPins: nums([2, 3, 4, 5, 6, 7, 8, 9, 10]), blockAnalog: ['2', '3', '4'] });
  xiao('xiaoc6', 'iotf-xiao-esp32c6', 'ESP32-C6', [0, 1, 2, 21, 22, 23, 16, 17, 19, 20, 18], { name: 'Seeed XIAO ESP32-C6', wifi: true, led: { pin: 15, prop: 'led13' },
    consts: { D0: 0, D1: 1, D2: 2, D3: 21, D4: 22, D5: 23, D6: 16, D7: 17, D8: 19, D9: 20, D10: 18, A0: 0, A1: 1, A2: 2, SDA: 22, SCL: 23, SCK: 19, MISO: 20, MOSI: 18, SS: 21, TX: 16, RX: 17, LED_BUILTIN: 15 },
    digital: [0, 1, 2, 16, 17, 18, 19, 20, 21, 22, 23], analog: [0, 1, 2], inputOnly: [], i2c: { sda: 22, scl: 23 }, spi: { ss: 21, sck: 19, miso: 20, mosi: 18 }, uart: { rx: 17, tx: 16 },
    blockPins: nums([0, 1, 2, 18, 19, 20, 21, 22, 23]), blockAnalog: ['0', '1', '2'] });
  xiao('xiaos3', 'iotf-xiao-esp32s3', 'ESP32-S3', [1, 2, 3, 4, 5, 6, 43, 44, 7, 8, 9], { name: 'Seeed XIAO ESP32-S3', wifi: true, led: { pin: 21, prop: 'led13' },
    consts: { D0: 1, D1: 2, D2: 3, D3: 4, D4: 5, D5: 6, D6: 43, D7: 44, D8: 7, D9: 8, D10: 9, A0: 1, A1: 2, A2: 3, A3: 4, A4: 5, A5: 6, A8: 7, A9: 8, A10: 9, SDA: 5, SCL: 6, SCK: 7, MISO: 8, MOSI: 9, SS: 44, TX: 43, RX: 44, LED_BUILTIN: 21 },
    digital: [1, 2, 3, 4, 5, 6, 7, 8, 9, 43, 44], analog: range(1, 9), inputOnly: [], i2c: { sda: 5, scl: 6 }, spi: { ss: 44, sck: 7, miso: 8, mosi: 9 }, uart: { rx: 44, tx: 43 },
    blockPins: nums(range(1, 9)), blockAnalog: nums(range(1, 9)) });

  /* ---------- Raspberry Pi Pico family ---------- */
  function pico(key, tag, name, wifi, chipName, level) {
    add(key, tag, dual({ w: 212, h: 82, color: '#1f7a3a', usb: 'micro', x0: 14.4, yTop: 7, yBot: 74.2, pad: '#e6e6e6', ledX: 26, ledY: 22, onX: 999, onY: 999,
      top: ['VBUS', 'VSYS', 'GND', '3V3_EN', '3V3', 'ADC_VREF', 'GP28', 'GND', 'GP27', 'GP26', 'RUN', 'GP22', 'GND', 'GP21', 'GP20', 'GP19', 'GP18', 'GND', 'GP17', 'GP16'],
      bottom: ['GP0', 'GP1', 'GND', 'GP2', 'GP3', 'GP4', 'GP5', 'GND', 'GP6', 'GP7', 'GP8', 'GP9', 'GND', 'GP10', 'GP11', 'GP12', 'GP13', 'GND', 'GP14', 'GP15'],
      analogNames: ['GP26', 'GP27', 'GP28'],
      module: wifi ? { x: 150, y: 24, w: 46, h: 34, label: 'WiFi', fs: 8 } : null, chip: { x: 82, y: 27, w: 28, h: 28, label: chipName, fs: 4.6 },
      title: name.replace('Raspberry Pi ', ''), tx: 46, ty: 46, tfs: 8 }),
    { name, vref: 3.3, adcMax: 1023, family: 'rp2040', wifi, wifiLib: 'WiFi.h', led: { pin: 25, prop: 'led13' },
      gpio: (n) => { const m = /^GP(\d+)$/.exec(n); if (m) return +m[1]; },
      consts: { A0: 26, A1: 27, A2: 28, LED_BUILTIN: 25, SDA: 4, SCL: 5, SS: 17, MOSI: 19, MISO: 16, SCK: 18, TX: 0, RX: 1 },
      digital: range(0, 22).concat([26, 27, 28]), analog: [26, 27, 28], pwmPreferred: [], inputOnly: [], i2c: { sda: 4, scl: 5 }, spi: { ss: 17, sck: 18, miso: 16, mosi: 19 }, uart: { rx: 1, tx: 0 },
      blockPins: nums(range(0, 22).concat([26, 27, 28])), blockAnalog: ['26', '27', '28'], level });
  }
  pico('pico', 'iotf-pi-pico', 'Raspberry Pi Pico', false, 'RP2040', 'basic');
  pico('picow', 'iotf-pi-pico-w', 'Raspberry Pi Pico W', true, 'RP2040', 'basic');
  pico('pico2', 'iotf-pi-pico2', 'Raspberry Pi Pico 2', false, 'RP2350', 'advanced');
  pico('pico2w', 'iotf-pi-pico2-w', 'Raspberry Pi Pico 2 W', true, 'RP2350', 'advanced');

  /* ---------- STM32 Nucleo ---------- */
  // Nucleo-64: Arduino UNO headers in the same places as the UNO (pins named like the UNO's)
  const UNO_TOP = [['A5.2', 87, 'SCL/D15'], ['A4.2', 97, 'SDA/D14'], ['AREF', 106], ['GND.1', 115.5, 'GND'], ['13', 125, 'D13'], ['12', 134.5, 'D12'], ['11', 144, 'D11'], ['10', 153.5, 'D10'], ['9', 163, 'D9'], ['8', 173, 'D8'],
    ['7', 189, 'D7'], ['6', 198.5, 'D6'], ['5', 208, 'D5'], ['4', 217.5, 'D4'], ['3', 227, 'D3'], ['2', 236.5, 'D2'], ['1', 246, 'D1/TX'], ['0', 255.5, 'D0/RX']];
  const UNO_BOT = [['IOREF', 131], ['RESET', 140.5], ['3.3V', 150], ['5V', 160], ['GND.2', 169.5, 'GND'], ['GND.3', 179, 'GND'], ['VIN', 188.5], ['A0', 208], ['A1', 217.5], ['A2', 227], ['A3', 236.5], ['A4', 246], ['A5', 255.5]];
  add('nucleoc031', 'iotf-nucleo-c031c6', { w: 274, h: 206, scale: 1,
    pins: UNO_TOP.map(([n, x]) => ({ name: n, x, y: 9 })).concat(UNO_BOT.map(([n, x]) => ({ name: n, x, y: 191.5 }))).map((q) => Object.assign(q, { power: /^GND/.test(q.name) ? 'GND' : /^(5V|3\.3V|VIN)$/.test(q.name) ? 'VCC' : null, analog: /^A\d$/.test(q.name) })),
    svg() {
      let b = '<rect x="0" y="0" width="274" height="206" rx="6" fill="#f4f4f2"/><rect x="0" y="0" width="64" height="206" rx="6" fill="#e6e8ea"/><path d="M64 0v206" stroke="#bbb" stroke-dasharray="3 3"/>';
      b += '<rect x="-7" y="88" width="26" height="22" rx="3" fill="#c9ced4" stroke="#8a9099"/>' + T(32, 30, 7, 'ST-LINK', '#555', 'middle', 'bold') + '<rect x="22" y="46" width="22" height="22" rx="1" fill="#1d1d1d"/>';
      const strip = (x0, x1, y) => `<rect x="${x0 - 5.5}" y="${y - 5.5}" width="${x1 - x0 + 11}" height="11" rx="1" fill="#1b1b1b"/>`;
      b += strip(87, 173, 9) + strip(189, 255.5, 9) + strip(131, 188.5, 191.5) + strip(208, 255.5, 191.5);
      this.pins.forEach((q) => { b += `<rect x="${q.x - 3}" y="${q.y - 3}" width="6" height="6" fill="#0c0c0c"/><circle cx="${q.x}" cy="${q.y}" r="1.4" fill="#5c5a52"/>`; });
      UNO_TOP.forEach(([n, x, l]) => { b += `<text transform="translate(${x + 1.8} 18) rotate(90)" font-size="5" fill="#333">${l || n}</text>`; });
      UNO_BOT.forEach(([n, x, l]) => { b += `<text transform="translate(${x + 1.8} 183) rotate(-90)" font-size="5" fill="#333">${l || n}</text>`; });
      b += '<rect x="130" y="80" width="40" height="40" rx="2" fill="#1d1d1d"/>' + T(150, 101, 5, 'STM32C031', '#aaa') + T(150, 108, 5, 'C6T6', '#aaa');
      b += '<rect class="l13" x="190" y="60" width="7" height="4" rx="1" fill="#2a4a1a"/>' + T(202, 64, 5, 'LD4', '#333', 'start') + '<rect class="lon" x="40" y="150" width="7" height="4" rx="1" fill="#4a1a1a"/>';
      b += '<circle cx="100" cy="150" r="7" fill="#1d4fa8"/>' + T(100, 168, 5, 'USER', '#333') + T(210, 140, 11, 'NUCLEO', '#1d4fa8', 'middle', 'bold') + T(210, 152, 6, 'C031C6', '#333');
      return b;
    } },
  { name: 'STM32 Nucleo-64 C031C6', vref: 3.3, adcMax: 1023, family: 'stm32', wifi: false, led: { pin: 13, prop: 'led13' },
    gpio(n) { if (/^\d+$/.test(n)) return +n; const m = /^A(\d)$/.exec(n); if (m) return 14 + +m[1]; },
    consts: { A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, LED_BUILTIN: 13, SDA: 18, SCL: 19, SS: 10, MOSI: 11, MISO: 12, SCK: 13, USER_BTN: 20 },
    digital: [2, 4, 7, 8, 12, 13, 3, 5, 6, 9, 10, 11], analog: [14, 15, 16, 17, 18, 19], pwmPreferred: [3, 5, 6, 9, 10, 11], inputOnly: [],
    i2c: { sda: 18, scl: 19 }, spi: { ss: 10, sck: 13, miso: 12, mosi: 11 }, uart: { rx: 0, tx: 1 },
    blockPins: range(2, 13).map(String), blockAnalog: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'], level: 'advanced' });

  // Nucleo-32 L031K6 (Arduino Nano pinout)
  add('nucleol031', 'iotf-nucleo-l031k6', dual({ w: 166, h: 76, color: '#f4f4f2', usb: 'micro', x0: 16, yTop: 7, yBot: 69, ink: '#333', pad: '#c9a640',
    top: ['D1', 'D0', 'RST', 'GND', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12'],
    bottom: ['VIN', 'GND', 'RST', '5V', 'A7', 'A6', 'A5', 'A4', 'A3', 'A2', 'A1', 'A0', 'AREF', '3V3', 'D13'],
    analogNames: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7'], chip: { x: 96, y: 26, w: 24, h: 24, label: 'L031', fs: 4.6 }, title: 'NUCLEO', sub: 'L031K6', tx: 56, ty: 38, ledX: 134, ledY: 26, onX: 134, onY: 44 }),
  { name: 'STM32 Nucleo-32 L031K6', vref: 3.3, adcMax: 1023, family: 'stm32', wifi: false, led: { pin: 13, prop: 'led13' },
    gpio(n) { const m = /^D(\d+)$/.exec(n); if (m) return +m[1]; const a = /^A(\d)$/.exec(n); if (a) return 14 + +a[1]; },
    consts: { A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, A6: 20, A7: 21, LED_BUILTIN: 13, SDA: 4, SCL: 5, SS: 10, MOSI: 11, MISO: 12, SCK: 13 },
    digital: range(2, 13), analog: range(14, 21), pwmPreferred: [3, 5, 6, 9, 10, 11], inputOnly: [],
    i2c: { sda: 4, scl: 5 }, spi: { ss: 10, sck: 13, miso: 12, mosi: 11 }, uart: { rx: 0, tx: 1 },
    blockPins: range(2, 13).map(String), blockAnalog: ['A0', 'A1', 'A2', 'A3', 'A6', 'A7'], level: 'advanced' });

  /* ---------- ATtiny85 (the bare DIP-8 chip) ---------- */
  add('attiny85', 'iotf-attiny85', dual({ w: 58, h: 74, color: '#1b1b1b', r: 3, x0: 14.6, yTop: 4, yBot: 70, pad: '#c9c9c9', led: false, onX: 999, onY: 999,
    top: ['VCC', 'PB2', 'PB1', 'PB0'], bottom: ['PB5', 'PB3', 'PB4', 'GND'], title: 'ATTINY85', ty: 40, tfs: 7,
    extra: '<circle cx="7" cy="52" r="2.4" fill="#333"/>' }),
  { name: 'ATtiny85', vref: 5, adcMax: 1023, family: 'avr', wifi: false, led: { pin: 999, prop: 'led13' },
    gpio(n) { const m = /^PB(\d)$/.exec(n); if (m) return +m[1]; },
    consts: { A0: 5, A1: 2, A2: 4, A3: 3, SDA: 0, SCL: 2 },
    digital: [0, 1, 2, 3, 4], analog: [2, 4, 3], pwmPreferred: [0, 1, 4], inputOnly: [], i2c: { sda: 0, scl: 2 }, spi: { ss: 3, sck: 2, miso: 1, mosi: 0 }, uart: { rx: 3, tx: 4 },
    blockPins: ['0', '1', '2', '3', '4'], blockAnalog: ['A1', 'A2', 'A3'], level: 'advanced' });

  window.IOTF_BOARDKIT = { custom, boards };
})();

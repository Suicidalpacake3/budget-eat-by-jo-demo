/* The two interactive kitchen scenes on the home page.
   All the food is drawn here as SVG, so there are no pictures to download. */
(function () {
  'use strict';

  /* Same "random" layout every time, so the food never jumps around */
  function dice(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function n1(n) { return Math.round(n * 10) / 10; }
  function pick(r, list) { return list[Math.floor(r() * list.length)]; }
  function turnOf(r, spread) { return Math.round(r() * spread - spread / 2); }
  /* Sunflower spacing with a little wobble looks piled, not gridded */
  function scatter(count, radius, seed, draw) {
    var r = dice(seed), out = '';
    for (var i = 0; i < count; i++) {
      var d = radius * Math.sqrt((i + 0.5) / count), a = i * 2.39996 + r() * 0.5;
      out += draw(n1(Math.cos(a) * d), n1(Math.sin(a) * d), r, i);
    }
    return out;
  }
  function blob(radius, seed, attrs, bumps) {
    var r = dice(seed), n = bumps || 11, pts = [], i;
    for (i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, q = radius * (0.9 + r() * 0.18);
      pts.push([Math.cos(a) * q, Math.sin(a) * q]);
    }
    var mid = function (p, o) { return n1((p[0] + o[0]) / 2) + ' ' + n1((p[1] + o[1]) / 2); };
    var d = 'M' + mid(pts[n - 1], pts[0]);
    for (i = 0; i < n; i++) d += 'Q' + n1(pts[i][0]) + ' ' + n1(pts[i][1]) + ' ' + mid(pts[i], pts[(i + 1) % n]);
    return '<path d="' + d + 'Z" ' + attrs + '/>';
  }
  function at(x, y, svg, turn, size) {
    return '<g transform="translate(' + x + ' ' + y + ')' + (turn ? ' rotate(' + turn + ')' : '') + (size ? ' scale(' + size + ')' : '') + '">' + svg + '</g>';
  }
  function dots(list, r, fill) {
    return list.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" fill="' + fill + '"/>'; }).join('');
  }

  var lemon = '<path d="M-17 0A17 17 0 0 1 17 0Z" fill="#F7D84A" stroke="#E0B92B" stroke-width="3"/><path d="M0-2V-13M-3-2L-11-9M3-2L11-9" stroke="#FFF3B8" stroke-width="2"/>';

  /* Every food is drawn around 0,0 and is about 120 wide */
  var draw = {
    'mince': function () {
      return blob(55, 4, 'fill="#74392A"') + scatter(62, 52, 9, function (x, y, r) {
        return at(x, y, '<rect x="-7" y="-5" width="' + n1(11 + r() * 5) + '" height="' + n1(9 + r() * 4) + '" rx="4.5" fill="' + pick(r, ['#9C5A40', '#87472F', '#B26C4B', '#A56144']) + '"/>', turnOf(r, 180));
      }) + dots([[-28, -20], [12, -34], [32, 4], [-6, 8], [-36, 18], [14, 34], [-12, 42]], 5, '#D8483A') +
        scatter(7, 40, 33, function (x, y, r) { return at(x, y, '<path d="M0 0q4-6 9-2q-3 6-9 2" fill="#6FA34B"/>', turnOf(r, 180)); });
    },
    'chicken pieces': function () {
      var leg = '<path d="M30-4L58-7" stroke="#F6EBDD" stroke-width="10" stroke-linecap="round"/>' + dots([[59, -12], [61, -2]], 6.5, '#F6EBDD') +
        '<path d="M38-5C28-14 12-30-14-29C-40-28-54-12-52 5C-50 24-30 31-9 27C14 23 26 6 38-5Z" fill="#C4702B"/><path d="M14-12C2-22-14-24-27-18C-40-12-43-2-41 6" fill="none" stroke="#E69F50" stroke-width="7" stroke-linecap="round"/><path d="M-22 12l5 4M-6 8l5 4M-30 2l4 3" stroke="#8E4A18" stroke-width="3" stroke-linecap="round"/>';
      return at(-2, -24, leg, -14, 0.95) + at(4, 25, leg, 168, 0.95);
    },
    'pork chops': function () {
      var chop = '<path d="M42-2l17-9" stroke="#F6EBDD" stroke-width="10" stroke-linecap="round"/><path d="M-46 8C-52-16-30-34-4-32C24-31 46-18 45 4C44 24 24 32 6 24C-8 18-16 30-30 28C-40 26-44 18-46 8Z" fill="#B97352" stroke="#F1D6B4" stroke-width="7"/><path d="M-24-20L-34 14M-6-24L-18 17M14-24L4 16M31-17L22 18" stroke="#7E432B" stroke-width="5" stroke-linecap="round"/>';
      return at(-6, -22, chop, -12) + at(6, 24, chop, 10);
    },
    'hake': function () {
      var fillet = '<path d="M-60 6C-52-22-18-32 16-26C34-23 46-14 60-22C58-8 60 4 64 14C48 8 38 18 18 23C-16 31-48 28-60 6Z" fill="#EBC888" stroke="#CF9F55" stroke-width="3"/><path d="M-34-10q10 14-1 29M-12-17q11 18 0 38M12-17q10 17 0 34M34-12q7 12 1 22" fill="none" stroke="#FBE6BC" stroke-width="5" stroke-linecap="round"/>';
      return at(-2, -18, fillet, -8) + at(0, 24, fillet, 4, 0.92) + at(46, 48, lemon, -25) + dots([[-30, -26], [4, -30], [-8, -8], [24, -20], [-26, 24], [8, 30], [20, 18]], 2, '#6FA34B');
    },
    'Russian sausage': function () {
      var s = '<path d="M-50 12Q0-26 50 12" fill="none" stroke="#8F2F22" stroke-width="31" stroke-linecap="round"/><path d="M-50 10Q0-28 50 10" fill="none" stroke="#B84A35" stroke-width="25" stroke-linecap="round"/><path d="M-44 2Q0-32 44 2" fill="none" stroke="#DE7F63" stroke-width="5" stroke-linecap="round"/><path d="M-30-6l8 17M-8-16l5 19M15-16l0 19M36-8l-5 17" stroke="#7B261B" stroke-width="4" stroke-linecap="round"/>';
      return at(0, -20, s, -6) + at(2, 30, s, 5);
    },
    'chicken breasts': function () {
      var out = '';
      for (var i = 0; i < 7; i++) out += at(-48 + i * 16, i % 2 ? 2 : -3, '<ellipse rx="14" ry="36" fill="#F8E8CC" stroke="#C67E35" stroke-width="5"/><path d="M-3-20q6 18 0 38" fill="none" stroke="#E9CFA3" stroke-width="3"/>', 14);
      return out + dots([[-38, -12], [-20, 14], [-4, -18], [12, 6], [28, -10], [40, 14]], 2.2, '#5F8F3E');
    },
    'rice': function () {
      return blob(56, 12, 'fill="#EADFC8"') + scatter(150, 53, 3, function (x, y, r) { return at(x, y, '<ellipse rx="6.5" ry="2.8" fill="' + pick(r, ['#FFFFFF', '#FFFDF6', '#F7F0E0']) + '" stroke="#DCCFB2" stroke-width=".8"/>', turnOf(r, 180)); });
    },
    'pasta': function () {
      return scatter(26, 47, 14, function (x, y, r) { return at(x, y, '<path d="M-19-6L15-6L20 6L-14 6Z" fill="#F3CF74" stroke="#CF9A38" stroke-width="2.5" stroke-linejoin="round"/><path d="M-13-2H14M-11 2H16" stroke="#DFB04E" stroke-width="1.5"/>', turnOf(r, 180)); });
    },
    'spaghetti': function () {
      return blob(58, 2, 'fill="#D9A53F"') + scatter(34, 15, 6, function (x, y, r, i) {
        var w = 22 + (i % 9) * 3.4;
        return at(x, y, '<ellipse rx="' + n1(w) + '" ry="' + n1(w * (0.55 + r() * 0.4)) + '" fill="none" stroke="' + pick(r, ['#F7DB85', '#F0CB66', '#E4B64C']) + '" stroke-width="4.5"/>', turnOf(r, 180));
      });
    },
    'noodles': function () {
      var r = dice(8), out = blob(57, 7, 'fill="#E0B458"');
      for (var i = 0; i < 17; i++) {
        var y = -48 + i * 6, half = Math.sqrt(54 * 54 - y * y), step = half / 4, d = 'M' + n1(-half) + ' ' + y;
        for (var k = 0; k < 8; k++) d += 'q' + n1(step / 2) + ' ' + (k % 2 ? 9 : -9) + ' ' + n1(step) + ' 0';
        out += '<path d="' + d + '" fill="none" stroke="' + pick(r, ['#FBE7AA', '#F6DA8B', '#F0CC70']) + '" stroke-width="5" stroke-linecap="round"/>';
      }
      return at(0, 0, out, -24);
    },
    'potatoes': function () {
      return [[-30, -28], [8, -38], [38, -14], [-42, 8], [-4, 0], [30, 24], [-18, 38], [12, 44]].map(function (p, i) {
        return at(p[0], p[1], blob(22, 30 + i, 'fill="#E7AE4A" stroke="#B97A25" stroke-width="3.5"', 7) + '<path d="M-10-5q9-9 18-3" fill="none" stroke="#FADB94" stroke-width="5" stroke-linecap="round"/><path d="M3 8l5-3M-7 7l3 2" stroke="#5F8F3E" stroke-width="2.5" stroke-linecap="round"/>', i * 47);
      }).join('');
    },
    'chips': function () {
      return scatter(21, 42, 17, function (x, y, r) { return at(x, y, '<rect x="-25" y="-6" width="50" height="12" rx="2.5" fill="#F5CB62" stroke="#CE912D" stroke-width="2.5"/><path d="M-20-2H18" stroke="#FCE6A2" stroke-width="2.5"/>', turnOf(r, 100)); });
    },
    'wraps': function () {
      var w = '<rect x="-54" y="-20" width="98" height="40" rx="18" fill="#F0D5A2" stroke="#CFA463" stroke-width="3"/><path d="M-38-8q8-5 15 0M-20 8q8 5 16 0M2-9q7-4 13 1M8 9h9" fill="none" stroke="#B98243" stroke-width="4" stroke-linecap="round"/><ellipse cx="42" rx="13" ry="20" fill="#F8E8C8" stroke="#CFA463" stroke-width="3"/><ellipse cx="42" rx="8.5" ry="14" fill="#6FA34B"/><circle cx="41" cy="-6" r="5.5" fill="#FBEBD0"/><circle cx="43" cy="5" r="5" fill="#E2523F"/><circle cx="39" cy="10" r="3" fill="#F5C93A"/>';
      return at(-2, -24, w, -10) + at(4, 25, w, 8);
    },
    'sweetcorn': function () {
      var cob = '<rect x="-54" y="-21" width="108" height="42" rx="21" fill="#E3A91F"/>';
      for (var y = 0; y < 4; y++) for (var x = 0; x < 10; x++) {
        if ((x === 0 || x === 9) && (y === 0 || y === 3)) continue;
        cob += '<rect x="' + (-50 + x * 10) + '" y="' + (-18.5 + y * 9.5) + '" width="9" height="8.5" rx="3.5" fill="' + ((x + y * 3) % 4 ? '#FAD34A' : '#FDE27B') + '"/>';
      }
      return at(0, -25, cob, -12) + at(2, 25, cob, 9);
    },
    'peas': function () {
      return blob(50, 6, 'fill="#41762C"') + scatter(52, 50, 15, function (x, y) { return at(x, y, '<circle r="8.5" fill="#79B74F" stroke="#4C8734" stroke-width="1.8"/><circle cx="-2.5" cy="-3" r="2.3" fill="#B9E08F"/>'); });
    },
    'carrots': function () {
      return scatter(19, 45, 23, function (x, y, r) { return at(x, y, '<circle r="14.5" fill="#F08B33" stroke="#CC661A" stroke-width="2.5"/><circle r="6" fill="#F9AE5C"/><path d="M0-11v4M0 7v4M-11 0h4M7 0h4" stroke="#F9AE5C" stroke-width="2"/>', turnOf(r, 90)); });
    },
    'green beans': function () {
      return scatter(19, 34, 27, function (x, y, r) { return at(x, y, '<path d="M-36 0Q0-13 36 0" fill="none" stroke="#39702B" stroke-width="10" stroke-linecap="round"/><path d="M-36-1Q0-14 36-1" fill="none" stroke="' + pick(r, ['#68AA48', '#78B955', '#5B9C3E']) + '" stroke-width="7" stroke-linecap="round"/>', turnOf(r, 60) - 20); });
    },
    'butternut': function () {
      return scatter(19, 44, 31, function (x, y, r) { return at(x, y, '<rect x="-12" y="-9" width="26" height="25" rx="5" fill="#C96E17"/><rect x="-13" y="-14" width="26" height="25" rx="5" fill="#F5A23A"/><path d="M-7-8H5" stroke="#FCCB7F" stroke-width="3.5" stroke-linecap="round"/>', turnOf(r, 80)); });
    },
    'salad': function () {
      var tomato = '<circle r="15" fill="#DB4636"/><circle r="11" fill="#EF7B65"/><path d="M0-10V10M-9-5L9 5M-9 5L9-5" stroke="#DB4636" stroke-width="3"/>';
      var cucumber = '<circle r="13" fill="#DDF0BE" stroke="#3F7A30" stroke-width="3.5"/><circle r="4" fill="#C2DF97"/>';
      return scatter(9, 40, 41, function (x, y, r, i) { return at(x, y, blob(23, 50 + i, 'fill="' + pick(r, ['#7DB955', '#68A744', '#94CB69']) + '" stroke="#4D8A34" stroke-width="2"', 8) + '<path d="M-14 3Q0-3 15 2M-2 0l6-9M0 0l8 8" fill="none" stroke="#C5E6A4" stroke-width="2.5" stroke-linecap="round"/>', i * 50); }) +
        at(-22, -18, tomato) + at(24, 6, tomato) + at(-10, 28, tomato) + at(14, -26, cucumber) + at(-34, 12, cucumber) + at(22, 34, cucumber);
    },
    'schnitzel': function () {
      return blob(58, 61, 'fill="#B8702A"', 10) + blob(54, 61, 'fill="#DE9A3F"', 10) +
        scatter(62, 49, 62, function (x, y, r) { return at(x, y, '<circle r="' + n1(1.5 + r() * 2.2) + '" fill="' + pick(r, ['#F0BC62', '#B8722A', '#F6CC7E']) + '"/>'); }) + at(30, 34, lemon, -18);
    },
    'schnitzel strips': function () {
      return [-34, -12, 10, 33].map(function (y, i) { return at(i % 2 ? 5 : -4, y, '<rect x="-48" y="-9" width="96" height="19" rx="8" fill="#B8702A"/><rect x="-48" y="-11" width="96" height="18" rx="8" fill="#E0A048"/><path d="M-38-4l5 3M-20-6l5 4M0-3l5-3M20-5l5 4M36-2l5-2M-10 2l4 1M12 2l4 1" stroke="#F8D28C" stroke-width="3" stroke-linecap="round"/>', i % 2 ? -9 : -4); }).join('');
    },
    'burger': function () {
      return blob(59, 71, 'fill="#68A744"', 15) + '<circle r="50" fill="#5E2F20"/><path d="M-50-6L-10-52L48-18L30 48L-34 44Z" fill="#F7C63B"/><circle r="47" fill="#B96F29"/><circle r="44" fill="#DE9A48"/><path d="M-30-14A33 33 0 0 1 2-33" fill="none" stroke="#F5C583" stroke-width="7" stroke-linecap="round"/>' +
        scatter(17, 35, 73, function (x, y, r) { return at(x, y, '<ellipse rx="4" ry="2.3" fill="#FFF1D2"/>', turnOf(r, 180)); });
    },
    'toastie': function () {
      var bread = '<path d="M-50 30L46 34Q52 34 50 27L4-44Q0-50-5-45L-54 22Q-57 30-50 30Z" ';
      var half = '<g transform="translate(3 9)">' + bread + 'fill="#8F5422"/></g><path d="M-50 33L48 37" stroke="#7F3F2A" stroke-width="10" stroke-linecap="round"/><path d="M-46 32q8 12 14 2t16 2t18 1t18 1t18-2" fill="#F9C834" stroke="#F9C834" stroke-width="6" stroke-linejoin="round"/>' + bread + 'fill="#E8B365" stroke="#B97530" stroke-width="5"/><path d="M-32 22L2-32M-10 24L14-14M13 25L27 3" stroke="#B4702C" stroke-width="5.5" stroke-linecap="round"/>';
      return at(-8, -18, half, -8, 0.9) + at(14, 24, half, 10, 0.9);
    }
  };
  var made = {};
  function food(name) { return made[name] || (made[name] = draw[name]()); }

  function portion(name, x, y, size, cls) {
    return '<g class="portion ' + (cls || '') + '" style="--x:' + x + 'px;--y:' + y + 'px;--s:' + size + '"><g class="pop">' + food(name) + '</g></g>';
  }
  function plate(inner) {
    return '<svg class="plate" viewBox="0 0 400 412" aria-hidden="true"><ellipse cx="206" cy="218" rx="188" ry="186" fill="#23191D" opacity=".16"/><circle cx="200" cy="200" r="190" fill="#fff"/><circle cx="200" cy="200" r="184" fill="none" stroke="#2F7F77" stroke-width="3"/><circle cx="200" cy="200" r="150" fill="#FBF5F6" stroke="#EBDADF" stroke-width="3"/>' + inner + '</svg>';
  }

  /* ---------- Scene 1: dinner becomes lunch ----------
     Each food is [name, across, down, size]. "spare" marks what goes into the lunchbox. */
  var week = [
    { day: 'Mon', full: 'Monday', dinner: 'Spaghetti and mince', tip: 'Keep back some of the mince.', next: 'Tuesday', lunch: 'Mince and cheese toasted sandwich',
      plate: [['spaghetti', 200, 200, 2.25], ['mince', 200, 192, 1.35, 'spare']], box: [['toastie', 148, 150, 1.5]] },
    { day: 'Tue', full: 'Tuesday', dinner: 'Chicken pasta with veggies', tip: 'Keep back some of the chicken.', next: 'Wednesday', lunch: 'Chicken wraps',
      plate: [['pasta', 144, 154, 1.4], ['peas', 272, 160, 1.02], ['chicken breasts', 204, 270, 1.2, 'spare']], box: [['wraps', 148, 148, 1.5]] },
    { day: 'Wed', full: 'Wednesday', dinner: 'Hake, rice and vegetables', tip: 'Put one whole portion aside.', next: 'Thursday', lunch: 'Leftovers from Wednesday',
      plate: [['rice', 138, 148, 1.15], ['green beans', 270, 152, 1.1], ['hake', 202, 264, 1.3, 'spare']], box: [['rice', 98, 108, 0.95], ['green beans', 202, 104, 0.85], ['hake', 150, 204, 1.15]] },
    { day: 'Thu', full: 'Thursday', dinner: 'Schnitzel, chips and salad', tip: 'Make one schnitzel extra.', next: 'Friday', lunch: 'Noodle and schnitzel salad',
      plate: [['chips', 138, 148, 1.2], ['salad', 272, 158, 1.1], ['schnitzel', 202, 270, 1.2, 'spare']], box: [['noodles', 118, 142, 1.35], ['salad', 208, 208, 0.85], ['schnitzel strips', 172, 112, 0.95]] },
    { day: 'Fri', full: 'Friday', dinner: 'Homemade burgers',
      plate: [['chips', 200, 290, 1.1], ['burger', 134, 166, 1.2], ['burger', 268, 166, 1.2]] }
  ];

  function lunchbox(d, packed) {
    var open = '<svg class="lunchbox" viewBox="0 0 400 304" aria-hidden="true"><rect x="14" y="24" width="376" height="276" rx="46" fill="#23191D" opacity=".16"/><rect x="8" y="8" width="384" height="280" rx="46" fill="#2F7F77"/>';
    if (!d.box) {
      return open + '<rect x="26" y="26" width="348" height="244" rx="32" fill="#3D948B"/><rect x="152" y="-2" width="96" height="30" rx="12" fill="#EA6A6A"/><text x="200" y="180" text-anchor="middle" font-family="Sacramento, cursive" font-size="120" fill="#fff">Jo</text></svg>';
    }
    var naartjie = '<circle r="36" fill="#DE7B1E"/>';
    for (var i = 0; i < 8; i++) naartjie += '<path d="M0-3L-11-27Q0-35 11-27Z" fill="#F79A3B" stroke="#FCD3A0" stroke-width="2.5" transform="rotate(' + i * 45 + ')"/>';
    var apple = '<path d="M0-22C-12-33-35-28-35-4C-35 20-16 36-4 32Q0 30 4 32C16 36 35 20 35-4C35-28 12-33 0-22Z" fill="#D63F3F"/><path d="M-22-8Q-22-17-14-19" fill="none" stroke="#F59A90" stroke-width="5" stroke-linecap="round"/><path d="M0-21Q0-31 5-36" fill="none" stroke="#6A4128" stroke-width="4" stroke-linecap="round"/><path d="M4-29q11-9 19-1q-9 8-19 1" fill="#68A744"/>';
    return open + '<rect x="28" y="28" width="242" height="240" rx="30" fill="#FBF1F3"/><rect x="284" y="28" width="88" height="114" rx="26" fill="#FBF1F3"/><rect x="284" y="154" width="88" height="114" rx="26" fill="#FBF1F3"/>' +
      at(328, 85, naartjie) + at(328, 212, apple) +
      (packed ? d.box.map(function (f) { return portion(f[0], f[1], f[2], f[3]); }).join('')
        : '<rect x="46" y="46" width="206" height="204" rx="20" fill="none" stroke="#D9A5B2" stroke-width="4" stroke-dasharray="1 13" stroke-linecap="round"/><text x="149" y="177" text-anchor="middle" font-family="Gabarito, sans-serif" font-weight="800" font-size="84" fill="#D9A5B2">?</text>') + '</svg>';
  }

  function tonight() {
    return '<section class="tonight" id="tonight"><div class="wrap"><div class="tonight-intro"><h2>Tonight\'s dinner is already tomorrow\'s lunch</h2><p>This is week one of the Meal Plan Matrix. Pack what\'s left after dinner and see what it turns into.</p></div>' +
      '<div class="days" role="group" aria-label="Choose a night">' + week.map(function (d, i) { return '<button type="button" data-night="' + i + '" aria-label="' + d.full + '"><span class="long">' + d.full + '</span><span class="short">' + d.day + '</span></button>'; }).join('') + '</div>' +
      '<div class="table"><div class="plate-slot"></div><div class="table-act"><button type="button" class="btn big" id="pack"></button><p class="tip"></p></div><div class="box-slot"></div><p class="tag dinner-tag"></p><p class="tag lunch-tag" role="status"></p>' +
      '</div></div></section>';
  }

  function startTonight(calm) {
    var root = document.getElementById('tonight');
    if (!root) return;
    var q = function (s) { return root.querySelector(s); };
    var days = [].slice.call(root.querySelectorAll('[data-night]')), btn = q('#pack');
    var table = q('.table'), plateSlot = q('.plate-slot'), boxSlot = q('.box-slot');
    var night = 0, packed = {}, busy = false;

    function labels() {
      var d = week[night], done = packed[night];
      days.forEach(function (b, i) { b.setAttribute('aria-pressed', i === night); b.classList.toggle('done', !!packed[i]); });
      q('.dinner-tag').innerHTML = '<span>' + d.full + '\'s dinner</span>' + d.dinner;
      q('.lunch-tag').innerHTML = d.box ? '<span>' + d.next + '\'s lunch</span>' + (done ? d.lunch : 'What could it be?') : '<span>Lunchbox</span>Closed for the weekend';
      btn.textContent = !d.box ? 'Start the week again' : done ? 'Go to ' + d.next + ' night' : 'Pack the leftovers';
      q('.tip').textContent = !d.box ? 'Five dinners, and four lunches came along with them.' : done ? 'One less thing to buy.' : d.tip;
    }
    function fill(slot, svg, animate) {
      slot.innerHTML = svg;
      slot.classList.toggle('fresh', animate && !calm);
    }
    function show(animate) {
      var d = week[night];
      fill(plateSlot, plate(d.plate.map(function (f) {
        return portion(f[0], f[1], f[2], f[3], f[4] ? 'spare' + (packed[night] ? ' used' : '') : '');
      }).join('')), animate);
      fill(boxSlot, lunchbox(d, packed[night]), animate);
      labels();
    }
    function go(i) { if (!busy) { night = i; show(true); } }

    function pack() {
      var d = week[night], spare = d.plate.filter(function (f) { return f[4]; })[0][0];
      function finish() { packed[night] = true; busy = false; fill(boxSlot, lunchbox(d, true), true); labels(); }
      plateSlot.classList.remove('fresh');
      q('.spare').classList.add('used');
      if (calm || !table.animate) return finish();

      busy = true;
      var t = table.getBoundingClientRect(), a = plateSlot.getBoundingClientRect(), b = boxSlot.getBoundingClientRect(), size = a.width * 0.38;
      var x1 = a.left - t.left + a.width / 2 - size / 2, y1 = a.top - t.top + a.height * 0.6 - size / 2;
      var x2 = b.left - t.left + b.width * 0.37 - size / 2, y2 = b.top - t.top + b.height / 2 - size / 2;
      var fly = document.createElement('div'), steps = [], landed = false;
      fly.className = 'fly';
      fly.style.width = size + 'px';
      fly.innerHTML = '<svg viewBox="-70 -70 140 140" aria-hidden="true">' + food(spare) + '</svg>';
      table.appendChild(fly);
      for (var i = 0; i <= 12; i++) {
        var p = i / 12, up = Math.sin(p * Math.PI);
        steps.push({ transform: 'translate(' + n1(x1 + (x2 - x1) * p) + 'px,' + n1(y1 + (y2 - y1) * p - up * a.height * 0.42) + 'px) rotate(' + p * 360 + 'deg) scale(' + (1 + up * 0.35) + ')' });
      }
      function land() { if (landed) return; landed = true; fly.remove(); finish(); }
      fly.animate(steps, { duration: 750, easing: 'cubic-bezier(.45,.05,.55,.95)' }).onfinish = land;
      setTimeout(land, 1100); /* in case the tab was in the background */
    }

    days.forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); });
    btn.addEventListener('click', function () {
      if (busy) return;
      if (!week[night].box) { packed = {}; go(0); }
      else if (packed[night]) go(night + 1);
      else pack();
    });
    show(false);
  }

  /* ---------- Scene 2: what's for dinner? ---------- */
  var choices = [
    ['mince', 'chicken pieces', 'pork chops', 'hake', 'Russian sausage', 'chicken breasts'],
    ['rice', 'pasta', 'noodles', 'potatoes', 'wraps'],
    ['sweetcorn', 'peas', 'carrots', 'green beans', 'butternut']
  ];
  var kinds = ['protein', 'starch', 'veg'], spots = [[200, 270, 1.22], [134, 146, 1.1], [270, 146, 1.1]];

  function dinner() {
    return '<section class="dinner" id="dinner"><div class="wrap"><div><h2>What\'s for dinner?</h2><p class="meal-line">Let\'s have <button type="button" data-kind="0"></button> with <button type="button" data-kind="1"></button> and <button type="button" data-kind="2"></button></p>' +
      '<p>One protein, one starch, one veg. That\'s the whole matrix. Tap a word to swap just that one.</p><button type="button" class="btn big" id="again">Try another one</button><p class="sr" role="status"></p></div>' +
      '<div class="placemat"><svg viewBox="0 0 40 300" aria-hidden="true"><path d="M7 6V70Q7 92 20 92Q33 92 33 70V6M20 6V92" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M20 92V288" stroke="#fff" stroke-width="12" stroke-linecap="round"/></svg>' +
      '<div class="dinner-plate"></div><svg viewBox="0 0 40 300" aria-hidden="true"><path d="M14 8Q34 32 32 150H14Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M20 150V288" stroke="#fff" stroke-width="13" stroke-linecap="round"/></svg></div></div></section>';
  }

  function startDinner(calm) {
    var root = document.getElementById('dinner');
    if (!root) return;
    var words = [].slice.call(root.querySelectorAll('[data-kind]')), holder = root.querySelector('.dinner-plate'), again = root.querySelector('#again');
    var now = [3, 0, 3];
    /* The protein is drawn last so it sits in front */
    holder.innerHTML = plate('<g data-part="1"></g><g data-part="2"></g><g data-part="0"></g>');

    function show(i) {
      var name = choices[i][now[i]], s = spots[i];
      holder.querySelector('[data-part="' + i + '"]').innerHTML = portion(name, s[0], s[1], s[2], calm ? '' : 'land');
      words[i].textContent = name;
      words[i].setAttribute('aria-label', name + ', swap the ' + kinds[i]);
    }
    function other(i) {
      var n = choices[i].length;
      now[i] = (now[i] + 1 + Math.floor(Math.random() * (n - 1))) % n;
      show(i);
    }
    function say() { root.querySelector('[role=status]').textContent = choices[0][now[0]] + ' with ' + choices[1][now[1]] + ' and ' + choices[2][now[2]]; }

    words.forEach(function (w, i) { w.addEventListener('click', function () { if (!again.disabled) { other(i); say(); } }); });
    again.addEventListener('click', function () {
      if (calm) { [0, 1, 2].forEach(other); say(); return; }
      var turns = 0;
      again.disabled = true;
      holder.classList.add('spin');
      var timer = setInterval(function () {
        turns++;
        /* Protein settles first, then starch, then veg */
        [0, 1, 2].forEach(function (i) { if (turns <= 4 + i * 2) other(i); });
        if (turns >= 8) { clearInterval(timer); holder.classList.remove('spin'); again.disabled = false; say(); }
      }, 130);
    });
    [0, 1, 2].forEach(show);
  }

  window.Kitchen = {
    html: function () { return tonight() + dinner(); },
    start: function (calm) { startTonight(calm); startDinner(calm); }
  };
})();

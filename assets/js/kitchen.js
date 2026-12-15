/* Two home page sections: the weekly plan and the dinner wheel.
   Built to stay smooth on older phones: small photos that load only when needed,
   and movement that uses nothing heavier than transform and opacity. */
(function () {
  'use strict';
  var PHOTOS = 'assets/img/food/';

  /* ---------- The weekly plan ---------- */
  var week = [
    { day: 'Mon', lunch: ['Tuna mayo sandwich', 'tuna-sandwich'], dinner: ['Spaghetti and mince', 'spaghetti-mince'] },
    { day: 'Tue', lunch: ['Mince and cheese toasted sandwich', 'toasted-sandwich'], dinner: ['Chicken pasta with veggies of your choice', 'pasta-veggies'] },
    { day: 'Wed', lunch: ['Chicken wraps', 'chicken-wraps'], dinner: ['Hake, rice and vegetables', 'fish-rice'] },
    { day: 'Thu', lunch: ['Leftovers from Wednesday', 'fish-rice'], dinner: ['Schnitzel, chips and salad', 'schnitzel-chips'] },
    { day: 'Fri', lunch: ['Noodle and schnitzel salad', 'noodle-salad'], dinner: ['Homemade burgers', 'burger'] }
  ];
  var list = ['Beef mince', 'Chicken breasts', 'Chicken schnitzels', 'Hake', 'Tuna', 'Chopped tomatoes', 'Tomato paste', 'Sweetcorn', 'Peas'];

  function meal(kind, m, col) {
    return '<div class="meal ' + kind + '" style="--d:' + col + '"><img src="' + PHOTOS + m[1] + '.webp" alt="" width="440" height="293" loading="lazy" decoding="async"><p><span class="sr">' + kind + ': </span>' + m[0] + '</p></div>';
  }
  function plan(price) {
    return '<section class="plan"><div class="wrap"><div class="plan-intro"><h2>Tonight\'s dinner is already tomorrow\'s lunch</h2><p>This is a week from the Meal Plan Matrix. Follow the lines: Monday\'s mince goes into Tuesday\'s toasted sandwiches, and it carries on like that until Friday.</p></div>' +
      '<div class="sheet"><p class="sheet-title">My weekly <b>meal plan</b></p><span class="week-dot">Week 1</span>' +
      '<div class="plan-grid" id="plan"><svg aria-hidden="true"></svg><b class="row-name r-lunch">Lunch</b><b class="row-name r-dinner">Dinner</b>' +
      week.map(function (d, i) { return '<h3 class="day" style="--d:' + (i + 2) + '">' + d.day + '</h3>' + meal('lunch', d.lunch, i + 2) + meal('dinner', d.dinner, i + 2); }).join('') + '</div>' +
      '<div class="shop-list"><h3>The shopping list is done too</h3><ul>' + list.map(function (x, i) { return '<li style="--i:' + i + '">' + x + '</li>'; }).join('') + '</ul></div></div>' +
      (price ? '<div class="plan-buy"><p>Four weeks of this, with every recipe and shopping list, for <b>' + price + '</b>.</p><a class="btn big" href="product.html?id=meal-plan-matrix">See what\'s inside</a></div>' : '') +
      '</div></section>';
  }

  function startPlan(calm) {
    var box = document.getElementById('plan');
    if (!box) return;
    var all = function (s) { return [].slice.call(box.querySelectorAll(s)); };
    var svg = box.querySelector('svg'), lunch = all('.lunch'), dinner = all('.dinner'), lines = [];
    var shopping = box.parentNode.querySelector('.shop-list');
    var top = 0, height = 1, shown = -1, queued = false, watching = false;

    /* Positions are measured once, and again only if the width changes */
    function measure() {
      var b = box.getBoundingClientRect(), stacked = window.innerWidth < 800;
      top = b.top + window.pageYOffset; height = b.height;
      svg.setAttribute('viewBox', '0 0 ' + b.width + ' ' + b.height);
      svg.innerHTML = dinner.slice(0, 4).map(function (d, i) {
        /* offsetTop ignores the slide-in movement, so the lines always meet the photos */
        var z = lunch[i + 1], x1 = d.offsetLeft + d.offsetWidth / 2, x2 = z.offsetLeft + z.offsetWidth / 2;
        var y1 = d.offsetTop + (stacked ? d.offsetHeight : 0), y2 = z.offsetTop + (stacked ? 0 : z.offsetHeight), m = (y1 + y2) / 2;
        return '<path pathLength="1" d="M' + [x1, y1].join(' ') + 'C' + [x1, m, x2, m, x2, y2].join(' ') + '"/><circle cx="' + x2 + '" cy="' + y2 + '" r="6"/>';
      }).join('');
      lines = [].slice.call(svg.querySelectorAll('path'));
      shown = -1;
      update();
    }
    /* Ten steps: lunch, dinner, line, next lunch and so on */
    function update() {
      queued = false;
      var seen = (window.pageYOffset + window.innerHeight * 0.8 - top) / (Math.min(height, window.innerHeight) * 0.85);
      var step = calm ? 10 : Math.max(0, Math.min(10, Math.floor(seen * 10)));
      if (step === shown) return;
      shown = step;
      lunch.forEach(function (c, i) { c.classList.toggle('on', step > i * 2); });
      dinner.forEach(function (c, i) { c.classList.toggle('on', step > i * 2 + 1 || step === 10); });
      lines.forEach(function (l, i) { l.classList.toggle('on', step > i * 2 + 1); l.nextSibling.classList.toggle('on', step > i * 2 + 2); });
      if (step === 10) shopping.classList.add('on');
    }
    function onScroll() { if (!queued) { queued = true; requestAnimationFrame(update); } }
    function watch(on) {
      if (on === watching) return;
      watching = on;
      if (on) { top = box.getBoundingClientRect().top + window.pageYOffset; window.addEventListener('scroll', onScroll, { passive: true }); } else window.removeEventListener('scroll', onScroll);
      update();
    }
    var width = window.innerWidth, wait;
    window.addEventListener('resize', function () {
      if (window.innerWidth === width) return; /* phones fire this when the address bar hides */
      width = window.innerWidth; clearTimeout(wait); wait = setTimeout(measure, 150);
    });
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    if (!calm && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { watch(e[e.length - 1].isIntersecting); }, { rootMargin: '200px' }).observe(box);
    } else if (!calm) watch(true);
  }

  /* ---------- The dinner wheel ---------- */
  var wheel = [
    ['Protein', [['Mince', 'mince'], ['Chicken pieces', 'chicken-pieces'], ['Schnitzel', 'schnitzel'], ['Fish', 'fish'], ['Sausages', 'sausages'], ['Grilled chicken', 'grilled-chicken']]],
    ['Starch', [['rice', 'rice'], ['pasta', 'pasta'], ['noodles', 'noodles'], ['potatoes', 'potatoes'], ['wraps', 'wraps']]],
    ['Veg', [['sweetcorn', 'sweetcorn'], ['peas', 'peas'], ['carrots', 'carrots'], ['green beans', 'green-beans'], ['butternut', 'butternut']]]
  ];
  var first = [3, 0, 3];
  function photo(file, lazy) { return '<img src="' + PHOTOS + file + '.webp" alt="" width="320" height="320" decoding="async"' + (lazy ? ' loading="lazy"' : '') + '>'; }
  function sentence(now) { return wheel[0][1][now[0]][0] + ' with ' + wheel[1][1][now[1]][0] + ' and ' + wheel[2][1][now[2]][0]; }

  function dinner() {
    return '<section class="dinner" id="dinner"><div class="wrap"><div class="dinner-copy"><h2>What\'s for dinner?</h2><p class="dinner-line" role="status">' + sentence(first) + '</p><button type="button" class="btn big" id="again">Try another one</button><p class="dinner-why">One protein, one starch, one veg. That\'s the matrix, and it\'s how every dinner in the plan gets decided.</p></div>' +
      '<div class="wheels" aria-hidden="true">' + wheel.map(function (w, i) {
        return '<div class="wheel"><b>' + w[0] + '</b><div class="wheel-window"><div class="strip">' + photo(w[1][first[i]][1], true) + '</div></div><span>' + w[1][first[i]][0] + '</span></div>';
      }).join('') + '</div></div></section>';
  }

  function startDinner(calm) {
    var root = document.getElementById('dinner');
    if (!root) return;
    var btn = root.querySelector('#again'), line = root.querySelector('.dinner-line');
    var reels = [].slice.call(root.querySelectorAll('.wheel')), now = first.slice(), ready;
    var net = navigator.connection || {};
    /* Very limited phones, data saver and reduced motion get a plain swap, with no spinning */
    var plain = calm || net.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 1);

    /* Fetch the wheel's photos just before they're needed, and only once */
    function load() {
      return ready || (ready = Promise.all([].concat.apply([], wheel.map(function (w) {
        return w[1].map(function (f) {
          return new Promise(function (done) { var i = new Image(); i.onload = i.onerror = done; i.src = PHOTOS + f[1] + '.webp'; });
        });
      }))));
    }
    if (!plain && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '300px' });
      io.observe(root);
    }

    function settle(i) {
      var f = wheel[i][1][now[i]], strip = reels[i].querySelector('.strip');
      strip.style.transition = 'none';
      strip.style.transform = '';
      strip.classList.remove('moving');
      strip.innerHTML = photo(f[1]);
      reels[i].querySelector('span').textContent = f[0];
    }
    function spin(i, from) {
      return new Promise(function (done) {
        var foods = wheel[i][1], strip = reels[i].querySelector('.strip'), files = [], over = false, steps = 5 + i;
        /* A short strip: where we are, a few going past, and where we stop */
        for (var k = 0; k < steps; k++) files.push(foods[(from + k) % foods.length][1]);
        files.push(foods[now[i]][1]);
        strip.innerHTML = files.map(function (f) { return photo(f); }).join('');
        strip.classList.add('moving');
        strip.style.transition = 'none';
        strip.style.transform = 'translate3d(0,0,0)';
        reels[i].querySelector('span').textContent = ' ';
        strip.offsetHeight; /* start from the top before moving */
        var time = 900 + i * 350;
        strip.style.transition = 'transform ' + time + 'ms cubic-bezier(.2,.75,.25,1)';
        strip.style.transform = 'translate3d(0,' + -(steps * 100 / (steps + 1)) + '%,0)';
        function stop() { if (over) return; over = true; settle(i); done(); }
        strip.addEventListener('transitionend', stop, { once: true });
        setTimeout(stop, time + 250);
      });
    }

    btn.addEventListener('click', function () {
      if (btn.getAttribute('aria-disabled') === 'true') return;
      var from = now.slice();
      now = now.map(function (n, i) { var c = wheel[i][1].length; return (n + 1 + Math.floor(Math.random() * (c - 1))) % c; });
      if (plain) { reels.forEach(function (r, i) { settle(i); }); line.textContent = sentence(now); return; }
      btn.setAttribute('aria-disabled', 'true');
      /* On a slow connection, don't wait more than a second and a half for photos */
      Promise.race([load(), new Promise(function (r) { setTimeout(r, 1500); })])
        .then(function () { return Promise.all(reels.map(function (r, i) { return spin(i, from[i]); })); })
        .then(function () { line.textContent = sentence(now); btn.removeAttribute('aria-disabled'); });
    });
  }

  window.Kitchen = {
    html: function (price) { return plan(price) + dinner(); },
    start: function (calm) { startPlan(calm); startDinner(calm); }
  };
})();

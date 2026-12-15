/* Header, footer, basket and every public page. */
(function () {
  'use strict';
  var esc = U.esc, money = U.money, S = DB.state.settings;
  var page = document.body.dataset.page;
  var main = document.getElementById('main');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Accent colour chosen in the admin area */
  var accents = { coral: ['#EA6A6A', '#23191D'], teal: ['#2F7F77', '#FFFFFF'], berry: ['#8E3557', '#FFFFFF'], mustard: ['#E3A93C', '#23191D'] };
  var accent = accents[S.accent] || accents.coral;
  document.documentElement.style.setProperty('--accent', accent[0]);
  document.documentElement.style.setProperty('--on-accent', accent[1]);

  /* ---------- Shared pieces ---------- */
  var wordmark = '<a class="wordmark" href="index.html" aria-label="Budget Eat by Jo, home">Budget eat by <span>Jo</span></a>';

  function header() {
    var user = DB.user();
    var links = [['shop.html', 'Shop', 'shop product'], ['about.html', "Jo's story", 'about'], ['notes.html', 'Kitchen notes', 'notes note'], ['help.html', 'Help', 'help']];
    var nav = links.map(function (l) {
      return '<a href="' + l[0] + '"' + (l[2].split(' ').indexOf(page) > -1 ? ' aria-current="page"' : '') + '>' + l[1] + '</a>';
    }).join('');
    var acct = user
      ? (user.role === 'admin' ? '<a href="admin.html">Admin</a>' : '<a href="account.html">My orders</a>') + '<button type="button" class="linkish" data-signout>Sign out</button>'
      : '<a href="login.html">Sign in</a>';
    document.body.insertAdjacentHTML('afterbegin',
      '<a class="skip" href="#main">Skip to content</a>' +
      '<p class="demo-strip">This is a demo. No real orders, payments or accounts.</p>' +
      (S.announcement ? '<p class="announce">' + esc(S.announcement) + '</p>' : '') +
      '<header class="site-header"><div class="wrap">' + wordmark +
      '<button type="button" class="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>' +
      '<nav id="nav" aria-label="Main">' + nav + '<span class="nav-acct">' + acct + '</span></nav>' +
      '<button type="button" class="basket-btn" data-open-cart>Basket <b data-count></b></button></div></header>');
    var menu = $('.menu-btn');
    menu.addEventListener('click', function () {
      var open = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', open);
      menu.textContent = open ? 'Close' : 'Menu';
      $('#nav').classList.toggle('open', open);
    });
  }

  function footer() {
    document.body.insertAdjacentHTML('beforeend',
      '<footer class="site-footer"><div class="wrap">' +
      '<div>' + wordmark + '<p>Simple, affordable meal plans and shopping lists for South African families.</p></div>' +
      '<nav aria-label="Footer"><a href="shop.html">Shop</a><a href="about.html">Jo\'s story</a><a href="notes.html">Kitchen notes</a><a href="account.html">My orders</a></nav>' +
      '<nav aria-label="Help"><a href="help.html#downloads">Downloads</a><a href="help.html#refunds">Refunds</a><a href="help.html#privacy">Privacy</a><a href="help.html#contact">Contact</a></nav>' +
      '<nav aria-label="Social"><a href="https://www.instagram.com/budget.eat.by.jo/" target="_blank" rel="noopener">Instagram</a><a href="mailto:budgeteatbyjo@gmail.com">budgeteatbyjo@gmail.com</a></nav>' +
      '</div></footer>' +
      '<dialog class="cart" aria-labelledby="cart-title"><div data-cart></div></dialog><div class="toast" role="status"></div>');
  }

  var toastTimer;
  function toast(msg) {
    var t = $('.toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 3600);
  }
  window.toast = toast;

  function drawCart() {
    var items = DB.cart(), count = $('[data-count]'), box = $('[data-cart]');
    count.textContent = items.length;
    count.hidden = !items.length;
    var both = items.some(function (p) { return p.id === 'combo-deal'; }) && items.some(function (p) { return p.id === 'meal-plan-matrix'; });
    box.innerHTML = '<div class="cart-head"><h2 id="cart-title">Your basket</h2><button type="button" class="linkish" data-close-cart>Close</button></div>' +
      (items.length
        ? '<ul class="cart-items">' + items.map(function (p) {
            return '<li><img src="' + U.img(p.image) + '" alt="" width="84" height="84"><div><strong>' + esc(p.name) + '</strong><span>' + money(p.price) + '</span><button type="button" class="linkish" data-remove="' + esc(p.id) + '">Remove</button></div></li>';
          }).join('') + '</ul>' +
          (both ? '<p class="cart-hint">The Combo Deal already includes the Meal Plan Matrix, so you only need one of these.</p>' : '') +
          '<div class="cart-foot"><p><span>Total</span><strong>' + money(DB.cartTotal()) + '</strong></p><a class="btn" href="checkout.html">Check out</a><small>Digital downloads. Nothing to deliver.</small></div>'
        : '<div class="empty"><p>Nothing in here yet.</p><a class="btn" href="shop.html">See the meal plans</a></div>');
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-add],[data-remove],[data-open-cart],[data-close-cart],[data-signout],[data-shot]');
    var cart = $('dialog.cart');
    if (e.target === cart) return cart.close();
    if (!t) return;
    if (t.hasAttribute('data-shot')) {
      /* Lets the picture glide from the shop to the product page */
      $$('.shot').forEach(function (i) { i.style.viewTransitionName = ''; });
      var pic = $('.shot', t); if (pic) pic.style.viewTransitionName = 'product-shot';
      return;
    }
    if (t.dataset.add) { DB.addToCart(t.dataset.add); drawCart(); cart.showModal(); $('[data-count]').classList.add('bump'); setTimeout(function () { $('[data-count]').classList.remove('bump'); }, 500); }
    else if (t.dataset.remove) { DB.removeFromCart(t.dataset.remove); drawCart(); if (page === 'checkout') pages.checkout(); }
    else if (t.hasAttribute('data-open-cart')) { drawCart(); cart.showModal(); }
    else if (t.hasAttribute('data-close-cart')) cart.close();
    else if (t.hasAttribute('data-signout')) { DB.signOut(); location.href = 'index.html'; }
  });

  function priceHtml(p) {
    return '<span class="price">' + money(p.price) + (p.was > p.price ? ' <s><span class="sr">was </span>' + money(p.was) + '</s>' : '') + '</span>';
  }
  function productCard(p) {
    return '<article class="product rise"><a href="product.html?id=' + encodeURIComponent(p.id) + '" data-shot>' +
      '<div class="shot-box"><img class="shot" src="' + U.img(p.image) + '" alt="" width="600" height="600" loading="lazy"></div>' +
      '<h3>' + esc(p.name) + '</h3></a><p>' + esc(p.short) + '</p>' +
      '<div class="product-buy">' + priceHtml(p) + '<button type="button" class="btn small" data-add="' + esc(p.id) + '" aria-label="Add ' + esc(p.name) + ' to basket">Add to basket</button></div></article>';
  }
  function noteCard(p) {
    return '<article class="note rise"><a href="note.html?id=' + encodeURIComponent(p.id) + '"><img src="' + U.img(p.image) + '" alt="" loading="lazy" width="600" height="400"><h3>' + esc(p.title) + '</h3></a><p>' + esc(p.excerpt) + '</p><time datetime="' + esc(p.date) + '">' + U.date(p.date) + '</time></article>';
  }
  function notFound(text, href, label) {
    main.innerHTML = '<section class="wrap page-head"><h1>' + text + '</h1><p><a class="btn" href="' + href + '">' + label + '</a></p></section>';
  }

  /* ---------- Home sections ---------- */
  var week = [
    ['Mon', 'Tuna mayo sandwich', 'Spaghetti and mince'],
    ['Tue', 'Mince and cheese toasted sandwich', 'Chicken pasta with veggies of your choice'],
    ['Wed', 'Chicken wraps', 'Hake, rice and vegetables'],
    ['Thu', 'Leftovers from Wednesday', 'Schnitzel, chips and salad'],
    ['Fri', 'Noodle and schnitzel salad', 'Homemade burgers']
  ];
  function planner() {
    return '<section class="planner-section"><div class="wrap"><div class="planner-intro"><h2>Tonight\'s dinner is already tomorrow\'s lunch</h2><p>This is week one, straight from the plan. Follow the lines: the mince from Monday goes into Tuesday\'s toasted sandwiches, and it carries on like that all week. You buy less and you throw away less.</p></div>' +
      '<div class="planner" id="planner"><svg aria-hidden="true"></svg><span class="week-dot">Week 1</span>' +
      '<b class="row-name r-lunch">Lunch</b><b class="row-name r-dinner">Dinner</b>' +
      week.map(function (d, i) {
        return '<div class="day" style="--d:' + (i + 2) + '">' + d[0] + '</div><div class="cell lunch" style="--d:' + (i + 2) + '"><span>' + d[1] + '</span></div><div class="cell dinner" style="--d:' + (i + 2) + '"><span>' + d[2] + '</span></div>';
      }).join('') + '</div></div></section>';
  }
  function startPlanner() {
    var box = $('#planner'); if (!box) return;
    var svg = $('svg', box), lunch = $$('.lunch', box), dinner = $$('.dinner', box), paths = [];
    function draw() {
      var b = box.getBoundingClientRect(), stacked = innerWidth < 800;
      svg.setAttribute('viewBox', '0 0 ' + b.width + ' ' + b.height);
      svg.innerHTML = '';
      paths = dinner.slice(0, 4).map(function (d, i) {
        var a = d.getBoundingClientRect(), z = lunch[i + 1].getBoundingClientRect();
        var x1 = a.left - b.left + a.width / 2, x2 = z.left - b.left + z.width / 2;
        var y1 = (stacked ? a.bottom : a.top) - b.top, y2 = (stacked ? z.top : z.bottom) - b.top, m = (y1 + y2) / 2;
        var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', 'M' + x1 + ' ' + y1 + ' C' + x1 + ' ' + m + ' ' + x2 + ' ' + m + ' ' + x2 + ' ' + y2);
        p.setAttribute('pathLength', '1');
        svg.appendChild(p);
        return p;
      });
      tick();
    }
    var queued = false;
    function tick() {
      queued = false;
      var r = box.getBoundingClientRect();
      var p = calm ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.82 - r.top) / (Math.min(r.height, innerHeight) * 0.9)));
      var step = p * 10; /* lunch, dinner, line, next lunch ... */
      lunch.forEach(function (c, i) { c.classList.toggle('on', step >= i * 2 + 0.2); });
      dinner.forEach(function (c, i) { c.classList.toggle('on', step >= i * 2 + 0.9); });
      paths.forEach(function (l, i) { l.style.strokeDashoffset = 1 - Math.min(1, Math.max(0, step - (i * 2 + 1.1))); });
    }
    addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(tick); } }, { passive: true });
    addEventListener('resize', draw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    draw();
  }

  var mix = [
    ['Protein', ['Beef mince', 'Chicken pieces', 'Pork chops', 'Hake', 'Russian sausage', 'Chicken breasts']],
    ['Starch', ['rice', 'pasta', 'noodles', 'potatoes', 'wraps']],
    ['Veg', ['sweetcorn', 'peas', 'carrots', 'green beans', 'butternut']]
  ];
  function mixer() {
    return '<section class="mixer"><div class="wrap"><div><h2>What\'s for dinner?</h2><p>One protein, one starch, one veg. That\'s the matrix. Give it a spin and see how quickly dinner gets decided.</p><button type="button" class="btn" id="spin">Decide for me</button><p class="mix-result" role="status"></p></div>' +
      '<div class="reels" aria-hidden="true">' + mix.map(function (m) {
        var list = m[1].concat(m[1], m[1]);
        return '<div class="reel"><b>' + m[0] + '</b><div class="reel-window"><ul>' + list.map(function (x) { return '<li>' + x.charAt(0).toUpperCase() + x.slice(1) + '</li>'; }).join('') + '</ul></div></div>';
      }).join('') + '</div></div></section>';
  }
  function startMixer() {
    var btn = $('#spin'); if (!btn) return;
    var lists = $$('.reel ul'), now = [0, 0, 0];
    btn.addEventListener('click', function () {
      btn.disabled = true;
      var picks = mix.map(function (m, i) {
        var n = m[1].length, pick = (now[i] + 1 + Math.floor(Math.random() * (n - 1))) % n;
        lists[i].style.transition = 'none';
        lists[i].style.transform = 'translateY(calc(var(--row) * ' + -now[i] + '))';
        lists[i].offsetHeight; /* settle before animating */
        lists[i].style.transition = calm ? 'none' : 'transform ' + (0.9 + i * 0.35) + 's cubic-bezier(.15,.8,.2,1)';
        lists[i].style.transform = 'translateY(calc(var(--row) * ' + -(pick + n * 2) + '))';
        now[i] = pick;
        return m[1][pick];
      });
      setTimeout(function () {
        $('.mix-result').textContent = picks[0] + ' with ' + picks[1] + ' and ' + picks[2] + '. Sorted.';
        btn.textContent = 'Try another one';
        btn.disabled = false;
      }, calm ? 0 : 1650);
    });
  }

  function slip() {
    var p = DB.product('meal-plan-matrix');
    if (!p || !p.visible) return '';
    var lines = [['Meal Plan Matrix guide', 'How to mix and match so there is less waste and less thinking', 249], ['4-week meal plan', 'Fully filled in. Open it and you are done', 99], ['Weekly shopping list', 'Take it to the shop, buy what is on it', 49], ['Recipe book', '20+ quick dinners from everyday ingredients', 99]];
    return '<section class="inside"><div class="wrap"><div class="inside-copy"><h2>Everything you get for ' + money(p.price) + '</h2><p>It tells you what to cook, what to buy, and how to make the same ingredients stretch across the week without eating the same thing twice.</p><img src="assets/img/pages-spread.jpg" alt="Pages from the meal plan shown on tablets: the weekly planner, shopping tips, a stir-fry recipe and the covers" loading="lazy" width="1500" height="1241"></div>' +
      '<div class="slip-slot"><div class="slip"><p class="slip-name">Budget eat by Jo</p><ul>' + lines.map(function (l) { return '<li><span>' + l[0] + '<small>' + l[1] + '</small></span><b>' + money(l[2]) + '</b></li>'; }).join('') + '</ul>' +
      '<p class="slip-row"><span>Worth</span><span>R496</span></p><p class="slip-row total"><span>You pay</span><span>' + money(p.price) + '</span></p><button type="button" class="btn" data-add="' + esc(p.id) + '">Add to basket</button><p class="slip-foot">Once off. Yours to keep.</p></div></div></div></section>';
  }

  function instagramSection() {
    var posts = DB.state.instagram;
    if (!S.showInstagram || !posts.length) return '';
    return '<section class="insta"><div class="wrap"><div class="row-head"><h2>From Jo\'s Instagram</h2><a href="https://www.instagram.com/budget.eat.by.jo/" target="_blank" rel="noopener">Follow @budget.eat.by.jo</a></div><div class="insta-row">' +
      posts.map(function (link, i) {
        var clean = U.instagram(link);
        return clean ? '<iframe src="' + clean + 'embed/" title="Instagram post ' + (i + 1) + ' by Budget Eat by Jo" loading="lazy" scrolling="no" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>' : '';
      }).join('') + '</div></div></section>';
  }

  /* ---------- Pages ---------- */
  var pages = {
    home: function () {
      var custom = S.heroImage !== 'assets/img/jo-hero.jpg';
      var notes = DB.publishedPosts().slice(0, 3);
      var lead = DB.product('meal-plan-matrix');
      main.innerHTML =
        '<section class="hero' + (custom ? ' custom' : '') + '"><div class="wrap"><div class="hero-copy"><h1>' + esc(S.heroTitle) + '</h1><p>' + esc(S.heroText) + '</p><a class="btn big" href="shop.html">' + esc(S.heroButton) + '</a><p class="hero-note">Instant download. Use it tonight.</p></div>' +
        '<div class="hero-pic"><img src="' + U.img(S.heroImage) + '" alt="Jo holding a stack of glass containers filled with corn, carrots and baby marrows" width="838" height="1008">' +
        (lead && lead.visible ? '<a class="sticker" href="product.html?id=meal-plan-matrix"><span>4 weeks of dinners</span><b>' + money(lead.price) + '</b></a>' : '') + '</div></div></section>' +
        '<section class="five"><div class="wrap"><p class="clock" aria-hidden="true">17:00</p><div><h2>You\'ve just walked in the door and the kids are hungry</h2><p>There\'s stuff in the fridge but nothing that goes together, and you\'re standing there completely blank.</p><p class="five-turn"><mark>You\'re not disorganised.</mark> <mark>You\'re not a bad mom.</mark> <mark>You just don\'t have a system.</mark></p></div></div></section>' +
        planner() + mixer() + slip() +
        '<section class="shop-row"><div class="wrap"><div class="row-head"><h2>Pick your plan</h2><a href="shop.html">Go to the shop</a></div><div class="products">' + DB.visibleProducts().slice(0, 3).map(productCard).join('') + '</div></div></section>' +
        '<section class="story"><div class="wrap"><img class="rise" src="' + U.img(S.storyImage) + '" alt="Jo in a coral striped shirt, smiling" loading="lazy" width="851" height="608"><div><h2>' + esc(S.storyTitle) + '</h2>' + U.paragraphs(S.storyText.split(/\n{2,}/).slice(0, 2).join('\n\n')) + '<a href="about.html">Read the whole story</a></div></div></section>' +
        (S.showReviews ? '<section class="reviews"><div class="wrap"><h2>Trusted by 800+ South African families</h2><div class="review-list">' +
          '<blockquote class="rise"><p>Just bought your meal plan matrix and LOVE it</p><footer>Julie, verified buyer</footer></blockquote>' +
          '<blockquote class="rise" lang="af"><p>Wil net van my kant af vir jou BAIE dankie sê vir die uitstekende Meal Plan Matrix wat jy gestuur het. Word opreg waardeer.</p><footer lang="en">Verified buyer</footer></blockquote>' +
          '<blockquote class="rise" lang="af"><p>Sjoe baie dankie! Ek dink jy het \'n fantastiese plan beet om dinge eenvoudiger te maak in die kombuis.</p><footer lang="en">Verified buyer</footer></blockquote></div></div></section>' : '') +
        instagramSection() +
        (S.showNotes && notes.length ? '<section class="notes-row"><div class="wrap"><div class="row-head"><h2>Kitchen notes</h2><a href="notes.html">Read them all</a></div><div class="notes">' + notes.map(noteCard).join('') + '</div></div></section>' : '') +
        '<section class="promise"><div class="wrap"><h2>Try it tonight. If it\'s not worth every rand, email me.</h2><p>Use the shopping list for your next shop and cook one dinner from the plan. If you don\'t feel it was worth it, I\'ll refund you. No forms, no questions.</p><p class="signed">Jo</p><a class="btn big" href="shop.html">Choose your plan</a></div></section>';
      startPlanner(); startMixer();
    },

    shop: function () {
      var list = DB.visibleProducts();
      main.innerHTML = '<section class="shop-head"><div class="wrap"><h1>Pick a plan, download it, cook tonight</h1><p>Every product is a digital download. Open it on your phone or print it for the fridge.</p></div></section>' +
        '<section class="shop-shelf"><div class="wrap products">' + (list.map(productCard).join('') || '<p>New plans are on the way.</p>') + '</div></section>' +
        '<section class="steps"><div class="wrap"><h2>How it works</h2><ol><li><h3>Download</h3><p>You get everything instantly. Save it, print it, or keep it on your phone.</p></li><li><h3>Shop</h3><p>Your shopping list is already done. Buy what\'s on it and nothing extra.</p></li><li><h3>Cook and relax</h3><p>Every dinner is decided, and work-night meals take 45 minutes or less.</p></li></ol></div></section>';
    },

    product: function () {
      var p = DB.product(U.param('id'));
      if (!p || !p.visible) return notFound("We can't find that product", 'shop.html', 'Back to the shop');
      document.title = p.name + ' | Budget Eat by Jo';
      var others = DB.visibleProducts().filter(function (x) { return x.id !== p.id; }).slice(0, 2);
      main.innerHTML = '<section class="detail"><div class="wrap"><div class="detail-pic"><img class="shot" style="view-transition-name:product-shot" src="' + U.img(p.image) + '" alt="' + esc(p.name) + ' cover" width="1200" height="1200"></div>' +
        '<div class="detail-copy"' + (p.id === 'maaltydplan-matriks' ? ' lang="af"' : '') + '><h1>' + esc(p.name) + '</h1>' + priceHtml(p) + '<button type="button" class="btn big" data-add="' + esc(p.id) + '" lang="en">Add to basket</button><p class="buy-note" lang="en">One payment. Instant download. Lifetime access.</p>' + U.paragraphs(p.body) +
        (p.includes.length ? '<h2 lang="en">Inside you\'ll get</h2><ul class="ticks">' + p.includes.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="detail-help" lang="en"><details><summary>How do I get my download?</summary><p>As soon as your payment goes through you\'ll get a download link by email. It also stays in your account under My orders.</p></details><details><summary>What if it\'s not for me?</summary><p>Email budgeteatbyjo@gmail.com and Jo will refund you. No forms and no questions.</p></details><details><summary>Will anything be posted to me?</summary><p>No. Everything is a digital file you can use on your phone or print at home.</p></details></div></div></div></section>' +
        (others.length ? '<section class="shop-row"><div class="wrap"><h2>Also in the shop</h2><div class="products two">' + others.map(productCard).join('') + '</div></div></section>' : '');
    },

    about: function () {
      main.innerHTML = '<section class="about"><div class="wrap"><img src="' + U.img(S.storyImage) + '" alt="Jo in a coral striped shirt, smiling" width="851" height="608"><div class="about-copy"><h1>' + esc(S.storyTitle) + '</h1>' + U.paragraphs(S.storyText) + '<p>From my plate to yours,</p><p class="signed">Jo</p><a class="btn" href="shop.html">See the meal plans</a></div></div></section>' + instagramSection();
    },

    notes: function () {
      var list = DB.publishedPosts();
      main.innerHTML = '<section class="wrap page-head"><h1>Kitchen notes</h1><p>Short reads on planning, shopping and stretching what you already have.</p></section><section class="wrap notes all">' + (list.map(noteCard).join('') || '<p>The first note is on its way.</p>') + '</section>';
    },

    note: function () {
      var p = DB.post(U.param('id'));
      if (!p || !(p.published || DB.isAdmin())) return notFound("We can't find that note", 'notes.html', 'All kitchen notes');
      document.title = p.title + ' | Budget Eat by Jo';
      main.innerHTML = '<article class="wrap article"><header><h1>' + esc(p.title) + '</h1><time datetime="' + esc(p.date) + '">' + U.date(p.date) + '</time></header><img src="' + U.img(p.image) + '" alt=""><div class="prose">' + U.article(p.body) + '<p><a href="notes.html">More kitchen notes</a></p></div></article>';
    },

    help: function () {
      main.innerHTML = '<section class="wrap page-head"><h1>Help</h1></section><div class="wrap help">' +
        '<section id="downloads"><h2>Downloads</h2><p>Your download link arrives by email right after payment. If you have an account, you can download your plans again at any time under <a href="account.html">My orders</a>.</p></section>' +
        '<section id="refunds"><h2>Refunds</h2><p>Use the shopping list for your next shop and cook one dinner from the plan. If it wasn\'t worth it, email Jo and she\'ll refund you. No forms and no questions.</p></section>' +
        '<section id="privacy"><h2>Privacy and payments</h2><p>Card payments are handled by a registered payment provider. Budget Eat by Jo never sees or stores your card number.</p><p class="todo">Jo\'s full privacy policy and terms go here before the real site opens.</p></section>' +
        '<section id="contact"><h2>Contact</h2><p>Email <a href="mailto:budgeteatbyjo@gmail.com">budgeteatbyjo@gmail.com</a> or message <a href="https://www.instagram.com/budget.eat.by.jo/" target="_blank" rel="noopener">@budget.eat.by.jo</a> on Instagram.</p></section></div>';
    },

    login: function () {
      if (DB.user()) { location.replace(DB.isAdmin() ? 'admin.html' : 'account.html'); return; }
      var joining = U.param('new') === '1';
      main.innerHTML = '<section class="login"><div class="wrap"><div class="login-main"><h1>' + (joining ? 'Create your account' : 'Sign in') + '</h1><p>' + (joining ? 'Keep your plans and orders in one place.' : 'See your orders and download your plans again.') + '</p>' +
        '<button type="button" class="btn line" id="google">Continue with Google</button><p class="or"><span>or use your email</span></p>' +
        '<form id="auth" novalidate>' + (joining ? '<label>Your name<input name="name" autocomplete="off" required maxlength="60"></label>' : '') +
        '<label>Email address<input name="email" type="email" autocomplete="off" required maxlength="120"></label><label>Password<input name="password" type="password" autocomplete="off" aria-describedby="pw-note"></label><p id="pw-note" class="field-note">Leave this empty. The demo never checks or saves passwords, so please don\'t type a real one.</p><p class="error" role="alert"></p><button class="btn">' + (joining ? 'Create account' : 'Sign in') + '</button></form>' +
        '<p class="swap">' + (joining ? 'Already have an account? <a href="login.html">Sign in</a>' : 'New here? <a href="login.html?new=1">Create an account</a>') + '</p></div>' +
        '<aside class="demo-users"><h2>Demo accounts</h2><p>Choose who to sign in as. The site recognises each person\'s role and opens the right area.</p>' + demoButtons() + '</aside></div></section>' +
        '<dialog class="picker" aria-labelledby="pick-title"><h2 id="pick-title">Who is signing in?</h2><p>On the real site Google\'s own sign-in page opens here. For the demo, pick an account.</p>' + demoButtons() + '<button type="button" class="linkish" data-close>Cancel</button></dialog>';
      var dialog = $('.picker');
      $('#google').addEventListener('click', function () { dialog.showModal(); });
      $('[data-close]', dialog).addEventListener('click', function () { dialog.close(); });
      $$('[data-as]').forEach(function (b) { b.addEventListener('click', function () { enter(DB.signIn(b.dataset.as)); }); });
      $('#auth').addEventListener('submit', function (e) {
        e.preventDefault();
        var f = e.target, err = $('.error', f), email = f.elements.email;
        err.textContent = '';
        if (joining && !f.elements.name.value.trim()) { err.textContent = 'Please enter your name.'; f.elements.name.focus(); return; }
        if (!email.value.trim() || !email.checkValidity()) { err.textContent = 'Please enter a full email address, like name@example.com.'; email.focus(); return; }
        var u = joining ? DB.register(f.elements.name.value, email.value) : DB.signIn(email.value);
        if (!u) { err.textContent = joining ? 'There is already an account for that email. Sign in instead.' : 'No demo account uses that email. Create one, or pick a demo account.'; return; }
        enter(u);
      });
      function enter(u) {
        var next = U.param('next');
        location.href = u.role === 'admin' ? 'admin.html' : (next === 'checkout' ? 'checkout.html' : 'account.html');
      }
    },

    account: function () {
      var u = DB.user();
      if (!u) { location.replace('login.html'); return; }
      var orders = DB.ordersFor(u.email);
      main.innerHTML = '<section class="wrap page-head"><h1>Hello, ' + esc(u.name.split(' ')[0]) + '</h1><p>Signed in as ' + esc(u.email) + '</p></section><section class="wrap orders"><h2>My orders</h2>' +
        (orders.length ? orders.map(function (o) {
          return '<article class="order"><header><strong>' + esc(o.id) + '</strong><span>' + U.date(o.date) + '</span><span>Paid ' + money(o.total) + '</span></header><ul>' + o.items.map(function (i) {
            var p = DB.product(i.id);
            return '<li><img src="' + U.img(p && p.image) + '" alt="" width="72" height="72"><span>' + esc(i.name) + '</span><button type="button" class="btn small line" data-download>Download</button></li>';
          }).join('') + '</ul></article>';
        }).join('') : '<div class="empty"><p>You haven\'t bought anything yet.</p><a class="btn" href="shop.html">See the meal plans</a></div>') + '</section>';
      $$('[data-download]').forEach(function (b) { b.addEventListener('click', function () { toast('On the real site, the PDF downloads here.'); }); });
    },

    checkout: function () {
      var items = DB.cart(), u = DB.user();
      if (!items.length) return notFound('Your basket is empty', 'shop.html', 'See the meal plans');
      main.innerHTML = '<section class="wrap page-head"><h1>Check out</h1></section><section class="wrap checkout"><form id="pay" novalidate><h2>Where should we send it?</h2><label>Email address<input type="email" name="email" required maxlength="120" autocomplete="off" value="' + esc(u ? u.email : '') + '"' + (u ? ' readonly' : '') + '></label><p class="field-note">' + (u ? 'This order will be saved to your account.' : 'Your download link goes here. <a href="login.html?next=checkout">Sign in</a> to save the order to your account.') + '</p><p class="error" role="alert"></p><h2>Payment</h2><p>On the real site, a secure payment page opens next. Card details are entered there and never on this website.</p><button class="btn big">Pay ' + money(DB.cartTotal()) + ' (demo)</button></form>' +
        '<aside class="summary"><h2>Your order</h2><ul>' + items.map(function (p) { return '<li><span>' + esc(p.name) + '</span><b>' + money(p.price) + '</b></li>'; }).join('') + '</ul><p class="slip-row total"><span>Total</span><span>' + money(DB.cartTotal()) + '</span></p></aside></section>';
      $('#pay').addEventListener('submit', function (e) {
        e.preventDefault();
        var email = e.target.elements.email;
        if (!email.value.trim() || !email.checkValidity()) { $('.error', e.target).textContent = 'Please enter a full email address, like name@example.com.'; email.focus(); return; }
        var o = DB.placeOrder(email.value);
        drawCart();
        main.innerHTML = '<section class="thanks"><div class="wrap"><h1>Dinner is sorted</h1><p>Order ' + esc(o.id) + ' is complete. On the real site, the download link would now be on its way to ' + esc(o.email) + '.</p><a class="btn big" href="' + (u ? (u.role === 'admin' ? 'admin.html#orders' : 'account.html') : 'shop.html') + '">' + (u ? 'View the order' : 'Back to the shop') + '</a></div></section>';
        scrollTo(0, 0); main.focus();
      });
    },

    missing: function () { notFound("That page isn't on the menu", 'index.html', 'Go to the home page'); },
    admin: function () { window.startAdmin(main, { $: $, $$: $$, toast: toast, accents: accents }); }
  };

  function demoButtons() {
    return '<div class="demo-btns"><button type="button" data-as="jo@demo.test"><b>Jo</b><span>Administrator. Opens the admin area.</span></button><button type="button" data-as="customer@demo.test"><b>A customer</b><span>Sees only their own orders.</span></button><button type="button" data-as="emergency@demo.test"><b>Emergency admin</b><span>Break glass account, for when Jo is locked out.</span></button></div>';
  }

  header(); footer(); drawCart();
  pages[page]();

  /* Things rise into place as you reach them. They stay visible without motion support. */
  if (!calm && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (seen) {
      seen.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    $$('.rise:not(.shop-shelf .rise), .slip-slot, .five-turn').forEach(function (el, i) { el.classList.add('wait'); el.style.setProperty('--i', i % 3); io.observe(el); });
  }
  if (location.hash && page !== 'admin') { var target = document.getElementById(location.hash.slice(1)); if (target) target.scrollIntoView(); }
})();

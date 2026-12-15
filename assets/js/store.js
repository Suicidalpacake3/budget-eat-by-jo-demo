/* Demo data layer.
   Everything here lives in the visitor's own browser (localStorage).
   It stands in for the real server, database and login system, and it is
   NOT a security model. The live site must do all of this on the server. */
(function () {
  'use strict';

  var KEY = 'budget-eat-demo-v1';
  var SESSION = 'budget-eat-demo-session';
  var CART = 'budget-eat-demo-cart';

  var defaults = {
    settings: {
      announcement: "SA's first budget meal planner",
      heroTitle: 'One system. Every dinner sorted.',
      heroText: 'A 4-week meal plan built for real South African families. Less food waste, one shopping trip, and dinner decided before the panic sets in.',
      heroButton: 'Get the meal plan',
      heroImage: 'assets/img/jo-hero.jpg',
      storyTitle: "Hi, I'm Jo",
      storyText: "I'm a wife, a mom of two and a full-time working woman who needed dinner to feel manageable, not creative.\n\nBudget Eat by Jo started in 2025, during one of the hardest stretches of our family's life. Money was tight, time was tight, and I had to figure out how to feed my family well without the panic and the waste.\n\nThe Meal Plan Matrix came out of that. Not from a cookbook or a course. It came from my own kitchen, my own budget and, honestly, from watching my mom do it for years without ever calling it a system. I just gave it a name.\n\nThis isn't about eating less or spending less on things you love. It's about having a plan so the kitchen doesn't run you.",
      storyImage: 'assets/img/jo-portrait.jpg',
      accent: 'coral',
      showReviews: true,
      showInstagram: true,
      showNotes: true
    },
    products: [
      {
        id: 'meal-plan-matrix', name: 'Budget Meal Plan Matrix', price: 197, was: 299, visible: true,
        image: 'assets/img/product-matrix.jpg',
        short: 'Four weeks of dinners, already decided, with the shopping lists done.',
        body: "Still asking \"what's for dinner?\" every night at 5pm? Dinner shouldn't feel like a daily performance.\n\nThis is not just another recipe book. It's a practical system that helps you plan meals with more ease, use ingredients smarter and make family dinners simpler. Once you learn it, you'll use it forever.",
        includes: ['4 weeks of done-for-you meal plans', 'Ready-made shopping lists', 'Easy family meal ideas', 'A repeatable planning system: protein + starch + veg', 'Tips to reduce waste', 'Budget-friendly guidance throughout']
      },
      {
        id: 'maaltydplan-matriks', name: 'Begroting Meal Plan Matrix (Afrikaans)', price: 197, was: null, visible: true,
        image: 'assets/img/product-afrikaans.jpg',
        short: 'Dieselfde stelsel, in Afrikaans. Vier weke se aandetes, klaar beplan.',
        body: "Vra jy nog elke aand om 5 uur \"wat eet ons vanaand?\" Aandete moet nie elke dag soos 'n optrede voel nie.\n\nDit is nie net nog 'n resepteboek nie. Dit is 'n praktiese stelsel wat jou help om maaltye met meer gemak te beplan, bestanddele slimmer te gebruik en gesinsaandetes eenvoudiger te maak. Sodra jy dit leer ken, gebruik jy dit vir altyd.",
        includes: ["4 weke se klaargemaakte maaltydplanne", 'Kant-en-klaar inkopielyste', 'Maklike gesinsmaaltyd-idees', "'n Herhaalbare stelsel: proteïen + stysel + groente", 'Wenke om vermorsing te verminder', 'Begrotingsvriendelike leiding deurgaans']
      },
      {
        id: 'combo-deal', name: 'Combo Deal', price: 249, was: null, visible: true,
        image: 'assets/img/product-combo.jpg',
        short: 'The Meal Plan Matrix and Lunchbox Simplified together.',
        body: "It's not just dinner that brings the 5pm panic. It's lunchboxes the next morning too. Why solve one when you can solve both?\n\nGet both digital products in one bundle and make meals feel easier all week long, with no more starting from scratch.",
        includes: ['The full Meal Plan Matrix', '4 weeks of meal plans and shopping lists', 'Lunchbox Simplified recipe book', 'Snack ideas and freezer-friendly options', 'Help for quick mornings']
      }
    ],
    posts: [
      {
        id: 'cook-once-eat-twice', title: 'Cook once, eat twice', date: '2026-12-10', published: true, sample: true,
        image: 'assets/img/planner-sheet.jpg',
        excerpt: "Tomorrow's lunch is the easiest place to save money, because you already paid for it tonight.",
        body: "Look at week one of the Meal Plan Matrix and you'll see the same ingredients turn up again the next day, dressed as something else.\n\n## How it works\n\nMonday is spaghetti and mince. Keep a cup of the mince back and it becomes Tuesday's toasted sandwiches. Wednesday's hake and rice goes straight into Thursday's lunch. Nobody feels like they're eating leftovers.\n\n## Try it this week\n\n- Cook a little more protein than you need\n- Put tomorrow's portion away before you dish up\n- Decide what it becomes before you go to bed"
      },
      {
        id: 'protein-starch-veg', title: 'Protein, starch, veg. That is the whole trick', date: '2026-12-03', published: true, sample: true,
        image: 'assets/img/jo-hero.jpg',
        excerpt: 'You do not need new recipes every week. You need three short lists and a plan.',
        body: "Most family dinners are the same three things in a different order. Once you see that, planning gets a lot quicker.\n\n## Make three lists\n\n- Proteins your family will actually eat\n- Starches you already have in the cupboard\n- Vegetables that are affordable right now\n\nPick one from each and you have a dinner. Do it five times and the work week is sorted."
      },
      {
        id: 'before-you-go-to-the-shop', title: 'Five minutes before you go to the shop', date: '2026-11-26', published: true, sample: true,
        image: 'assets/img/jo-portrait.jpg',
        excerpt: 'A list built from a plan beats chasing every special.',
        body: "Specials only save you money if you were going to use the food anyway.\n\n## Before you leave\n\n- Check the fridge, freezer and cupboard first\n- Write down the dinners, then the ingredients\n- Cross off what you already have\n- Buy what's left on the list, and go home"
      }
    ],
    instagram: [
      'https://www.instagram.com/reel/DfNIqapMcG-/',
      'https://www.instagram.com/reel/DgF_5VroZR5/',
      'https://www.instagram.com/reel/Deoiazqo6aZ/'
    ],
    users: [
      { email: 'jo@demo.test', name: 'Jo-Mari', role: 'admin' },
      { email: 'emergency@demo.test', name: 'Emergency access', role: 'admin', emergency: true },
      { email: 'customer@demo.test', name: 'Sample Customer', role: 'customer' }
    ],
    orders: [
      { id: 'BEJ-1042', email: 'customer@demo.test', date: '2026-12-08', total: 249, items: [{ id: 'combo-deal', name: 'Combo Deal', price: 249 }] },
      { id: 'BEJ-1041', email: 'customer@demo.test', date: '2026-10-19', total: 197, items: [{ id: 'meal-plan-matrix', name: 'Budget Meal Plan Matrix', price: 197 }] }
    ]
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function read(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  var state = Object.assign(clone(defaults), read(KEY, {}));

  var DB = {
    state: state,
    /* Runs a change and rolls it back if the browser has no room to save it. */
    update: function (change) {
      var before = clone(state);
      change(state);
      if (write(KEY, state)) return true;
      Object.assign(state, before);
      return false;
    },
    reset: function () {
      [KEY, SESSION, CART].forEach(function (k) { localStorage.removeItem(k); });
    },
    product: function (id) { return state.products.find(function (p) { return p.id === id; }); },
    visibleProducts: function () { return state.products.filter(function (p) { return p.visible; }); },
    post: function (id) { return state.posts.find(function (p) { return p.id === id; }); },
    publishedPosts: function () {
      return state.posts.filter(function (p) { return p.published; })
        .sort(function (a, b) { return b.date.localeCompare(a.date); });
    },

    /* Sign-in (pretend) */
    findUser: function (email) {
      email = String(email || '').trim().toLowerCase();
      return state.users.find(function (u) { return u.email === email; });
    },
    user: function () { return DB.findUser(read(SESSION, '')) || null; },
    isAdmin: function () { var u = DB.user(); return !!u && u.role === 'admin'; },
    signIn: function (email) {
      var u = DB.findUser(email);
      if (u) write(SESSION, u.email);
      return u || null;
    },
    signOut: function () { localStorage.removeItem(SESSION); },
    register: function (name, email) {
      email = email.trim().toLowerCase();
      if (DB.findUser(email)) return null;
      /* New accounts are always customers. Nobody can sign up as an admin. */
      DB.update(function (s) { s.users.push({ email: email, name: name.trim(), role: 'customer' }); });
      return DB.signIn(email);
    },

    /* Basket: digital products, so one of each is enough */
    cart: function () {
      return read(CART, []).map(DB.product).filter(function (p) { return p && p.visible; });
    },
    addToCart: function (id) {
      var ids = read(CART, []);
      if (ids.indexOf(id) < 0) ids.push(id);
      write(CART, ids);
    },
    removeFromCart: function (id) { write(CART, read(CART, []).filter(function (x) { return x !== id; })); },
    clearCart: function () { write(CART, []); },
    cartTotal: function () { return DB.cart().reduce(function (t, p) { return t + p.price; }, 0); },
    placeOrder: function (email) {
      var items = DB.cart().map(function (p) { return { id: p.id, name: p.name, price: p.price }; });
      if (!items.length) return null;
      var next = state.orders.reduce(function (n, o) { return Math.max(n, +o.id.slice(4)); }, 1040) + 1;
      var order = { id: 'BEJ-' + next, email: email.trim().toLowerCase(), date: new Date().toISOString().slice(0, 10), total: DB.cartTotal(), items: items };
      DB.update(function (s) { s.orders.unshift(order); });
      DB.clearCart();
      return order;
    },
    ordersFor: function (email) { return state.orders.filter(function (o) { return o.email === email; }); }
  };

  /* Helpers */
  var U = {
    esc: function (s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    },
    money: function (n) { return 'R' + (n % 1 ? n.toFixed(2) : String(n)); },
    date: function (d) {
      return new Date(d + 'T12:00:00').toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' });
    },
    /* Only our own pictures or pictures uploaded in the admin area */
    img: function (src) {
      return /^(assets\/img\/[\w.-]+|data:image\/(jpeg|png|webp);base64,[\w+/=]+)$/.test(src || '') ? src : 'assets/img/product-matrix.jpg';
    },
    paragraphs: function (text) {
      return String(text || '').split(/\n{2,}/).map(function (p) { return '<p>' + U.esc(p).replace(/\n/g, '<br>') + '</p>'; }).join('');
    },
    /* "## " makes a heading, "- " makes a list. Everything else is a paragraph. */
    article: function (text) {
      return String(text || '').split(/\n{2,}/).map(function (block) {
        if (block.indexOf('## ') === 0) return '<h2>' + U.esc(block.slice(3)) + '</h2>';
        if (block.indexOf('- ') === 0) {
          return '<ul>' + block.split('\n').map(function (l) { return '<li>' + U.esc(l.replace(/^- /, '')) + '</li>'; }).join('') + '</ul>';
        }
        return '<p>' + U.esc(block).replace(/\n/g, '<br>') + '</p>';
      }).join('');
    },
    /* Accepts a real Instagram post or reel link and returns a clean version, or null */
    instagram: function (link) {
      var m = /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]{5,40})(?:[/?#].*)?$/i.exec(String(link || '').trim());
      return m ? 'https://www.instagram.com/' + m[1].toLowerCase() + '/' + m[2] + '/' : null;
    },
    param: function (name) { return new URLSearchParams(location.search).get(name); }
  };

  window.DB = DB;
  window.U = U;
})();

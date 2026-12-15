/* Admin area (demo). Changes are saved in this browser only. */
window.startAdmin = function (main, kit) {
  'use strict';
  var esc = U.esc, money = U.money, $ = kit.$, $$ = kit.$$, toast = kit.toast;
  if (!DB.isAdmin()) { location.replace('login.html'); return; }
  var me = DB.user(), state = DB.state;
  var tabs = [['products', 'Products'], ['design', 'Site design'], ['posts', 'Kitchen notes'], ['instagram', 'Instagram'], ['orders', 'Orders'], ['access', 'Who can sign in']];

  function save(change, done) {
    if (DB.update(change)) { toast(done); return true; }
    toast('That picture is too big for the demo to save. Try a smaller one.');
    return false;
  }
  function pictureField(current, label) {
    return '<div class="picture"><img src="' + U.img(current) + '" alt=""><label>' + label + '<input type="file" accept="image/jpeg,image/png,image/webp"></label><input type="hidden" name="image" value="' + esc(U.img(current)) + '"></div>';
  }
  /* Shrinks an uploaded picture so it loads fast, then previews it */
  function watchPictures(root) {
    $$('.picture input[type=file]', root).forEach(function (input) {
      input.addEventListener('change', function () {
        var file = input.files[0], box = input.closest('.picture');
        if (!file) return;
        if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { toast('Please choose a JPG, PNG or WebP picture.'); input.value = ''; return; }
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function () {
          var k = Math.min(1, 1200 / Math.max(img.width, img.height)), c = document.createElement('canvas');
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
          var data = c.toDataURL('image/jpeg', 0.8);
          $('img', box).src = data; $('input[type=hidden]', box).value = data; URL.revokeObjectURL(url);
        };
        img.onerror = function () { toast("We couldn't open that picture."); URL.revokeObjectURL(url); };
        img.src = url;
      });
    });
  }
  function newId(title, list) {
    var base = title.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'item', id = base, n = 2;
    while (list.some(function (x) { return x.id === id; })) id = base + '-' + n++;
    return id;
  }
  function check(name, on, label) { return '<label class="switch"><input type="checkbox" name="' + name + '"' + (on ? ' checked' : '') + '><span>' + label + '</span></label>'; }

  /* Edit window used for products and notes */
  function editor(title, fields, onSave) {
    var d = document.createElement('dialog');
    d.className = 'editor'; d.setAttribute('aria-label', title);
    d.innerHTML = '<form novalidate><h2>' + esc(title) + '</h2>' + fields + '<p class="error" role="alert"></p><div class="actions"><button class="btn">Save</button><button type="button" class="btn line" data-cancel>Cancel</button></div></form>';
    document.body.appendChild(d);
    watchPictures(d);
    $('[data-cancel]', d).addEventListener('click', function () { d.close(); });
    d.addEventListener('close', function () { d.remove(); });
    $('form', d).addEventListener('submit', function (e) {
      e.preventDefault();
      var problem = onSave(e.target.elements);
      if (problem) $('.error', d).textContent = problem; else d.close();
    });
    d.showModal();
  }
  function confirmBox(text, label, yes) {
    var d = document.createElement('dialog');
    d.className = 'picker';
    d.innerHTML = '<h2>' + esc(text) + '</h2><div class="actions"><button type="button" class="btn" data-yes>' + esc(label) + '</button><button type="button" class="btn line" data-no>Keep it</button></div>';
    document.body.appendChild(d);
    $('[data-no]', d).addEventListener('click', function () { d.close(); });
    $('[data-yes]', d).addEventListener('click', function () { d.close(); yes(); });
    d.addEventListener('close', function () { d.remove(); });
    d.showModal();
  }

  var views = {
    products: function (box) {
      box.innerHTML = '<div class="row-head"><h2>Products</h2><button type="button" class="btn small" data-new>Add a product</button></div><ul class="rows">' + state.products.map(function (p) {
        return '<li><img src="' + U.img(p.image) + '" alt=""><div><strong>' + esc(p.name) + '</strong><span>' + money(p.price) + (p.was ? ', was ' + money(p.was) : '') + (p.visible ? '' : ', hidden from the shop') + '</span></div><button type="button" class="btn small line" data-edit="' + esc(p.id) + '" aria-label="Edit ' + esc(p.name) + '">Edit</button><button type="button" class="linkish" data-del="' + esc(p.id) + '" aria-label="Delete ' + esc(p.name) + '">Delete</button></li>';
      }).join('') + '</ul>';
      function edit(p) {
        var isNew = !p; p = p || { name: '', price: '', was: null, short: '', body: '', includes: [], image: 'assets/img/product-matrix.jpg', visible: true };
        editor(isNew ? 'New product' : 'Edit product',
          pictureField(p.image, 'Change picture') + '<label>Name<input name="title" maxlength="80" value="' + esc(p.name) + '"></label>' +
          '<div class="two-up"><label>Price in rand<input name="price" inputmode="decimal" value="' + esc(p.price) + '"></label><label>Old price (optional)<input name="was" inputmode="decimal" value="' + esc(p.was || '') + '"></label></div>' +
          '<label>Short description<input name="short" maxlength="160" value="' + esc(p.short) + '"></label><label>Full description<textarea name="body" rows="6">' + esc(p.body) + '</textarea></label>' +
          '<label>What\'s included, one per line<textarea name="includes" rows="5">' + esc(p.includes.join('\n')) + '</textarea></label>' + check('visible', p.visible, 'Show in the shop'),
          function (f) {
            var num = function (v) { v = v.trim().replace(/^R\s*/i, '').replace(',', '.'); return /^\d{1,6}(\.\d{1,2})?$/.test(v) ? +v : NaN; };
            var price = num(f.price.value), was = f.was.value.trim() ? num(f.was.value) : null;
            if (!f.title.value.trim()) return 'Please give the product a name.';
            if (!(price > 0)) return 'Please enter a price, like 197 or 197.50.';
            if (was !== null && !(was > price)) return 'The old price must be higher than the new price. Leave it empty if there is no special.';
            var next = { name: f.title.value.trim(), price: price, was: was, short: f.short.value.trim(), body: f.body.value.trim(), includes: f.includes.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean), image: f.image.value, visible: f.visible.checked };
            var ok = save(function (s) {
              if (isNew) { next.id = newId(next.name, s.products); s.products.push(next); }
              else Object.assign(s.products.find(function (x) { return x.id === p.id; }), next);
            }, 'Product saved. It\'s live in the shop.');
            if (!ok) return 'Please choose a smaller picture and try again.';
            show('products');
          });
      }
      $('[data-new]', box).addEventListener('click', function () { edit(null); });
      $$('[data-edit]', box).forEach(function (b) { b.addEventListener('click', function () { edit(DB.product(b.dataset.edit)); }); });
      $$('[data-del]', box).forEach(function (b) {
        b.addEventListener('click', function () {
          confirmBox('Delete "' + DB.product(b.dataset.del).name + '"?', 'Delete product', function () {
            save(function (s) { s.products = s.products.filter(function (x) { return x.id !== b.dataset.del; }); }, 'Product deleted.'); show('products');
          });
        });
      });
    },

    design: function (box) {
      var s = state.settings;
      box.innerHTML = '<h2>Site design</h2><form id="design">' +
        '<fieldset><legend>Top of the home page</legend><label>Announcement bar<input name="announcement" maxlength="90" value="' + esc(s.announcement) + '"></label><label>Main heading<input name="heroTitle" maxlength="70" required value="' + esc(s.heroTitle) + '"></label><label>Text under the heading<textarea name="heroText" rows="3" maxlength="260">' + esc(s.heroText) + '</textarea></label><label>Button text<input name="heroButton" maxlength="30" required value="' + esc(s.heroButton) + '"></label><div data-pic="heroImage">' + pictureField(s.heroImage, 'Change main picture') + '</div></fieldset>' +
        '<fieldset><legend>Jo\'s story</legend><label>Heading<input name="storyTitle" maxlength="60" required value="' + esc(s.storyTitle) + '"></label><label>Story<textarea name="storyText" rows="10">' + esc(s.storyText) + '</textarea></label><div data-pic="storyImage">' + pictureField(s.storyImage, 'Change story picture') + '</div></fieldset>' +
        '<fieldset><legend>Button colour</legend><div class="swatches">' + Object.keys(kit.accents).map(function (k) { return '<label><input type="radio" name="accent" value="' + k + '"' + (s.accent === k ? ' checked' : '') + '><i style="background:' + kit.accents[k][0] + '"></i>' + k.charAt(0).toUpperCase() + k.slice(1) + '</label>'; }).join('') + '</div></fieldset>' +
        '<fieldset><legend>Show on the home page</legend>' + check('showReviews', s.showReviews, 'Customer reviews') + check('showInstagram', s.showInstagram, 'Instagram posts') + check('showNotes', s.showNotes, 'Kitchen notes') + '</fieldset>' +
        '<div class="actions"><button class="btn">Save changes</button><a class="btn line" href="index.html">View the site</a></div></form>';
      watchPictures(box);
      $('#design').addEventListener('submit', function (e) {
        e.preventDefault();
        var f = e.target.elements;
        var ok = save(function (st) {
          ['announcement', 'heroTitle', 'heroText', 'heroButton', 'storyTitle', 'storyText', 'accent'].forEach(function (k) { st.settings[k] = f[k].value.trim(); });
          ['showReviews', 'showInstagram', 'showNotes'].forEach(function (k) { st.settings[k] = f[k].checked; });
          ['heroImage', 'storyImage'].forEach(function (k) { st.settings[k] = $('[data-pic=' + k + '] input[type=hidden]', box).value; });
        }, 'Changes saved. View the site to see them.');
        if (ok) { var a = kit.accents[state.settings.accent]; document.documentElement.style.setProperty('--accent', a[0]); document.documentElement.style.setProperty('--on-accent', a[1]); }
      });
    },

    posts: function (box) {
      var list = state.posts.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
      box.innerHTML = '<div class="row-head"><h2>Kitchen notes</h2><button type="button" class="btn small" data-new>Write a note</button></div><p>Notes marked "sample" were written for this demo. Jo can edit or delete them.</p><ul class="rows">' + list.map(function (p) {
        return '<li><img src="' + U.img(p.image) + '" alt=""><div><strong>' + esc(p.title) + '</strong><span>' + U.date(p.date) + (p.published ? '' : ', draft') + (p.sample ? ', sample' : '') + '</span></div><button type="button" class="btn small line" data-edit="' + esc(p.id) + '" aria-label="Edit ' + esc(p.title) + '">Edit</button><button type="button" class="linkish" data-del="' + esc(p.id) + '" aria-label="Delete ' + esc(p.title) + '">Delete</button></li>';
      }).join('') + '</ul>';
      function edit(p) {
        var isNew = !p; p = p || { title: '', excerpt: '', body: '', image: 'assets/img/planner-sheet.jpg', published: true, date: new Date().toISOString().slice(0, 10) };
        editor(isNew ? 'New note' : 'Edit note', pictureField(p.image, 'Change picture') + '<label>Title<input name="title" maxlength="90" value="' + esc(p.title) + '"></label><label>Date<input type="date" name="date" value="' + esc(p.date) + '"></label><label>One-line summary<input name="excerpt" maxlength="180" value="' + esc(p.excerpt) + '"></label><label>Your note<textarea name="body" rows="12" aria-describedby="body-tip">' + esc(p.body) + '</textarea></label><p class="field-note" id="body-tip">Leave an empty line between paragraphs. Start a line with ## for a heading, or - for a list.</p>' + check('published', p.published, 'Published'),
          function (f) {
            if (!f.title.value.trim()) return 'Please give the note a title.';
            if (!f.date.value) return 'Please choose a date.';
            if (!f.body.value.trim()) return 'The note is still empty.';
            var next = { title: f.title.value.trim(), date: f.date.value, excerpt: f.excerpt.value.trim(), body: f.body.value.replace(/\r/g, '').trim(), image: f.image.value, published: f.published.checked, sample: false };
            var ok = save(function (s) {
              if (isNew) { next.id = newId(next.title, s.posts); s.posts.push(next); }
              else Object.assign(s.posts.find(function (x) { return x.id === p.id; }), next);
            }, next.published ? 'Note published.' : 'Draft saved.');
            if (!ok) return 'Please choose a smaller picture and try again.';
            show('posts');
          });
      }
      $('[data-new]', box).addEventListener('click', function () { edit(null); });
      $$('[data-edit]', box).forEach(function (b) { b.addEventListener('click', function () { edit(DB.post(b.dataset.edit)); }); });
      $$('[data-del]', box).forEach(function (b) {
        b.addEventListener('click', function () {
          confirmBox('Delete "' + DB.post(b.dataset.del).title + '"?', 'Delete note', function () { save(function (s) { s.posts = s.posts.filter(function (x) { return x.id !== b.dataset.del; }); }, 'Note deleted.'); show('posts'); });
        });
      });
    },

    instagram: function (box) {
      box.innerHTML = '<h2>Instagram</h2><p>On Instagram, open a post, tap Share, then Copy link. Paste it here and the post appears on the home page and Jo\'s story page.</p><form id="ig" class="inline-form" novalidate><label>Post link<input name="link" inputmode="url" placeholder="https://www.instagram.com/p/..." autocomplete="off"></label><button class="btn">Add post</button></form><p class="error" role="alert"></p><ul class="rows">' +
        (state.instagram.map(function (l, i) {
          return '<li><div><strong>Post ' + (i + 1) + '</strong><a href="' + esc(l) + '" target="_blank" rel="noopener">' + esc(l.replace('https://www.', '')) + '</a></div>' + (i ? '<button type="button" class="btn small line" data-up="' + i + '" aria-label="Move post ' + (i + 1) + ' up">Move up</button>' : '') + '<button type="button" class="linkish" data-rm="' + i + '" aria-label="Remove post ' + (i + 1) + '">Remove</button></li>';
        }).join('') || '<li><div>No posts yet. The Instagram section stays hidden until you add one.</div></li>') + '</ul>';
      $('#ig').addEventListener('submit', function (e) {
        e.preventDefault();
        var link = U.instagram(e.target.elements.link.value), err = $('.error', box);
        if (!link) { err.textContent = "That doesn't look like an Instagram post link. It should look like instagram.com/p/... or instagram.com/reel/..."; return; }
        if (state.instagram.indexOf(link) > -1) { err.textContent = 'That post is already on the site.'; return; }
        save(function (s) { s.instagram.unshift(link); }, 'Post added to the site.'); show('instagram');
      });
      $$('[data-up]', box).forEach(function (b) { b.addEventListener('click', function () { var i = +b.dataset.up; save(function (s) { s.instagram.splice(i - 1, 0, s.instagram.splice(i, 1)[0]); }, 'Order updated.'); show('instagram'); }); });
      $$('[data-rm]', box).forEach(function (b) { b.addEventListener('click', function () { save(function (s) { s.instagram.splice(+b.dataset.rm, 1); }, 'Post removed from the site.'); show('instagram'); }); });
    },

    orders: function (box) {
      box.innerHTML = '<h2>Orders</h2><p>These are sample orders, plus any you place in the demo.</p><div class="table-box"><table><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Bought</th><th>Paid</th></tr></thead><tbody>' + state.orders.map(function (o) {
        return '<tr><td>' + esc(o.id) + '</td><td>' + U.date(o.date) + '</td><td>' + esc(o.email) + '</td><td>' + o.items.map(function (i) { return esc(i.name); }).join(', ') + '</td><td>' + money(o.total) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    },

    access: function (box) {
      box.innerHTML = '<h2>Who can sign in</h2><ul class="rows">' + state.users.map(function (u) {
        return '<li><div><strong>' + esc(u.name) + '</strong><span>' + esc(u.email) + '</span></div><span class="role ' + (u.emergency ? 'emergency' : u.role) + '">' + (u.emergency ? 'Emergency admin' : u.role === 'admin' ? 'Administrator' : 'Customer') + '</span></li>';
      }).join('') + '</ul><div class="prose"><h3>On the real site</h3><ul><li>Jo can use Google or her email and password. Both open the same admin account.</li><li>Admins also need a second step, such as a code from an app on their phone.</li><li>Passwords are stored as one-way hashes, so nobody can read them, not even us.</li><li>The emergency account has its own long password, kept offline. Jo gets an email every time it\'s used.</li><li>Anyone who signs up on the website is always a customer, never an admin.</li></ul></div><button type="button" class="btn line" data-reset>Reset the demo</button><p class="field-note">Puts all products, text, pictures and orders back to how they started.</p>';
      $('[data-reset]', box).addEventListener('click', function () { confirmBox('Reset everything in the demo?', 'Reset demo', function () { DB.reset(); location.href = 'index.html'; }); });
    }
  };

  main.innerHTML = '<div class="wrap admin">' + (me.emergency ? '<p class="emergency-bar">You are using the emergency account. On the real site this sign-in is recorded and Jo gets an email.</p>' : '') +
    '<header><h1>Hello, ' + esc(me.emergency ? 'emergency admin' : 'Jo') + '</h1><p>Changes in this demo are saved on this device only.</p></header><nav class="admin-tabs" aria-label="Admin">' + tabs.map(function (t) { return '<a href="#' + t[0] + '" data-tab="' + t[0] + '">' + t[1] + '</a>'; }).join('') + '</nav><section id="admin-view" tabindex="-1"></section></div>';

  function show(name) {
    if (!Object.prototype.hasOwnProperty.call(views, name)) name = 'products';
    $$('[data-tab]').forEach(function (a) { if (a.dataset.tab === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    views[name]($('#admin-view'));
  }
  addEventListener('hashchange', function () { show(location.hash.slice(1)); });
  show(location.hash.slice(1));
};

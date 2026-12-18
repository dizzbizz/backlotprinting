/* Back Lot Printing: apparel catalogue, product pages and quote requests */
(function () {
  'use strict';
  var CAT = window.BL_CATALOG || { products: [] };
  var SET = window.BL_APPAREL_SETTINGS || {};
  var PS = SET.products || {};
  var IMG = 'https://cdn.ssactivewear.com/Images/Color/';

  var CATS = [
    { id: 'all', label: 'All apparel' },
    { id: 'tees', label: 'T-shirts' },
    { id: 'hoodies', label: 'Hoodies' },
    { id: 'crewnecks', label: 'Crewnecks' },
    { id: 'polos', label: 'Polos & golf shirts' },
    { id: 'outerwear', label: 'Quarter-zips & jackets' },
    { id: 'active', label: 'Activewear & pants' },
    { id: 'youth', label: 'Youth & toddler' },
    { id: 'hats', label: 'Hats' },
    { id: 'workwear', label: 'Workwear' }
  ];
  var LOC0 = { front: 'Front', back: 'Back', lsleeve: 'Left sleeve', rsleeve: 'Right sleeve', leg: 'Left leg' };
  /* Print zones as fractions of the product photo: [left, top, width, height] */
  var ZONES = {
    tee: { front: [.32, .20, .36, .36], back: [.31, .17, .38, .45], lsleeve: [.79, .19, .085, .08], rsleeve: [.125, .19, .085, .08] },
    ls: { front: [.32, .20, .36, .40], back: [.31, .17, .38, .45], lsleeve: [.80, .23, .075, .08], rsleeve: [.125, .23, .075, .08] },
    polo: { front: [.56, .25, .14, .11], back: [.31, .18, .38, .40], lsleeve: [.79, .20, .085, .08], rsleeve: [.125, .20, .085, .08] },
    hoodie: { front: [.34, .28, .32, .24], back: [.30, .29, .40, .33], lsleeve: [.80, .30, .075, .09], rsleeve: [.125, .30, .075, .09] },
    zip: { front: [.56, .30, .14, .11], back: [.30, .29, .40, .33], lsleeve: [.80, .30, .075, .09], rsleeve: [.125, .30, .075, .09] },
    crew: { front: [.32, .24, .36, .36], back: [.31, .20, .38, .40], lsleeve: [.80, .27, .075, .09], rsleeve: [.125, .27, .075, .09] },
    cap: { front: [.36, .36, .28, .17] },
    vest: { front: [.56, .28, .14, .11], back: [.30, .24, .40, .34] },
    tank: { front: [.34, .24, .32, .36], back: [.33, .22, .34, .40] },
    onesie: { front: [.36, .24, .28, .24] },
    pants: { leg: [.56, .20, .13, .16] },
    workshirt: { front: [.56, .205, .14, .055], back: [.31, .20, .38, .38], lsleeve: [.79, .22, .085, .08], rsleeve: [.125, .22, .085, .08] },
    shorts: { leg: [.58, .42, .15, .16] },
    apron: { front: [.37, .22, .26, .20] }
  };
  var FAMS = [
    ['black', 'Black', '#1c1c1e'], ['white', 'White', '#f4f3f1'], ['grey', 'Grey', '#9d9da0'], ['navy', 'Navy', '#283046'],
    ['blue', 'Blue', '#2f6fb8'], ['green', 'Green', '#2f8a55'], ['red', 'Red', '#c42234'], ['pink', 'Pink', '#f08fb4'],
    ['purple', 'Purple', '#5b3d8a'], ['orange', 'Orange', '#f2722c'], ['yellow', 'Yellow', '#f6c443'], ['brown', 'Brown / tan', '#9a7a5c']
  ];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toFixed(Number.isInteger(n) ? 0 : 2); }
  function cfg(id) { return PS[id] || {}; }
  function visible() { return CAT.products.filter(function (p) { return !cfg(p.id).hidden; }); }
  function tiers(p) { var t = cfg(p.id).tiers; return (t && t.length) ? t.slice().sort(function (a, b) { return a[0] - b[0]; }) : null; }
  function fromPrice(p) { var t = tiers(p); return t ? Math.min.apply(null, t.map(function (x) { return x[1]; })) : null; }
  function unitPrice(p, qty) { var t = tiers(p); if (!t) return null; var u = t[0][1]; t.forEach(function (x) { if (qty >= x[0]) u = x[1]; }); return u; }
  function img(id, side, size) { if (/^https?:/.test(String(id))) return id; return IMG + id + '_' + (side || 'f') + '_' + (size || 'fm') + '.jpg'; }
  function heroColour(p) { return p.colors.find(function (c) { return c.n === 'Black'; }) || p.colors[0]; }
  function family(name) {
    var n = name.toLowerCase().split('/')[0];
    var rules = [
      ['navy', /navy|midnight|indigo/], ['black', /black|charcoal|pepper|graphite|asphalt|smoke|jet/], ['white', /white|natural|ivory|cream|bone|off white|cornsilk|butter|vintage white/],
      ['grey', /grey|gray|ash|heather(?! (navy|red|royal|purple|sapphire|berry|green|orange|cardinal|maroon|military|irish|indigo|galapagos|heliconia|radiant|dark green|dark maroon|deep royal|scarlet|kelly|brown|charcoal))|silver|gravel|tweed|granite|cement|steel|storm|slate|stone/],
      ['pink', /pink|azalea|heliconia|rose|blossom|coral|berry|fuchsia|watermelon|crunchberry|orchid|charity|peach|mauve|lemonade/], ['red', /red|cardinal|cherry|garnet|maroon|crimson|brick|chili|wine|oxblood|cranberry|poppy|scarlet/],
      ['purple', /purple|violet|lilac|lavender|grape|plum|orchid|iris|periwinkle|paragon/], ['orange', /orange|tangerine|sunset|burnt|rust|terracotta|yam|russet|cantaloupe|autumn|blaze/],
      ['yellow', /yellow|gold|daisy|mustard|maize|lemon|haze/], ['green', /green|kiwi|lime|mint|olive|forest|military|moss|sage|thyme|leaf|jade|kelly|evergreen|alpine|pistachio|seafoam|emerald|teal|army|camo|loden|hemp|turf|spruce/],
      ['blue', /blue|royal|sapphire|sky|aqua|turquoise|cobalt|denim|chambray|lagoon|tropical|columbia|carolina|caribe|atlantic|ocean|reef|aquatic|purist|jean|dusk|metro|galapagos/],
      ['brown', /brown|sand|tan|khaki|chocolate|cocoa|espresso|savana|camel|caramel|carmel|coffee|saddle|dust|clay|sandstone|coyote|pebble|espresso|realtree/]
    ];
    for (var i = 0; i < rules.length; i++) if (rules[i][1].test(n)) return rules[i][0];
    return 'grey';
  }
  function swBg(c) {
    var parts = c.n.split('/');
    if (parts.length < 2) return c.hex;
    var f = FAMS.find(function (x) { return x[0] === family(parts[1].trim()); });
    var second = /white/i.test(parts[1]) ? '#f4f3f1' : (f ? f[2] : c.hex);
    return 'linear-gradient(135deg,' + c.hex + ' 50%,' + second + ' 50%)';
  }
  function surcharge(size) { var s = SET.sizeSurcharge || {}; return +s[size] || 0; }
  function catLabel(id) { return (CATS.find(function (c) { return c.id === id; }) || {}).label || id; }

  /* ================= Catalogue page ================= */
  function catalogue() {
    var root = document.getElementById('ap-catalogue'); if (!root) return;
    var params = new URLSearchParams(location.search);
    var state = { cat: params.get('cat') || 'all', brands: [], fams: [], sizes: [], priced: false, max: '', sort: 'featured' };
    var all = visible();
    var catsEl = document.getElementById('ap-cats'), gridEl = document.getElementById('ap-grid'), countEl = document.getElementById('ap-count');

    function inCat(p) { return state.cat === 'all' || p.cats.indexOf(state.cat) > -1; }
    catsEl.innerHTML = CATS.map(function (c) {
      var n = all.filter(function (p) { return c.id === 'all' || p.cats.indexOf(c.id) > -1; }).length;
      return n ? '<button class="ap-chip" type="button" data-cat="' + c.id + '" aria-pressed="' + (state.cat === c.id) + '">' + esc(c.label) + ' <small>' + n + '</small></button>' : '';
    }).join('');

    var brands = Array.from(new Set(all.map(function (p) { return p.brand; }))).sort();
    document.getElementById('f-brand').innerHTML = brands.map(function (b) {
      return '<label class="ap-check"><input type="checkbox" value="' + esc(b) + '" data-f="brands"> ' + esc(b) + '<span class="n">' + all.filter(function (p) { return p.brand === b; }).length + '</span></label>';
    }).join('');
    document.getElementById('f-fam').innerHTML = FAMS.map(function (f) {
      return '<button type="button" class="fam" data-fam="' + f[0] + '" aria-pressed="false" title="' + f[1] + '" aria-label="' + f[1] + '" style="background:' + f[2] + '"></button>';
    }).join('');
    var sizeOrder = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];
    document.getElementById('f-size').innerHTML = sizeOrder.map(function (s) { return '<button type="button" class="ap-chip" data-size="' + s + '" aria-pressed="false">' + s + '</button>'; }).join('');

    function match(p) {
      if (!inCat(p)) return false;
      if (state.brands.length && state.brands.indexOf(p.brand) < 0) return false;
      if (state.fams.length && !p.colors.some(function (c) { return state.fams.indexOf(family(c.n)) > -1; })) return false;
      if (state.sizes.length && !state.sizes.every(function (s) { return p.sizes.indexOf(s) > -1; })) return false;
      var fp = fromPrice(p);
      if (state.priced && fp == null) return false;
      if (state.max && (fp == null || fp > +state.max)) return false;
      return true;
    }
    function card(p) {
      var c = heroColour(p), fp = fromPrice(p), conf = cfg(p.id);
      var dots = p.colors.slice(0, 6).map(function (k) { return '<i style="background:' + swBg(k) + '" title="' + esc(k.n) + '"></i>'; }).join('');
      var badge = conf.badge || (conf.featured ? 'Popular' : '');
      return '<a class="ap-card" href="product.html?id=' + encodeURIComponent(p.id) + '">' +
        '<span class="ap-card-img">' + (badge ? '<span class="ap-badge">' + esc(badge) + '</span>' : '') +
        '<img src="' + img(c.id, 'f', 'fm') + '" alt="' + esc(p.brand + ' ' + p.style + ' ' + p.name + ' in ' + c.n) + '" loading="lazy" decoding="async" width="500" height="625"></span>' +
        '<span class="ap-card-body"><span class="ap-brand">' + esc(p.brand) + ' ' + esc(p.style) + '</span><span class="ap-name">' + esc(p.name) + '</span>' +
        '<span class="ap-dots">' + dots + '<small>' + p.colors.length + ' colour' + (p.colors.length === 1 ? '' : 's') + '</small></span>' +
        '<span class="ap-price">' + (fp != null ? '<span>' + money(tiers(p)[0][1]) + ' <small>each, print incl.' + (fp < tiers(p)[0][1] ? ' As low as ' + money(fp) + '.' : '') + '</small></span>' : '<span class="q">Request a quote</span>') + '</span></span></a>';
    }
    function render() {
      var list = all.filter(match);
      var byFeat = function (a, b) { return (cfg(b.id).featured ? 1 : 0) - (cfg(a.id).featured ? 1 : 0); };
      var price = function (p) { var f = fromPrice(p); return f == null ? 1e9 : f; };
      list.sort(state.sort === 'price' ? function (a, b) { return price(a) - price(b); } : state.sort === 'colours' ? function (a, b) { return b.colors.length - a.colors.length; } : state.sort === 'name' ? function (a, b) { return (a.brand + a.style).localeCompare(b.brand + b.style); } : byFeat);
      gridEl.innerHTML = list.length ? list.map(card).join('') : '<div class="ap-empty"><b>No garments match those filters.</b><p class="muted">Try clearing a filter, or <a href="/#quote">ask us</a>. We can source many other styles.</p></div>';
      countEl.textContent = list.length + ' style' + (list.length === 1 ? '' : 's') + (state.cat !== 'all' ? ' in ' + catLabel(state.cat) : '');
      catsEl.querySelectorAll('[data-cat]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cat') === state.cat); });
      var u = new URL(location.href); if (state.cat === 'all') u.searchParams.delete('cat'); else u.searchParams.set('cat', state.cat); history.replaceState(null, '', u);
    }
    catsEl.addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (!b) return; state.cat = b.getAttribute('data-cat'); render(); });
    root.addEventListener('change', function (e) {
      var t = e.target;
      if (t.getAttribute('data-f') === 'brands') state.brands = Array.from(root.querySelectorAll('[data-f=brands]:checked')).map(function (x) { return x.value; });
      if (t.id === 'f-priced') state.priced = t.checked;
      if (t.id === 'f-max') state.max = t.value;
      if (t.id === 'ap-sort') state.sort = t.value;
      render();
    });
    root.addEventListener('click', function (e) {
      var f = e.target.closest('[data-fam]'), s = e.target.closest('[data-size]');
      if (f) { var k = f.getAttribute('data-fam'), on = f.getAttribute('aria-pressed') !== 'true'; f.setAttribute('aria-pressed', on); state.fams = on ? state.fams.concat(k) : state.fams.filter(function (x) { return x !== k; }); render(); }
      if (s) { var z = s.getAttribute('data-size'), on2 = s.getAttribute('aria-pressed') !== 'true'; s.setAttribute('aria-pressed', on2); state.sizes = on2 ? state.sizes.concat(z) : state.sizes.filter(function (x) { return x !== z; }); render(); }
      if (e.target.closest('#f-clear')) {
        state.brands = []; state.fams = []; state.sizes = []; state.priced = false; state.max = '';
        root.querySelectorAll('.ap-filters input[type=checkbox]').forEach(function (x) { x.checked = false; });
        root.querySelectorAll('.ap-filters [aria-pressed]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        document.getElementById('f-max').value = ''; render();
      }
      if (e.target.closest('#f-toggle')) { var fl = document.getElementById('ap-filters'); var open = fl.classList.toggle('open'); e.target.closest('#f-toggle').setAttribute('aria-expanded', open); }
    });
    render();
  }

  /* ================= Product page ================= */
  function product() {
    var root = document.getElementById('ap-product'); if (!root) return;
    var id = new URLSearchParams(location.search).get('id');
    var p = visible().find(function (x) { return x.id === id; });
    if (!p) { root.innerHTML = '<div class="wrap pd"><div class="ap-empty"><b>We couldn\'t find that garment.</b><p><a class="btn btn-dark" href="./">Browse all apparel</a></p></div></div>'; return; }
    document.title = p.brand + ' ' + p.style + ' ' + p.name + ' | Custom printing | Back Lot Printing';
    var md = document.querySelector('meta[name=description]'); if (md) md.content = 'Custom printed ' + p.brand + ' ' + p.style + ' ' + p.name + ' in Sherwood Park. ' + p.colors.length + ' colours. Choose sizes, print locations and upload your artwork for a free quote.';
    var LOC = Object.assign({}, LOC0);
    if (['polo', 'zip', 'vest', 'workshirt'].indexOf(p.type) > -1) LOC.front = 'Left chest';
    var zones = ZONES[p.type] || ZONES.tee;
    var locs = Object.keys(zones);
    var colour = heroColour(p), view = 'front';
    var art = {}; /* loc -> {file, url, scale} */
    var T = tiers(p), conf = cfg(p.id);
    var nf = new Intl.NumberFormat('en-CA');

    var tierHtml = T ? '<ul class="tiers">' + T.map(function (t, i) { var next = T[i + 1]; return '<li>' + (next ? t[0] + '–' + (next[0] - 1) : t[0] + '+') + ': <b>' + money(t[1]) + '</b></li>'; }).join('') + '</ul>' : '';
    var priceHtml = T ? '<div class="pd-price">' + money(T[0][1]) + ' each' + (fromPrice(p) < T[0][1] ? ', as low as ' + money(fromPrice(p)) : '') + '<small>Includes the blank and one print location. Extra locations and larger sizes are listed below.</small></div>' + tierHtml
      : '<div class="pd-price"><span class="q">Request a quote</span><small>We\'ll price your order and send it with your free proof.</small></div>';

    var sizeInputs = p.sizes.map(function (s) {
      var sc = surcharge(s);
      return '<label>' + esc(s) + '<input type="number" inputmode="numeric" min="0" step="1" value="" placeholder="0" data-size="' + esc(s) + '" aria-label="Quantity in size ' + esc(s) + '"><small>' + (T && sc ? '+' + money(sc) : '') + '</small></label>';
    }).join('');

    var pc = SET.printCharges || {};
    var locHtml = locs.map(function (l, i) {
      return '<div class="loc' + (i === 0 ? ' on' : '') + '" data-loc="' + l + '"><label class="loc-top"><input type="checkbox" data-locbox="' + l + '"' + (i === 0 ? ' checked' : '') + '><b>' + LOC[l] + '</b>' + (T && pc[l] ? '<small>+' + money(pc[l]) + ' if extra</small>' : '') + '</label>' +
        '<div class="loc-body"' + (i === 0 ? '' : ' hidden') + '><div class="file"><input type="file" accept="image/*,.pdf,.ai,.eps,.svg" data-file="' + l + '" aria-label="Artwork for ' + LOC[l] + '"></div>' +
        '<div class="row"><label>Preview size <select data-scale="' + l + '"><option value="1">Full area</option><option value="0.7" selected>Medium</option><option value="0.45">Small</option></select></label><span class="muted" data-fname="' + l + '"></span></div></div></div>';
    }).join('');

    var minDate = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
    var chartHtml = p.chart && p.chart.rows.length ? '<div class="chart-wrap"><table class="chart"><thead><tr><th>Inches</th>' + p.chart.head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      p.chart.rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td>' + r.slice(1, p.chart.head.length + 1).map(function (c) { return '<td>' + esc(c || '–') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted">Size details available on request.</p>';

    root.innerHTML = '<div class="wrap pd">' +
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="./">Apparel</a> / <a href="./?cat=' + p.cats[0] + '">' + esc(catLabel(p.cats[0])) + '</a> / ' + esc(p.brand + ' ' + p.style) + '</nav>' +
      '<div class="pd-grid"><div class="pd-media"><div class="stage" id="stage"><img class="garment" id="garment" alt="" width="500" height="625">' +
      locs.map(function (l) { var z = zones[l]; return '<div class="zone" data-zone="' + l + '" style="left:' + z[0] * 100 + '%;top:' + z[1] * 100 + '%;width:' + z[2] * 100 + '%;height:' + z[3] * 100 + '%" hidden><span>' + LOC[l] + '</span></div>'; }).join('') +
      '<div class="stage-views" id="views"></div></div>' +
      '<p class="stage-note"><b>Approximate preview.</b> Colours and placement are a guide only. We send you a proof to approve before anything is printed.</p></div>' +
      '<form class="pd-form" id="pd-form" novalidate>' +
      '<div class="pd-head"><span class="ap-brand">' + esc(p.brand) + ' ' + esc(p.style) + '</span><h1>' + esc(p.name) + '</h1>' + priceHtml + (p.note ? '<p class="pd-note">' + esc(p.note) + '</p>' : '') + '</div>' +
      '<div class="step"><h2><span class="num">1</span>Colour <span class="sel" id="colour-name"></span></h2><div class="ap-sws" id="ap-sws"></div>' + (p.colors.length > 24 ? '<button type="button" class="linkbtn more-colours" id="more-colours">Show all ' + p.colors.length + ' colours</button>' : '') + '</div>' +
      '<div class="step"><h2><span class="num">2</span>Sizes &amp; quantities <span class="sel" id="qty-total"></span></h2><div class="qty-grid">' + sizeInputs + '</div></div>' +
      '<div class="step"><h2><span class="num">3</span>Print locations &amp; artwork</h2><div class="loc-list">' + locHtml + '</div><p class="muted" style="font-size:14px;margin:10px 0 0">PNG, JPG, PDF, AI, EPS or SVG, up to 8 MB in total. No file yet? Leave it blank and describe your idea below, or email it to us later.</p></div>' +
      '<div class="step"><h2><span class="num">4</span>Details</h2>' +
      '<label class="fld">Instructions <small>Print sizes, ink colours, names and numbers, anything we should know</small><textarea name="Instructions" id="f-notes"></textarea></label>' +
      '<label class="fld">Needed by <small>Optional</small><input type="date" name="Needed by" id="f-date" min="' + minDate + '"></label>' +
      '<div class="two"><label class="fld">Name<input type="text" name="Name" id="f-name" autocomplete="name" required></label><label class="fld">Email<input type="email" name="Email" id="f-email" autocomplete="email" required></label></div>' +
      '<label class="fld">Phone <small>Optional</small><input type="tel" name="Phone" id="f-phone" autocomplete="tel"></label>' +
      '<p style="position:absolute;left:-9999px" aria-hidden="true"><label>Leave this empty<input name="bot-field" tabindex="-1" autocomplete="off"></label></p></div>' +
      '<div class="est" id="est"></div>' +
      '<div class="submit-row"><button class="btn btn-accent" type="submit" id="pd-send">Request my quote</button><p class="form-status" id="pd-status" role="status" aria-live="polite"></p>' +
      '<p class="muted" style="font-size:14px;margin:0">No payment now. Availability is confirmed when we quote. ' + esc(SET.turnaround || '') + '</p></div>' +
      '</form></div>' +
      '<div class="pd-details"><div><h2>Product details</h2><ul>' + p.desc.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul><p class="muted" style="font-size:14px;margin-top:12px">Sizes: ' + esc(p.sizes.join(', ')) + '. ' + p.colors.length + ' colours. Brand specifications; colours on screen may vary slightly.</p></div>' +
      '<div><h2>Size chart</h2>' + chartHtml + '</div></div></div>';

    var garment = document.getElementById('garment'), stage = document.getElementById('stage');
    var showAll = p.colors.length <= 24;
    function drawSwatches() {
      var list = showAll ? p.colors : p.colors.slice(0, 24);
      if (list.indexOf(colour) < 0) list = list.concat(colour);
      document.getElementById('ap-sws').innerHTML = list.map(function (c) {
        return '<button type="button" class="ap-sw" data-cid="' + c.id + '" aria-pressed="' + (c === colour) + '" title="' + esc(c.n) + '" aria-label="' + esc(c.n) + '" style="background:' + swBg(c) + '"></button>';
      }).join('');
      document.getElementById('colour-name').textContent = colour.n;
    }
    function selectedLocs() { return locs.filter(function (l) { return root.querySelector('[data-locbox="' + l + '"]').checked; }); }
    function drawStage() {
      var side = view === 'back' ? 'b' : 'f';
      garment.src = img(colour.id, side, 'fl');
      garment.alt = p.brand + ' ' + p.style + ' in ' + colour.n + ', ' + (view === 'back' ? 'back' : 'front') + ' view';
      var sel = selectedLocs();
      locs.forEach(function (l) {
        var z = stage.querySelector('[data-zone="' + l + '"]');
        var onSide = (l === 'back') === (view === 'back');
        z.hidden = !(onSide && sel.indexOf(l) > -1);
        var a = art[l];
        z.classList.toggle('has-art', !!(a && a.url));
        var im = z.querySelector('img');
        if (a && a.url) { if (!im) { im = document.createElement('img'); im.alt = ''; z.appendChild(im); } im.src = a.url; im.style.width = im.style.height = (a.scale * 100) + '%'; }
        else if (im) im.remove();
      });
      var hasBack = locs.indexOf('back') > -1 && colour.b;
      document.getElementById('views').innerHTML = hasBack ? ['front', 'back'].map(function (v) { return '<button type="button" data-view="' + v + '" aria-pressed="' + (v === view) + '">' + (v === 'front' ? 'Front' : 'Back') + '</button>'; }).join('') : '';
    }
    function qtys() { var o = {}; root.querySelectorAll('[data-size]').forEach(function (i) { var n = Math.max(0, Math.floor(+i.value || 0)); if (n) o[i.getAttribute('data-size')] = n; }); return o; }
    function estimate() {
      var q = qtys(), total = Object.keys(q).reduce(function (a, k) { return a + q[k]; }, 0), sel = selectedLocs();
      document.getElementById('qty-total').textContent = total ? nf.format(total) + ' total' : '';
      var el = document.getElementById('est');
      if (!T) { el.innerHTML = '<div class="est-total"><span>Your price</span><span>Quote</span></div><small>We\'ll send your price with your proof, usually within one business day.</small>'; return { total: total, text: 'Quote needed (no online price set)' }; }
      if (!total) { el.innerHTML = '<div class="est-total"><span>Estimate</span><span>–</span></div><small>Enter your sizes to see an estimate.</small>'; return { total: 0, text: '' }; }
      var unit = unitPrice(p, total), base = unit * total;
      var sc = Object.keys(q).reduce(function (a, k) { return a + surcharge(k) * q[k]; }, 0);
      var charges = sel.map(function (l) { return { l: l, c: +pc[l] || 0 }; }).sort(function (a, b) { return b.c - a.c; });
      var included = Math.max(0, SET.includedPrints == null ? 1 : SET.includedPrints);
      var extra = charges.slice(included);
      var extraEach = extra.reduce(function (a, x) { return a + x.c; }, 0);
      var sum = base + sc + extraEach * total;
      var rows = '<div class="est-row"><span>' + nf.format(total) + ' × ' + money(unit) + ' (' + (charges[0] ? LOC[charges[0].l].toLowerCase() + ' print incl.' : 'print incl.') + ')</span><span>' + money(base) + '</span></div>' +
        (sc ? '<div class="est-row"><span>Larger sizes</span><span>' + money(sc) + '</span></div>' : '') +
        extra.map(function (x) { return '<div class="est-row"><span>' + LOC[x.l] + ' print, ' + nf.format(total) + ' × ' + money(x.c) + '</span><span>' + money(x.c * total) + '</span></div>'; }).join('');
      el.innerHTML = rows + '<div class="est-total"><span>Estimate</span><span>' + money(sum) + '</span></div><small>Estimate only. Your final price is confirmed with your proof.</small>';
      return { total: total, text: money(sum) + ' (' + nf.format(total) + ' × ' + money(unit) + (sc ? ', larger sizes ' + money(sc) : '') + (extraEach ? ', extra locations ' + money(extraEach) + ' each' : '') + ')' };
    }
    function refresh() { drawStage(); estimate(); }

    root.addEventListener('click', function (e) {
      var s = e.target.closest('[data-cid]');
      if (s) { colour = p.colors.find(function (c) { return String(c.id) === s.getAttribute('data-cid'); }); if (!colour.b && view === 'back') view = 'front'; drawSwatches(); refresh(); }
      var v = e.target.closest('[data-view]'); if (v) { view = v.getAttribute('data-view'); drawStage(); }
      if (e.target.closest('#more-colours')) { showAll = true; e.target.closest('#more-colours').remove(); drawSwatches(); }
    });
    root.addEventListener('input', function (e) { if (e.target.hasAttribute('data-size')) estimate(); });
    root.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-locbox')) {
        var l = t.getAttribute('data-locbox'), box = t.closest('.loc');
        box.classList.toggle('on', t.checked); box.querySelector('.loc-body').hidden = !t.checked;
        if (t.checked) view = (l === 'back') ? 'back' : 'front';
        refresh();
      }
      if (t.hasAttribute('data-file')) {
        var k = t.getAttribute('data-file'), f = t.files[0];
        if (art[k] && art[k].url && art[k].url.indexOf('blob:') === 0) URL.revokeObjectURL(art[k].url);
        art[k] = { file: f || null, url: f && /^image\//.test(f.type) && !/svg/.test(f.type) ? URL.createObjectURL(f) : (f && /svg/.test(f.type) ? URL.createObjectURL(f) : ''), scale: +(root.querySelector('[data-scale="' + k + '"]').value) };
        root.querySelector('[data-fname="' + k + '"]').textContent = f ? (art[k].url ? '' : f.name + ' (no preview for this file type, we\'ll still get it)') : '';
        view = k === 'back' ? 'back' : 'front'; drawStage();
      }
      if (t.hasAttribute('data-scale')) { var kk = t.getAttribute('data-scale'); art[kk] = art[kk] || { scale: 1 }; art[kk].scale = +t.value; drawStage(); }
    });

    /* Snapshot of the front preview to include with the request (helps us match what they saw) */
    function snapshot() {
      return new Promise(function (resolve) {
        try {
          var c = document.createElement('canvas'); c.width = 500; c.height = 625; var x = c.getContext('2d');
          var g = new Image(); g.crossOrigin = 'anonymous';
          g.onload = function () {
            x.fillStyle = '#fff'; x.fillRect(0, 0, 500, 625); x.drawImage(g, 0, 0, 500, 625);
            var jobs = locs.filter(function (l) { return l !== 'back' && art[l] && art[l].url && selectedLocs().indexOf(l) > -1; }).map(function (l) {
              return new Promise(function (r) { var a = new Image(); a.onload = function () { var z = zones[l], s = art[l].scale, bw = z[2] * 500, bh = z[3] * 625, k = Math.min(bw * s / a.width, bh * s / a.height), w = a.width * k, h = a.height * k; x.drawImage(a, z[0] * 500 + (bw - w) / 2, z[1] * 625 + (bh - h) / 2, w, h); r(); }; a.onerror = r; a.src = art[l].url; });
            });
            Promise.all(jobs).then(function () { try { c.toBlob(function (b) { resolve(b); }, 'image/jpeg', 0.85); } catch (e) { resolve(null); } });
          };
          g.onerror = function () { resolve(null); };
          g.src = img(colour.id, 'f', 'fm');
        } catch (e) { resolve(null); }
      });
    }

    document.getElementById('pd-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var st = document.getElementById('pd-status');
      function err(m, el) { st.textContent = m; st.className = 'form-status err'; if (el) el.focus(); }
      var q = qtys(), est = estimate(), sel = selectedLocs();
      var name = document.getElementById('f-name'), email = document.getElementById('f-email');
      if (!est.total) return err('Add at least one quantity in step 2.', root.querySelector('[data-size]'));
      if (!sel.length) return err('Pick at least one print location in step 3.');
      if (!name.value.trim()) return err('Add your name.', name);
      if (!email.value.trim() || !email.checkValidity()) return err('Add an email like name@example.com.', email);
      var files = sel.map(function (l) { return art[l] && art[l].file ? [l, art[l].file] : null; }).filter(Boolean);
      var bytes = files.reduce(function (a, f) { return a + f[1].size; }, 0);
      if (bytes > 8 * 1024 * 1024) return err('Your artwork is over 8 MB in total. Try smaller files, or send without them and email your files to hello@backlotprinting.com.');
      var fields = {
        'Garment': p.brand + ' ' + p.style + ' ' + p.name,
        'Colour': colour.n,
        'Sizes': Object.keys(q).map(function (k) { return k + ' x ' + q[k]; }).join(', '),
        'Total quantity': String(est.total),
        'Print locations': sel.map(function (l) { return LOC[l] + (art[l] && art[l].file ? ' (artwork: ' + art[l].file.name + ')' : ' (no artwork attached)'); }).join('; '),
        'Instructions': document.getElementById('f-notes').value.trim(),
        'Needed by': document.getElementById('f-date').value,
        'Name': name.value.trim(), 'Email': email.value.trim(), 'Phone': document.getElementById('f-phone').value.trim(),
        'Estimate': est.text.replace(/×/g, 'x'), 'Page': location.href
      };
      var btn = document.getElementById('pd-send'); btn.disabled = true;
      st.textContent = 'Sending…'; st.className = 'form-status ok';
      function viaMail() {
        var body = Object.keys(fields).map(function (k) { return k + ': ' + fields[k]; }).join('\n');
        location.href = 'mailto:hello@backlotprinting.com?subject=' + encodeURIComponent('Apparel quote: ' + fields.Garment) + '&body=' + encodeURIComponent(body);
        st.textContent = 'Your email app should open with everything filled in. Press send' + (files.length ? ' and attach your artwork.' : '.'); btn.disabled = false;
      }
      if (!/^https?:$/.test(location.protocol)) return viaMail();
      snapshot().then(function (shot) {
        var fd = new FormData(); fd.append('form-name', 'apparel-quote'); fd.append('bot-field', root.querySelector('[name=bot-field]').value);
        Object.keys(fields).forEach(function (k) { fd.append(k, fields[k]); });
        files.forEach(function (f) { fd.append('art-' + f[0], f[1]); });
        if (shot && bytes + shot.size < 8 * 1024 * 1024) fd.append('preview', shot, 'preview.jpg');
        return fetch('/', { method: 'POST', body: fd });
      }).then(function (r) {
        if (!r.ok) throw new Error('bad');
        var form = document.getElementById('pd-form');
        form.innerHTML = '<div class="done-box" tabindex="-1" id="pd-done"><h2>Thanks, ' + esc(fields.Name.split(' ')[0]) + '!</h2><p>Your request for ' + esc(est.total + ' × ' + fields.Garment + ' in ' + fields.Colour) + ' is in. We\'ll email ' + esc(fields.Email) + ' with your price and a proof, usually within one business day.</p><p><a class="btn btn-dark" href="./">Keep browsing</a></p></div>';
        document.getElementById('pd-done').focus();
      }).catch(function () { st.textContent = 'That didn\'t go through online.'; viaMail(); });
    });

    var mc = document.querySelector('[data-mobile-cta] .btn-accent');
    if (mc) { mc.href = '#pd-form'; mc.textContent = 'Request a quote'; }
    drawSwatches(); refresh();
  }

  document.addEventListener('DOMContentLoaded', function () { catalogue(); product(); });
  window.BL_APPAREL = { family: family, fromPrice: fromPrice, CATS: CATS };
})();

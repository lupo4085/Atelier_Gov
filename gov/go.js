// 跳转与加载画面。每页在 <div id="app"> 之后同步加载；旧网址用 data-go 指明去处；404.html 用 data-404。
(function () {
  var me = document.currentScript, root = me.src.replace(/gov\/go\.js.*$/, ''), app = document.getElementById('app'), lang = null;
  try { lang = localStorage.getItem('met-lang'); } catch (e) { /* 无痕模式 */ }
  var t = function (p) { return lang === 'zh' ? p[0] : lang === 'both' ? p[0] + '<i>' + p[1] + '</i>' : p[1]; };
  var one = function (p) { return lang === 'zh' || lang === 'both' ? p[0] : p[1]; };
  var S = {
    gov: ['阿特利尔联邦政府', 'Goverkorpa de Ataliar'], weather: ['国家气象厅', 'Meteorofra de Ataliar'], transport: ['联邦交通局', 'Travofra de Ataliar'], rail: ['阿特利尔国家铁路', 'Fernikvera de Ataliar'], power: ['阿特利尔国家电力公司', 'Elektral de Ataliar'], post: ['阿特利尔邮政', 'Skrimos de Ataliar'], bank: ['阿特利尔国家银行', 'Trezora de Ataliar'], stats: ['国家统计办公室', 'Numerofra'], supreme: ['最高法院', 'Supratribunal'], const: ['宪法法庭', 'Konstittribunal'], parliament: ['国家议会', 'Parlamkamra'],
  }, P = {
    'gazette.html': ['联邦公报', 'Folia Leksik'], 'defence.html': ['国防部', 'Defralofra'], 'home-affairs.html': ['内政与司法部', 'Sivilanordofra'], 'foreign-affairs.html': ['外事与外交部', 'Eksalofra'], 'economy.html': ['财政、劳动与经济部', 'Fiskobramerkatofra'], 'infrastructure.html': ['能源、工业与基础设施部', 'Forsafondralofra'], 'education.html': ['教育与科学部', 'Enstrareskofra'], 'health.html': ['卫生、农业与环境部', 'Salvagriktarelofra'],
  };
  var rel = function (u) { return new URL(u, location.href).href.replace(root, ''); };
  var site = function (u) { var m = rel(u).match(/^(weather|transport|rail|power|post|bank|stats|supreme|const|parliament)\//); return m ? m[1] : 'gov'; };
  var nameOf = function (u) { return P[rel(u).split(/[?#]/)[0]] || S[site(u)]; };

  var css = '.gogo{position:fixed;inset:0;z-index:9999;background:#0b1020;color:#fff;overflow:hidden;font-family:"Helvetica Neue",Helvetica,Arial,"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;line-height:1.5}'
    + '.gogo,.gogo *{box-sizing:border-box}.gogo.wait{animation:goin .25s .35s both}@keyframes goin{from{opacity:0}}'
    + '.gogo>svg{position:absolute;inset:0;width:100%;height:100%}'
    + '.gogo p{margin:0;color:#dfe9ea;font-size:17px}.gogo h1{font-size:clamp(28px,5.4vw,44px);line-height:1.2;margin:10px 0;color:#fff;font-weight:700;letter-spacing:0}.gogo i{display:block;font-size:.62em;font-weight:400;opacity:.85}.gogo p i{font-size:.85em}'
    + '.gogo a{color:#fff}'
    + '.gogo.k{background:#fff;color:#0b0c15;overflow:auto;display:flex}.gogo.k p{color:#0b0c15}.gogo.k a{color:#1d70b8}.gogo.k i{opacity:1}'
    + '.gogo .id{margin:auto;width:min(520px,100%);padding:40px 30px 12vh}.gogo .id img{display:block;width:150px;height:100px;box-shadow:0 0 0 1px #0000001f}.gogo.k h1{color:#012269;font-size:clamp(32px,6vw,46px);line-height:1.14;font-weight:800;margin:24px 0 0}.gogo.k h1 i{font-size:.5em;font-weight:600;margin-top:8px}.gogo.k .mo{font:italic 18px/1.5 Georgia,"Times New Roman",serif;margin-top:12px}'
    + '.gogo .to{margin-top:44px!important;font-size:18px!important}.gogo .to b{display:inline-block;margin-left:.6em}.gogo .ln{height:4px;background:#e4e5e7;margin:12px 0;overflow:hidden}.gogo .ln:before{content:"";display:block;height:100%;background:#012269;transform-origin:0 0;animation:gobar 8s cubic-bezier(.1,.7,.2,1) both}.gogo .id small{font-size:16px;color:#505a5f}'
    + '.gogo.lv{display:block}.gogo .hd{background:#0b0c15;color:#fff;border-bottom:8px solid #f47738;padding:14px max(24px,calc(50% - 336px));display:flex;gap:12px;align-items:center;font-size:20px;font-weight:700}.gogo .hd img{height:40px}.gogo .bd{width:min(720px,100%);margin:0 auto;padding:48px 24px}.gogo .bd h1{color:#0b0c15;margin:0 0 18px;font-weight:700;outline:0}.gogo .bd p{font-size:19px}'
    + '.gogo dl{margin:30px 0 0;border-top:2px solid #0b0c15}.gogo dl div{display:grid;grid-template-columns:150px minmax(0,1fr);gap:16px;padding:14px 0;border-bottom:1px solid #b1b4b6;font-size:18px}.gogo dt{font-weight:700}.gogo dl i{font-size:.82em}.gogo dd{margin:0}'
    + '.gogo .ac{display:flex;gap:28px;align-items:center;flex-wrap:wrap;margin-top:34px;font-size:19px}.gogo.k .ac .y{background:#1d70b8;color:#fff;font-weight:700;padding:13px 26px;text-decoration:none}.gogo.k .ac .y:hover{background:#003078}.gogo .ac button{border:0;background:none;padding:8px 0;font:inherit;color:#1d70b8;text-decoration:underline;cursor:pointer}'
    + '@media(max-width:520px){.gogo dl div{grid-template-columns:minmax(0,1fr);gap:2px}}'
    + '.gogo .tw{animation:gotw 4s ease-in-out infinite alternate}@keyframes gotw{to{opacity:.35}}'
    + '.gogo .au{filter:blur(22px);animation:goau 9s ease-in-out infinite alternate}@keyframes goau{to{transform:translateX(50px) skewX(-6deg);opacity:.55}}'
    + '.gogo .nf{position:absolute;inset:0;overflow:auto;display:flex;align-items:center}.gogo .nf>div{width:min(1040px,100%);margin:0 auto;padding:40px 30px 60px;display:grid;grid-template-columns:1fr 220px;gap:50px;align-items:center}'
    + '.gogo .nf h1{font-size:clamp(32px,6vw,54px)!important;margin:6px 0 14px!important}.gogo .nf p{font-size:19px;max-width:34em}.gogo .nf .no{font-weight:700;letter-spacing:3px;color:#ffb37f}.gogo .nf code{display:inline-block;margin:18px 0 0;padding:8px 14px;background:#0008;border:1px solid #ffffff38;font:15px/1.4 Consolas,Menlo,monospace;overflow-wrap:anywhere}'
    + '.gogo .nf form{display:flex;margin:24px 0 18px;max-width:480px;background:#fff;padding:4px;border-radius:4px}.gogo .nf input{flex:1;min-width:0;border:0;font:inherit;font-size:17px;padding:12px;color:#0b0c15}.gogo .nf form button{border:0;background:#1d70b8;color:#fff;font:inherit;font-weight:700;padding:0 20px;cursor:pointer}'
    + '.gogo .nf .ls2{display:flex;flex-wrap:wrap;gap:8px 22px;font-weight:700}'
    + '.gogo .bk{display:block;text-align:center;text-decoration:none!important;color:#fff}.gogo .bk svg{width:100%;max-height:60vh}.gogo .bk .lp{animation:golp 2s ease-in-out infinite}@keyframes golp{50%{opacity:.25}}.gogo .bk:hover .bt{fill:#ff8f4d}.gogo .bk:focus-visible,.gogo a:focus-visible,.gogo button:focus-visible{outline:3px solid #fd0;outline-offset:4px}'
    + 'html.going:before{content:"";position:fixed;z-index:9998;left:0;top:0;height:5px;width:100%;background:#f47738;transform-origin:0 0;animation:gobar 8s cubic-bezier(.1,.7,.2,1) both}@keyframes gobar{from{transform:scaleX(0)}to{transform:scaleX(.96)}}'
    + '@media(max-width:760px){.gogo .nf>div{grid-template-columns:minmax(0,1fr);gap:20px;padding:30px 20px 60px}.gogo .bk svg{max-height:230px}.gogo .nf{align-items:flex-start}}'
    + '@media(prefers-reduced-motion:reduce){.gogo *,html.going:before{animation:none!important}}@media print{.gogo{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // 404 的夜间荒野
  function scene() {
    var r = 7, rnd = function () { r = (r * 16807) % 2147483647; return r / 2147483647; }, s = '', i;
    for (i = 0; i < 110; i++) s += '<circle cx="' + (rnd() * 1200 | 0) + '" cy="' + (rnd() * 400 | 0) + '" r="' + (.5 + rnd() * 1.3).toFixed(1) + '" fill="#fff" opacity="' + (.3 + rnd() * .6).toFixed(2) + '"' + (i % 6 ? '' : ' class="tw" style="animation-delay:-' + (rnd() * 4).toFixed(1) + 's"') + '/>';
    var o = '<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060914"/><stop offset="1" stop-color="#1d3350"/></linearGradient><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3a4d"/><stop offset="1" stop-color="#0c1220"/></linearGradient></defs><rect width="1200" height="440" fill="url(#gk)"/>' + s;
    o += '<g class="au"><path d="M80 260C260 120 420 250 640 130S1000 190 1180 70" fill="none" stroke="#3fd6a0" stroke-width="54" opacity=".34"/><path d="M180 320C380 220 560 300 800 190S1060 220 1240 150" fill="none" stroke="#5aa7d8" stroke-width="34" opacity=".26"/></g>';
    o += '<path d="M0 430 130 352 210 396 340 300 450 384 540 350 640 400 760 318 900 396 1010 344 1200 430Z" fill="#141f31"/><path d="M0 432 180 396 330 428 520 404 700 430 930 398 1200 432Z" fill="#0f1826"/><rect y="430" width="1200" height="370" fill="url(#gs)"/>';
    o += '<path d="M0 640C260 560 420 610 620 560S980 520 1200 590V690C960 600 800 640 620 660S240 660 0 740Z" fill="#33445a" opacity=".55"/><path d="M0 700C300 640 560 700 800 650S1100 640 1200 660V800H0Z" fill="#26344a" opacity=".85"/>';
    return o + '</svg>';
  }
  var LOAD = ['正在加载', 'Al torma kasta venra'], INDEP = { rail: ['独立运营的公司，不是政府网站', 'Un merkorpa librik, ni un ofra de goverkorpa'], power: ['公营法定公司，不是政府网站', 'Un merkorpa publikal, ni un ofra de goverkorpa'], post: ['公营法定公司，不是政府网站', 'Un merkorpa publikal, ni un ofra de goverkorpa'], bank: ['独立的中央银行，不是政府网站', 'Al trezora supra librik, ni un ofra de goverkorpa'], stats: ['独立的统计机构，不是政府网站', 'Un ofra de numras librik, ni un ofra de goverkorpa'], supreme: ['独立的司法机关，不是政府网站', 'Un tribunal librik, ni un ofra de goverkorpa'], const: ['独立的司法机关，不是政府网站', 'Un tribunal librik, ni un ofra de goverkorpa'], parliament: ['立法机关，不是政府网站', 'Al Parlamkamra, ni un ofra de goverkorpa'] };
  // 国家标识：加载、迁移、政府机构之间。独立公司不得使用国旗
  function card(state, name, indep, small, wait) {
    return '<div class="gogo k' + (wait ? ' wait' : '') + '" role="status"><div class="id">' + (indep ? '<h1>' + t(S[indep]) + '</h1><p class="mo" style="font:inherit">' + t(INDEP[indep]) + '</p>'
      : '<img src="' + root + 'gov/seal/flag.png" alt=""><h1>' + t(['阿特利尔<br>联邦共和国', 'Ataliar Federik<br>Republal']) + '</h1><p class="mo">Whir nol kron. Whir hald na kron.</p>')
      + '<p class="to">' + one(state) + (name ? '<b>' + one(name) + '</b>' : '') + '</p><div class="ln"></div><small id="gol">' + (small || '') + '</small></div></div>';
  }
  // 离开政府网站：须由访问者确认
  function leave(u, from) {
    return '<div class="gogo k lv" role="dialog" aria-modal="true" aria-labelledby="goh"><div class="hd"><img src="' + root + 'gov/emblem.png" alt="">' + one(S.gov) + '</div><div class="bd"><h1 id="goh" tabindex="-1">' + t(['您即将离开政府网站', 'Al servo de goverkorpa fina ta mela']) + '</h1><p>' + t(['您要前往的网站由独立公司运营，不代表阿特利尔联邦政府。', 'Al mela de Komputtral ke vena kasta ira vi ver regna de un merkorpa librik; olu ni parlo por al Goverkorpa de Ataliar Federik Republal.']) + '</p><dl><div><dt>' + t(['当前网站', 'Ta mela']) + '</dt><dd>' + t(S[from]) + '</dd></div><div><dt>' + t(['目的网站', 'Trava vi']) + '</dt><dd>' + t(S.rail) + '</dd></div></dl><div class="ac"><a class="y" href="' + u.replace(/"/g, '%22') + '">' + one(['继续前往', 'Trava']) + '</a><button type="button">' + one(['返回', 'Retrava']) + '</button></div></div></div>';
  }
  function ask(u, from, back) {
    var was = document.activeElement; show(leave(u, from));
    var g = document.getElementById('goo');
    var shut = function () { removeEventListener('keydown', key); if (back) return back(); g.remove(); if (was && was.focus) was.focus(); };
    var key = function (e) {
      if (e.key === 'Escape') return shut();
      if (e.key !== 'Tab') return;
      var y = g.querySelector('.y'), n = g.querySelector('.ac button');
      if (e.shiftKey ? document.activeElement !== n : document.activeElement === n) { e.preventDefault(); (e.shiftKey ? n : y).focus(); }
    };
    addEventListener('keydown', key);
    g.querySelector('.ac button').onclick = shut;
    g.querySelector('.y').onclick = function (e) { e.stopPropagation(); };
    document.getElementById('goh').focus();
  }
  var show = function (h) { var d = document.createElement('div'); d.id = 'goo'; d.innerHTML = h; document.body.appendChild(d); };

  // 找不到页面
  if (me.hasAttribute('data-404')) {
    document.title = one(['找不到页面 - GOV.AT', 'Ni un torma - GOV.AT']);
    var L = [['首页', 'Mela', 'index.html'], ['政府机构', 'Al ofras', 'departments.html'], ['联邦公报', 'Folia Leksik', 'gazette.html'], ['国家气象厅', 'Meteorofra', 'weather/index.html'], ['联邦交通局', 'Travofra', 'transport/index.html']];
    document.body.innerHTML = '<main class="gogo">' + scene() + '<div class="nf"><div><div><p class="no">404</p><h1>' + t(['找不到这个页面', 'Ni un torma en ta mela']) + '</h1><p>' + t(['您访问的网址不存在，或者页面已经撤除。请核对网址，或按下求救桩上的按钮返回首页。', 'Al vera de Komputtral ke vena kverido ni esta, o ta torma kavo ver desvalga. Miri al vera de Komputtral, doru, o palmi al palmal su al klamek por retrava vi al torma primik.']) + '</p><code></code><form action="' + root + 'index.html"><input name="q" type="search" aria-label="' + one(['搜索', 'Viski']) + '" placeholder="' + one(['搜索服务、机构和公报', 'Viski un servo, un ofra, un folia']) + '"><button>' + one(['搜索', 'Viski']) + '</button></form><div class="ls2">' + L.map(function (x) { return '<a href="' + root + x[2] + '">' + one(x) + '</a>'; }).join('') + '</div></div>'
      + '<a class="bk" href="' + root + 'index.html" aria-label="' + one(['返回首页', 'Retrava vi mela']) + '"><svg viewBox="0 0 220 440"><path d="M28 34 150 8 168 44 46 70Z" fill="#1c4e80" stroke="#9fb3c4" stroke-width="3"/><path d="M68 25 86 61M109 17 127 53M37 52 159 26" stroke="#9fb3c4" stroke-width="1.5"/><circle class="lp" cx="110" cy="92" r="46" fill="#f47738" opacity=".28"/><rect x="96" y="76" width="28" height="28" rx="14" fill="#ffb37f"/><rect x="100" y="60" width="20" height="18" fill="#6a757d"/><rect x="62" y="104" width="96" height="316" rx="8" fill="#f47738"/><rect x="62" y="104" width="22" height="316" rx="8" fill="#d95f22"/><rect x="76" y="122" width="68" height="92" rx="4" fill="#fff"/><path d="M110 134v34M96 152l14 18 14-18" fill="none" stroke="#0b0c15" stroke-width="6"/><text x="110" y="202" text-anchor="middle" font-size="22" font-weight="700" fill="#0b0c15" font-family="Arial">999</text><circle cx="110" cy="278" r="42" fill="#0b0c15"/><circle class="bt" cx="110" cy="278" r="33" fill="#ffd9c2"/><path d="M92 282l18-16 18 16M97 280v16h26v-16" fill="none" stroke="#0b0c15" stroke-width="5" stroke-linejoin="round"/><ellipse cx="110" cy="424" rx="104" ry="15" fill="#33445a"/></svg></a></div></div></main>';
    document.querySelector('.nf code').textContent = decodeURIComponent(location.pathname);
    return;
  }
  // 旧网址
  var to = me.getAttribute('data-go');
  if (to) {
    document.title = one(nameOf(to));
    if (site(to) === 'rail') { ask(new URL(to, location.href).href, 'gov', function () { location.replace(root + 'index.html'); }); return; }
    show(card(['本页已迁移，正在前往', 'Ta torma kavo kamba mela'], nameOf(to), false, '<a href="' + to + '">' + one(['立即前往', 'Trava']) + '</a>'));
    setTimeout(function () { location.replace(to); }, 1400);
    return;
  }
  // 加载中：网页准备好以后会自己换掉 #app 里的内容
  var here = site(location.href), fresh = false;
  try { fresh = Date.now() - sessionStorage.getItem('go-t') < 8000; sessionStorage.removeItem('go-t'); } catch (e) { /* 无痕模式 */ }
  if (app && !app.children.length) {
    var co = INDEP[here] ? here : ''; app.innerHTML = card(LOAD, co ? null : nameOf(location.href), co, '', !fresh);
    setTimeout(function () { var g = document.getElementById('gol'); if (g) g.innerHTML = one(['加载时间过长。', 'Al torma ni venra. ']) + ' <a href="">' + one(['重试', 'Re-trava']) + '</a>'; }, 15000);
  }
  // 点击链接：政府机构之间显示国家标识，离开政府须确认，同一网站内只走一条橙线
  addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.href.indexOf(root) || (u.pathname === location.pathname && u.search === location.search)) return;
    var s = site(u.href);
    if (s === here) { setTimeout(function () { document.documentElement.classList.add('going'); }, 180); return; }
    e.preventDefault();
    if (s === 'rail') return ask(u.href, here);
    try { sessionStorage.setItem('go-t', Date.now() + 500); } catch (x) { /* 无痕模式 */ }
    show(INDEP[s] ? card(['正在前往', 'Vira kasta trava'], null, s) : card(['正在前往', 'Vira kasta trava'], S[s]));
    setTimeout(function () { location.href = u.href; }, 600);
  });
  addEventListener('pageshow', function (e) { if (!e.persisted) return; document.documentElement.classList.remove('going'); var g = document.getElementById('goo'); if (g) g.remove(); });
})();

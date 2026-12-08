// 跳转与加载画面。每页在 <div id="app"> 之后同步加载；旧网址用 data-go 指明去处；404.html 用 data-404。
(function () {
  var me = document.currentScript, root = me.src.replace(/gov\/go\.js.*$/, ''), app = document.getElementById('app'), lang = null;
  try { lang = localStorage.getItem('met-lang'); } catch (e) { /* 无痕模式 */ }
  var t = function (p) { return lang === 'zh' ? p[0] : lang === 'both' ? p[0] + '<i>' + p[1] + '</i>' : p[1]; };
  var one = function (p) { return lang === 'zh' || lang === 'both' ? p[0] : p[1]; };
  var S = {
    gov: ['阿特利尔联邦政府', 'Gover de Ataliar'], weather: ['国家气象厅', 'Meteorofra de Ataliar'], transport: ['联邦交通局', 'Travofra de Ataliar'], rail: ['阿特利尔国家铁路', 'Fernikvera de Ataliar'],
  }, P = {
    'gazette.html': ['联邦公报', 'Folia Leksik'], 'defence.html': ['国防部', 'Defralofra'], 'home-affairs.html': ['内政与司法部', 'Sivilanordofra'], 'foreign-affairs.html': ['外事与外交部', 'Eksalofra'], 'economy.html': ['财政、劳动与经济部', 'Fiskobramerkatofra'], 'infrastructure.html': ['能源、工业与基础设施部', 'Forsafondralofra'], 'education.html': ['教育与科学部', 'Enstrareskofra'], 'health.html': ['卫生、农业与环境部', 'Salvagriktarelofra'],
  };
  var rel = function (u) { return new URL(u, location.href).href.replace(root, ''); };
  var site = function (u) { var m = rel(u).match(/^(weather|transport|rail)\//); return m ? m[1] : 'gov'; };
  var nameOf = function (u) { return P[rel(u).split(/[?#]/)[0]] || S[site(u)]; };

  var css = '.gogo{position:fixed;inset:0;z-index:9999;background:#0b1020;color:#fff;overflow:hidden;font-family:"Helvetica Neue",Helvetica,Arial,"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;line-height:1.5}'
    + '.gogo,.gogo *{box-sizing:border-box}.gogo.wait{animation:goin .25s .35s both}@keyframes goin{from{opacity:0}}'
    + '.gogo>svg{position:absolute;inset:0;width:100%;height:100%}'
    + '.gogo .sg{position:absolute;left:50%;top:13%;transform:translateX(-50%);width:min(560px,calc(100% - 32px));background:#12343B;border:5px solid #fff;border-radius:14px;outline:4px solid #12343B;padding:26px 32px 24px;text-align:center;box-shadow:0 18px 50px #000a}'
    + '.gogo .sg:before,.gogo .sg:after{content:"";position:absolute;top:calc(100% + 9px);width:12px;height:70vh;background:linear-gradient(90deg,#68747a,#39444b)}.gogo .sg:before{left:20%}.gogo .sg:after{right:20%}'
    + '.gogo p{margin:0;color:#dfe9ea;font-size:17px}.gogo h1{font-size:clamp(28px,5.4vw,44px);line-height:1.2;margin:10px 0;color:#fff;font-weight:700;letter-spacing:0}.gogo i{display:block;font-size:.62em;font-weight:400;opacity:.85}.gogo p i{font-size:.85em}'
    + '.gogo .sm{font-size:15px;border-top:2px solid #ffffff40;margin-top:16px;padding-top:12px}.gogo a{color:#fff}'
    + '.gogo .ft{position:absolute;left:0;right:0;bottom:0;padding:16px 20px calc(16px + env(safe-area-inset-bottom));display:flex;gap:14px;justify-content:center;align-items:center;flex-wrap:wrap;border-top:5px solid #f47738;background:#0b0c15;font-size:16px}.gogo .ft img{height:34px}.gogo .ft b{font-size:17px}'
    + '.gogo .mv{transform-origin:600px 430px;animation:gomv 1.5s linear infinite}@keyframes gomv{from{transform:scale(.02)}to{transform:scale(1.9)}}'
    + '.gogo .tw{animation:gotw 4s ease-in-out infinite alternate}@keyframes gotw{to{opacity:.35}}'
    + '.gogo .au{filter:blur(22px);animation:goau 9s ease-in-out infinite alternate}@keyframes goau{to{transform:translateX(50px) skewX(-6deg);opacity:.55}}'
    + '.gogo .nf{position:absolute;inset:0;overflow:auto;display:flex;align-items:center}.gogo .nf>div{width:min(1040px,100%);margin:0 auto;padding:40px 30px 60px;display:grid;grid-template-columns:1fr 220px;gap:50px;align-items:center}'
    + '.gogo .nf h1{font-size:clamp(32px,6vw,54px)!important;margin:6px 0 14px!important}.gogo .nf p{font-size:19px;max-width:34em}.gogo .nf .no{font-weight:700;letter-spacing:3px;color:#ffb37f}.gogo .nf code{display:inline-block;margin:18px 0 0;padding:8px 14px;background:#0008;border:1px solid #ffffff38;font:15px/1.4 Consolas,Menlo,monospace;overflow-wrap:anywhere}'
    + '.gogo .nf form{display:flex;margin:24px 0 18px;max-width:480px;background:#fff;padding:4px;border-radius:4px}.gogo .nf input{flex:1;min-width:0;border:0;font:inherit;font-size:17px;padding:12px;color:#0b0c15}.gogo .nf form button{border:0;background:#1d70b8;color:#fff;font:inherit;font-weight:700;padding:0 20px;cursor:pointer}'
    + '.gogo .nf .ls2{display:flex;flex-wrap:wrap;gap:8px 22px;font-weight:700}'
    + '.gogo .bk{display:block;text-align:center;text-decoration:none!important;color:#fff}.gogo .bk svg{width:100%;max-height:60vh}.gogo .bk .lp{animation:golp 2s ease-in-out infinite}@keyframes golp{50%{opacity:.25}}.gogo .bk:hover .bt{fill:#ff8f4d}.gogo .bk:focus-visible,.gogo a:focus-visible,.gogo button:focus-visible{outline:3px solid #fd0;outline-offset:4px}'
    + 'html.going:before{content:"";position:fixed;z-index:9998;left:0;top:0;height:5px;width:100%;background:#f47738;transform-origin:0 0;animation:gobar 8s cubic-bezier(.1,.7,.2,1) both}@keyframes gobar{from{transform:scaleX(0)}to{transform:scaleX(.96)}}'
    + '@media(max-width:760px){.gogo .nf>div{grid-template-columns:minmax(0,1fr);gap:20px;padding:30px 20px 60px}.gogo .bk svg{max-height:230px}.gogo .nf{align-items:flex-start}.gogo .sg{padding:20px 18px}}'
    + '@media(prefers-reduced-motion:reduce){.gogo *,html.going:before{animation:none!important}.gogo .mv.x{display:none}}@media print{.gogo{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // 夜里的荒野。road：路向前延伸；否则路到此为止
  function scene(road) {
    var r = 7, rnd = function () { r = (r * 16807) % 2147483647; return r / 2147483647; }, s = '', i;
    for (i = 0; i < 110; i++) s += '<circle cx="' + (rnd() * 1200 | 0) + '" cy="' + (rnd() * 400 | 0) + '" r="' + (.5 + rnd() * 1.3).toFixed(1) + '" fill="#fff" opacity="' + (.3 + rnd() * .6).toFixed(2) + '"' + (i % 6 ? '' : ' class="tw" style="animation-delay:-' + (rnd() * 4).toFixed(1) + 's"') + '/>';
    var o = '<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060914"/><stop offset="1" stop-color="#1d3350"/></linearGradient><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3a4d"/><stop offset="1" stop-color="#0c1220"/></linearGradient></defs><rect width="1200" height="440" fill="url(#gk)"/>' + s;
    if (!road) o += '<g class="au"><path d="M80 260C260 120 420 250 640 130S1000 190 1180 70" fill="none" stroke="#3fd6a0" stroke-width="54" opacity=".34"/><path d="M180 320C380 220 560 300 800 190S1060 220 1240 150" fill="none" stroke="#5aa7d8" stroke-width="34" opacity=".26"/></g>';
    o += '<path d="M0 430 130 352 210 396 340 300 450 384 540 350 640 400 760 318 900 396 1010 344 1200 430Z" fill="#141f31"/><path d="M0 432 180 396 330 428 520 404 700 430 930 398 1200 432Z" fill="#0f1826"/><rect y="430" width="1200" height="370" fill="url(#gs)"/>';
    if (road) {
      o += '<path d="M598 430H602L930 800H270Z" fill="#171c25"/><path d="M598 430 270 800H288L599 430ZM602 430 930 800H912L601 430Z" fill="#c9ced6" opacity=".7"/>';
      for (i = 0; i < 6; i++) o += '<path class="mv' + (i % 2 ? ' x' : '') + '" style="animation-delay:-' + (i * .25) + 's" d="M595 590H605L608 660H592Z" fill="#e8ebef"/>';
      for (i = 0; i < 4; i++) o += '<g class="mv x" style="animation-delay:-' + (i * .375) + 's"><path d="M380 560h7v60h-7ZM813 560h7v60h-7Z" fill="#8c97a3"/><path d="M380 564h7v9h-7ZM813 564h7v9h-7Z" fill="#f47738"/></g>';
    } else o += '<path d="M0 640C260 560 420 610 620 560S980 520 1200 590V690C960 600 800 640 620 660S240 660 0 740Z" fill="#33445a" opacity=".55"/><path d="M0 700C300 640 560 700 800 650S1100 640 1200 660V800H0Z" fill="#26344a" opacity=".85"/>';
    return o + '</svg>';
  }
  var foot = function (x) { return '<div class="ft"><img src="' + root + 'gov/emblem.png" alt=""><b>' + one(S.gov) + '</b><span>' + x + '</span></div>'; };
  function sign(top, name, small, ft, wait) { return '<div class="gogo' + (wait ? ' wait' : '') + '" role="status">' + scene(true) + '<div class="sg"><p>' + t(top) + '</p><h1>' + t(name) + '</h1><p class="sm">' + t(small) + '</p></div>' + foot(ft) + '</div>'; }
  var bless = ['愿安卡洛斯神祝福你的行程', 'Fara Ankalos vorisa tev travla'];
  var show = function (h) { var d = document.createElement('div'); d.id = 'goo'; d.innerHTML = h; document.body.appendChild(d); };

  // 找不到页面
  if (me.hasAttribute('data-404')) {
    document.title = one(['找不到页面 - GOV.AT', 'Ni un torma - GOV.AT']);
    var L = [['首页', 'Mela', 'index.html'], ['政府机构', 'Al ofras', 'departments.html'], ['联邦公报', 'Folia Leksik', 'gazette.html'], ['国家气象厅', 'Meteorofra', 'weather/index.html'], ['联邦交通局', 'Travofra', 'transport/index.html']];
    document.body.innerHTML = '<main class="gogo">' + scene(false) + '<div class="nf"><div><div><p class="no">404</p><h1>' + t(['找不到这个页面', 'Ni un torma en ta mela']) + '</h1><p>' + t(['您访问的网址不存在，或者页面已经撤除。请核对网址，或按下求救桩上的按钮返回首页。', 'Ta torma ni esta, o kavo ver desvalga. Palmi al klamal por retrava vi mela.']) + '</p><code></code><form action="' + root + 'index.html"><input name="q" type="search" aria-label="' + one(['搜索', 'Viski']) + '" placeholder="' + one(['搜索服务、机构和公报', 'Viski un servo, un ofra, un folia']) + '"><button>' + one(['搜索', 'Viski']) + '</button></form><div class="ls2">' + L.map(function (x) { return '<a href="' + root + x[2] + '">' + one(x) + '</a>'; }).join('') + '</div></div>'
      + '<a class="bk" href="' + root + 'index.html" aria-label="' + one(['返回首页', 'Retrava vi mela']) + '"><svg viewBox="0 0 220 440"><path d="M28 34 150 8 168 44 46 70Z" fill="#1c4e80" stroke="#9fb3c4" stroke-width="3"/><path d="M68 25 86 61M109 17 127 53M37 52 159 26" stroke="#9fb3c4" stroke-width="1.5"/><circle class="lp" cx="110" cy="92" r="46" fill="#f47738" opacity=".28"/><rect x="96" y="76" width="28" height="28" rx="14" fill="#ffb37f"/><rect x="100" y="60" width="20" height="18" fill="#6a757d"/><rect x="62" y="104" width="96" height="316" rx="8" fill="#f47738"/><rect x="62" y="104" width="22" height="316" rx="8" fill="#d95f22"/><rect x="76" y="122" width="68" height="92" rx="4" fill="#fff"/><path d="M110 134v34M96 152l14 18 14-18" fill="none" stroke="#0b0c15" stroke-width="6"/><text x="110" y="202" text-anchor="middle" font-size="22" font-weight="700" fill="#0b0c15" font-family="Arial">999</text><circle cx="110" cy="278" r="42" fill="#0b0c15"/><circle class="bt" cx="110" cy="278" r="33" fill="#ffd9c2"/><path d="M92 282l18-16 18 16M97 280v16h26v-16" fill="none" stroke="#0b0c15" stroke-width="5" stroke-linejoin="round"/><ellipse cx="110" cy="424" rx="104" ry="15" fill="#33445a"/></svg></a></div></div></main>';
    document.querySelector('.nf code').textContent = decodeURIComponent(location.pathname);
    return;
  }
  // 旧网址
  var to = me.getAttribute('data-go');
  if (to) {
    document.title = one(nameOf(to));
    show(sign(['本页已经迁移，正在前往', 'Ta torma kavo kamba mela'], nameOf(to), bless, '<a href="' + to + '">' + one(['立即前往', 'Trava']) + '</a>'));
    setTimeout(function () { location.replace(to); }, 1400);
    return;
  }
  // 加载中：网页准备好以后会自己换掉 #app 里的内容
  var here = site(location.href), fresh = false;
  try { fresh = Date.now() - sessionStorage.getItem('go-t') < 8000; sessionStorage.removeItem('go-t'); } catch (e) { /* 无痕模式 */ }
  if (app && !app.children.length) {
    app.innerHTML = sign(fresh ? ['服务从这里开始', 'Al servo fondra ta mela'] : ['正在加载', 'Al torma kesta venra'], S[here], here === 'rail' ? ['独立运营的公司，不是政府网站', 'Un merkorpa librik, ni un ofra de gover'] : ['阿特利尔联邦共和国', 'Publika Keltik de Ataliar'], '<span id="gol">' + one(['正在加载', 'Al torma kesta venra']) + '</span>', !fresh);
    setTimeout(function () { var g = document.getElementById('gol'); if (g) g.innerHTML = one(['加载时间过长。', 'Al torma ni venra. ']) + ' <a href="">' + one(['重试', 'Re-trava']) + '</a>'; }, 15000);
  }
  // 点击链接：去另一个机构的网站时立起路牌，同一网站内只走一条橙线
  addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.href.indexOf(root) || (u.pathname === location.pathname && u.search === location.search)) return;
    var s = site(u.href);
    if (s === here) { setTimeout(function () { document.documentElement.classList.add('going'); }, 180); return; }
    e.preventDefault();
    try { sessionStorage.setItem('go-t', Date.now() + 900); } catch (x) { /* 无痕模式 */ }
    show(sign([S[here][0] + '的服务到此结束，前方是', 'Al servo de ' + S[here][1] + ' fina ta mela'], S[s], bless, s === 'rail' ? one(['国家铁路是独立运营的公司，不是政府网站', 'Un merkorpa librik, ni un ofra de gover']) : one(['正在前往', 'Vira kesta trava'])));
    setTimeout(function () { location.href = u.href; }, 1000);
  });
  addEventListener('pageshow', function (e) { if (!e.persisted) return; document.documentElement.classList.remove('going'); var g = document.getElementById('goo'); if (g) g.remove(); });
})();

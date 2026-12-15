
const db = JSON.parse(document.getElementById('data').textContent);
const $ = (s, el = document) => el.querySelector(s);
const main = $('#main');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const by = (list) => new Map(list.map((x) => [x.id, x]));
const titles = by(db.titles), chars = by(db.characters), unis = by(db.universes);

const COLORS = ['#ffd166', '#ff6b6b', '#5cc8ff', '#c792ff', '#7ee0a3', '#ff9f5a', '#ff8fc7', '#a8c0ff', '#e6e08a'];
const groups = [...new Set(db.titles.map((t) => t.group))].sort((a, b) => (b === 'MCU') - (a === 'MCU'));
const color = (g) => g === 'MCU' ? '#bfe4ff' : COLORS[(groups.indexOf(g) - 1) % COLORS.length];
const KIND = { hero: 'Anh hùng', villain: 'Phản diện', ally: 'Đồng minh, nhân vật phụ', cameo: 'Xuất hiện ngắn' };
const TYPE = { film: 'Phim', series: 'Series', special: 'Tập đặc biệt' };

const store = { get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* chế độ riêng tư */ } } };
const ui = { sort: store.get('sort', 'story'), lane: 'MCU' };
const year = (t) => t.release?.slice(0, 4) ?? 'Chưa có ngày';
const date = (t) => t.release ? t.release.split('-').reverse().join('/') : 'chưa công bố';
const sorted = (list) => [...list].sort((a, b) => ui.sort === 'story'
  ? (a.order ?? 1e9) - (b.order ?? 1e9) || (a.release ?? '9').localeCompare(b.release ?? '9')
  : (a.release ?? '9').localeCompare(b.release ?? '9'));
const after = new Map(db.titles.map((t) => [t.id, []]));
for (const t of db.titles) for (const l of t.links) after.get(l.to).push({ ...l, to: t.id });

// Ảnh tải từ Wikimedia; không tải được thì gỡ thẻ img, giao diện tự về dạng chữ
const img = (im, cls = '') => im ? `<img class="${cls}" src="${esc(im.src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : '';
const poster = (t) => img(db.images.titles[t.id], 'poster');
const actorImg = (actor) => db.images.people[actorKey(actor)];
document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);
const credit = (im) => im.license ? `<a href="${esc(im.page)}" rel="noopener">Ảnh: ${esc(im.by)}, ${esc(im.license)}</a>` : `<a href="${esc(im.page)}" rel="noopener">Ảnh: Wikipedia, © chủ sở hữu</a>`;
const fold = (name, body) => body ? `<details><summary>${name}</summary>${body}</details>` : '';
const list = (items) => items?.length ? `<ul class="lines">${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';

/* ---------- vẽ dải sáng ---------- */
const still = matchMedia('(prefers-reduced-motion:reduce)');
const wave = (x, y) => y + 7 * Math.sin(x * 0.006 + y) + 4 * Math.sin(x * 0.017 + y * 2);
const stars = Array.from({ length: 260 }, (_, i) => [(i * 7919) % 1000 / 1000, (i * 104729) % 997 / 997, i % 11 ? 0.7 : 1.6]);
let stop = () => {};

function animate(canvas, paint) {
  const ctx = canvas.getContext('2d');
  let raf = 0, last = -99, dirty = true;
  const size = new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); dirty = true;
  });
  size.observe(canvas);
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    if (!dirty && (still.matches || now - last < 33)) return;
    last = now; dirty = false;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    paint(ctx, w, h, still.matches ? 0 : now / 1000);
  };
  raf = requestAnimationFrame(loop);
  stop = () => { cancelAnimationFrame(raf); size.disconnect(); stop = () => {}; };
  return () => { dirty = true; };
}

function sky(ctx, w, h, shift) {
  ctx.fillStyle = '#dfe9ff';
  for (const [x, y, r] of stars) { ctx.beginPath(); ctx.arc(((x * w - shift * 0.06 * r) % w + w) % w, y * h, r, 0, 7); ctx.fill(); }
}

// points: mảng [x, y]; thick: độ dày lõi
function glow(ctx, points, col, thick, t) {
  ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = col;
  for (let i = 9; i > 0; i--) { // nhiều lớp mờ chồng nhau thay cho blur, đỡ tốn máy
    ctx.globalAlpha = 0.05; ctx.lineWidth = thick * (0.9 + i * 0.42); ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  }
  ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.beginPath();
  const half = (x, s) => thick * (0.32 + 0.2 * Math.sin(x * 0.02 + s + t * 1.3) + 0.12 * Math.sin(x * 0.07 - t * 2 + s));
  points.forEach(([x, y, k = x], i) => i ? ctx.lineTo(x, y - half(k, 0)) : ctx.moveTo(x, y - half(k, 0)));
  for (let i = points.length - 1; i >= 0; i--) { const [x, y, k = x] = points[i]; ctx.lineTo(x, y + half(k, 2)); }
  ctx.fill();
}

/* ---------- trang dòng thời gian: dòng chính và các nhánh tách ra ---------- */
// Như cảnh Ancient One chỉ cho Hulk: một dòng chính, nhánh nào lệch đi thì tách ra thành đường riêng.
const STEP = 100, CURVE = 150, GAP = 5; // cách nhau quá GAP phim thì nhánh tách thành đoạn mới
const PHASE = (t) => t.group === 'MCU' && t.phase ? t.phase : null;
const smooth = (k) => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);

function timeline() {
  const all = ui.lane === 'all';
  const items = db.titles.filter((t) => all || t.group === ui.lane);
  const count = new Map();
  for (const t of items) if (t.universe) count.set(t.universe, (count.get(t.universe) ?? 0) + 1);
  // Xem tất cả: mỗi nhóm phim là một nhánh. Xem một nhóm: mỗi vũ trụ là một nhánh.
  const MAIN = all ? 'MCU' : [...count].sort((a, b) => b[1] - a[1])[0]?.[0];
  const keyOf = (t) => all ? t.group : t.universe ?? MAIN;
  const nameOf = (k) => all ? k : unis.get(k)?.name ?? k;
  const keys = [...new Set(items.map(keyOf))].filter((k) => k !== MAIN);
  const tint = (k) => k === MAIN ? (all || ui.lane === 'MCU' ? '#bfe4ff' : color(ui.lane)) : all ? color(k) : COLORS[keys.indexOf(k) % COLORS.length];
  const saved = `an:${ui.lane}`, hidden = new Set(JSON.parse(store.get(saved, '[]')));
  const list = sorted(items.filter((t) => !hidden.has(keyOf(t))));

  const x = new Map(list.map((t, i) => [t.id, 190 + i * STEP]));
  // Mỗi đoạn nhánh: tách khỏi dòng chính, chạy qua vài phim rồi tắt
  const segs = [], segOf = new Map();
  for (const t of list) {
    const k = keyOf(t), last = segs.findLast((g) => g.k === k);
    if (k === MAIN) continue;
    const g = last && x.get(t.id) - last.to <= GAP * STEP ? last : (segs.push({ k, from: x.get(t.id) - (all ? 70 : CURVE + 110) }), segs.at(-1));
    g.to = x.get(t.id) + 70; segOf.set(t.id, g);
  }
  // Mỗi nhánh một hàng cố định, xen kẽ trên/dưới dòng chính, nhánh nhiều phim nằm gần dòng chính
  const shown = keys.filter((k) => !hidden.has(k)).sort((a, b) => items.filter((t) => keyOf(t) === b).length - items.filter((t) => keyOf(t) === a).length);
  // Dòng chính trên cùng, mỗi nhánh một hàng bên dưới; poster nằm ngay trên đường
  const row = new Map(shown.map((k, i) => [k, i + 1]));
  const PH = all ? 64 : 92, BAND = PH + 58;
  const mainY = 62 + PH / 2, H = mainY + shown.length * BAND + PH / 2 + 44, width = list.length * STEP + 300;
  for (const g of segs) g.level = row.get(g.k);
  const main0 = { k: MAIN, from: 0, to: width, level: 0 }, lines = [main0, ...segs];
  const yOf = (g) => mainY + g.level * BAND;

  // Đường cong đi từ dòng chính sang tầng của nhánh; chấm mỗi 16px, có gợn nhẹ
  const path = ({ from, to, ...g }) => {
    const y = yOf(g), pts = [];
    // Xem một nhóm: nhánh cong ra từ dòng chính. Xem tất cả: các vũ trụ song song, chạy thẳng
    const start = all || g.k === MAIN ? y : mainY, bend = Math.max(CURVE, (y - mainY) * 0.6);
    for (let px = from; px <= from + bend; px += 10) pts.push(`${px},${(start + (y - start) * smooth((px - from) / bend)).toFixed(1)}`);
    return `M${pts.join('L')}L${to},${y}`;
  };
  const line = (g, i) => `<path id="l${i}" d="${path(g)}"/><g stroke="${tint(g.k)}"><use href="#l${i}" stroke-width="30" opacity=".06"/><use href="#l${i}" stroke-width="18" opacity=".1"/><use href="#l${i}" stroke-width="9" opacity=".22"/></g><use href="#l${i}" stroke="#fff" stroke-width="${g.k === MAIN ? 3.5 : 2.5}"/>`;
  const rows = [main0, ...shown.map((k) => ({ k, level: row.get(k) }))];
  const guide = rows.map((g) => `<line x1="0" x2="${width}" y1="${yOf(g)}" y2="${yOf(g)}" stroke="${tint(g.k)}" stroke-width="1" opacity=".22" stroke-dasharray="2 8"/>`).join('');
  const label = (g) => `<div class="lane" style="--c:${tint(g.k)};top:${yOf(g) - 11}px">${esc(nameOf(g.k))}${g.k === MAIN ? ' · dòng chính' : ''}</div>`;
  // Dải nền chia Phase khi xếp theo ngày chiếu (MCU ra mắt theo đúng thứ tự Phase)
  const runs = [];
  if (ui.sort === 'release') for (const t of list) { const ph = PHASE(t); if (!ph) continue; const r = runs.at(-1); if (r?.ph === ph) r.to = x.get(t.id); else runs.push({ ph, saga: t.saga, from: x.get(t.id), to: x.get(t.id) }); }
  const bands = runs.map((r) => `<div class="phase ${r.ph % 2 ? '' : 'alt'}" style="left:${r.from - STEP / 2}px;width:${r.to - r.from + STEP}px"><b>Phase ${r.ph}</b><small>${esc(r.saga ?? '')}</small></div>`).join('');
  let prev;
  const nodes = list.map((t) => {
    const yr = ui.sort === 'story' ? (t.order === null ? '?' : t.setIn && !/^\d{4}/.test(t.setIn) ? '' : t.order < 0 ? `${-Math.floor(t.order)} TCN` : Math.floor(t.order)) : year(t);
    const tick = yr !== '' && yr !== prev ? `<div class="tick" style="left:${x.get(t.id)}px">${esc(yr)}</div>` : '';
    if (yr !== '') prev = yr;
    const k = keyOf(t), px = x.get(t.id), g = segOf.get(t.id) ?? main0;
    return `${tick}<a class="node ${t.status}" href="#phim-${t.id}" style="left:${px}px;top:${yOf(g)}px;--c:${tint(k)}"><span>${PHASE(t) ? `<em>P${PHASE(t)}</em>` : ''}${poster(t) || '<i></i>'}<b>${esc(t.title)}</b><small>${ui.sort === 'story' ? esc(t.setIn ?? 'Chưa rõ năm') : esc(date(t))}</small></span></a>`;
  }).join('');

  main.innerHTML = `<div class="bar">
    <select id="sort" aria-label="Thứ tự"><option value="story">Theo mạch truyện</option><option value="release">Theo ngày chiếu, chia Phase</option></select>
    <select id="lane" aria-label="Vũ trụ">${['MCU', 'all', ...groups.slice(1)].map((g) => `<option value="${esc(g)}">${g === 'all' ? 'Tất cả vũ trụ' : esc(g)}</option>`).join('')}</select>
    <a href="#danh-sach">Xem dạng danh sách</a></div>
    <div class="chips" role="group" aria-label="Bật tắt các nhánh"><span style="--c:${tint(MAIN)}">${esc(nameOf(MAIN))}: dòng chính</span>${keys.map((k) => `<button type="button" aria-pressed="${!hidden.has(k)}" data-k="${esc(k)}" style="--c:${tint(k)}">${esc(nameOf(k))} <small>${items.filter((t) => keyOf(t) === k).length}</small></button>`).join('')}</div>
    <div class="stage ${all ? 'all' : ''}" style="--ph:${PH}px">${rows.map(label).join('')}<div class="scroller" tabindex="0" role="region" aria-label="Dòng thời gian, cuộn ngang"><div class="track" style="width:${width}px;height:${H}px">${bands}
    <svg width="${width}" height="${H}" aria-hidden="true">${guide}${lines.map(line).join('')}</svg>${nodes}</div></div></div>`;
  $('#sort').value = ui.sort; $('#lane').value = ui.lane;
  $('#sort').onchange = (e) => { ui.sort = e.target.value; store.set('sort', ui.sort); timeline(); $('#sort').focus(); };
  $('#lane').onchange = (e) => { ui.lane = e.target.value; timeline(); $('#lane').focus(); };
  for (const b of main.querySelectorAll('.chips button')) b.onclick = () => {
    hidden.has(b.dataset.k) ? hidden.delete(b.dataset.k) : hidden.add(b.dataset.k);
    store.set(saved, JSON.stringify([...hidden])); timeline(); main.querySelector(`.chips [data-k="${CSS.escape(b.dataset.k)}"]`).focus();
  };

  const scroller = $('.scroller'), key = ui.lane + ui.sort;
  if (ui.scroll?.key === key) scroller.scrollLeft = ui.scroll.x;
  scroller.onscroll = () => { ui.scroll = { key, x: scroller.scrollLeft }; };
  // Kéo bằng chuột để cuộn ngang; kéo rồi thì không tính là bấm vào phim
  let drag = null;
  scroller.onpointerdown = (e) => { if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, left: scroller.scrollLeft, moved: false }; };
  addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) drag.moved = true; if (drag.moved) scroller.scrollLeft = drag.left - dx; });
  addEventListener('pointerup', () => { if (drag?.moved) scroller.addEventListener('click', (e) => e.preventDefault(), { capture: true, once: true }); drag = null; });
  scroller.ondragstart = (e) => e.preventDefault();
  scroller.addEventListener('wheel', (e) => {
    // Con lăn dọc cuộn dải ngang khi dải vừa màn hình; tới hai đầu thì trả lại cho trang
    if (H > innerHeight - 160 || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.ctrlKey) return;
    const end = scroller.scrollWidth - scroller.clientWidth, sx = scroller.scrollLeft;
    if ((e.deltaY > 0 && sx < end - 1) || (e.deltaY < 0 && sx > 0)) { e.preventDefault(); scroller.scrollLeft += e.deltaY; }
  }, { passive: false });
}

/* ---------- trang phim: mở nhánh ---------- */
const order = (a, b) => (a.strength === 'nice') - (b.strength === 'nice') || (titles.get(a.to).release ?? '9').localeCompare(titles.get(b.to).release ?? '9');
const card = (l, dir, i) => { const t = titles.get(l.to); return `<a href="#phim-${t.id}" class="${l.strength}" style="--c:${color(t.group)};--from:${dir}px;animation-delay:${i * 50}ms">${poster(t)}<span><b>${esc(t.title)}</b> <small>${year(t)}</small><br>${esc(l.why)}</span></a>`; };
const person = (m) => { const c = chars.get(m.c), im = db.images.characters[m.c] ?? actorImg(m.actor); return `<li>${img(im) || '<i></i>'}<div><a href="#nv-${m.c}">${esc(c.name)}</a><br><small>${esc([m.actor, KIND[m.kind]].filter(Boolean).join(' · '))}</small><br>${esc(m.role)}</div></li>`; };

function film(t) {
  const before = [...t.links].sort(order), next = [...after.get(t.id)].sort(order);
  const MAX = 3, CAST = 8;
  const side = (links, name, dir, none) => `<div class="branch" data-side="${dir}"><h2>${name}</h2>${links.slice(0, MAX).map((l, i) => card(l, dir, i)).join('') || `<p>${none}</p>`}${links.length > MAX ? `<button class="more">Mở thêm ${links.length - MAX} nhánh</button>` : ''}</div>`;
  const pre = prerequisites(titles, t.id), u = unis.get(t.universe), events = db.events.filter((e) => e.titles.includes(t.id)), im = db.images.titles[t.id];
  const facts = [t.status === 'upcoming' ? `Dự kiến chiếu ${date(t)}` : `Chiếu ${date(t)}`, t.setIn && `Diễn ra: ${t.setIn}`, t.director && `Đạo diễn: ${t.director}`, t.runtime].filter(Boolean);
  main.innerHTML = `<div class="stage focus" style="--c:${color(t.group)}"><canvas aria-hidden="true"></canvas><div class="cols">
    ${side(before, 'Cần biết trước', 40, 'Không cần xem phim nào trước.')}
    <div class="core">${poster(t)}<h1>${esc(t.title)}</h1><p>${year(t)}${PHASE(t) ? ` · Phase ${PHASE(t)}` : ''} · ${u ? `<a href="#vt-${u.id}">${esc(u.name)}</a>` : 'Chưa công bố vũ trụ'}</p></div>
    ${side(next, 'Dẫn tới', -40, 'Chưa có phim nào nối tiếp.')}
  </div></div>
  <div class="wrap read"><p class="lead">${esc(t.synopsis)}</p><p><small>${esc(facts.join(' · '))}</small></p>
    ${fold('Diễn biến chi tiết (lộ nội dung)', list(t.plot))}
    ${fold('Kết phim và cảnh after-credit (lộ nội dung)', (t.ending ? `<p>${esc(t.ending)}</p>` : '') + list(t.credits))}
    ${fold('Chi tiết thú vị', list(t.facts))}
    ${fold(`Xem trước cho đủ: ${pre.length} phim`, pre.length ? `<ol class="steps">${pre.map((p) => `<li><span><a href="#phim-${p.id}">${esc(p.title)}</a> <small>${year(p)}</small></span></li>`).join('')}</ol>` : '')}
    ${fold('Sự kiện, đồ vật và tổ chức liên quan', events.map((e) => `<p><b>${esc(e.name)}</b> <small>${esc(e.when)}</small><br>${esc(e.desc)}</p>`).join(''))}
    <h2>Nhân vật</h2><ul class="cast">${t.cast.slice(0, CAST).map(person).join('')}</ul>${t.cast.length > CAST ? `<button class="more" id="allcast">Xem cả ${t.cast.length} nhân vật</button>` : ''}
    ${fold('Nguồn và ghi chú', `${t.note ? `<p>${esc(t.note)}</p>` : ''}<ul class="lines">${t.sources.map((x) => `<li><a href="${esc(x)}" rel="noopener">${esc(decodeURIComponent(x.replace(/^https:\/\/(www\.)?/, '')))}</a></li>`).join('')}${im ? `<li>${credit(im)}</li>` : ''}</ul>`)}
  </div>`;
  if ($('#allcast')) $('#allcast').onclick = (e) => { const ul = $('.cast'); ul.insertAdjacentHTML('beforeend', t.cast.slice(CAST).map(person).join('')); e.target.remove(); ul.children[CAST].querySelector('a').focus(); };
  const stage = $('.stage'), core = $('.core');
  for (const b of main.querySelectorAll('.branch .more')) b.onclick = () => {
    const left = b.parentElement.dataset.side === '40', list = (left ? before : next).slice(MAX);
    b.insertAdjacentHTML('beforebegin', list.map((l, i) => card(l, left ? 40 : -40, i)).join(''));
    const first = b.parentElement.querySelectorAll('a')[MAX]; b.remove(); first.focus();
  };
  const t0 = performance.now();
  animate($('canvas', stage), (ctx, w, h, time) => {
    sky(ctx, w, h, 0);
    const o = stage.getBoundingClientRect(), c = core.getBoundingClientRect(), cx = c.left - o.left + c.width / 2, cy = c.top - o.top + c.height / 2;
    const narrow = innerWidth <= 760, grown = still.matches ? 1 : Math.min(1, (performance.now() - t0) / 700);
    if (!narrow) { const line = []; for (let x = -20; x <= w + 20; x += 10) line.push([x, cy + wave(x, 0)]); glow(ctx, line, color(t.group), 16, time); }
    for (const a of main.querySelectorAll('.branch a')) {
      const r = a.getBoundingClientRect(), left = a.parentElement.dataset.side === '40';
      const ex = (narrow || !left ? r.left : r.right) - o.left, ey = r.top - o.top + r.height / 2;
      const p = narrow ? [[18, cy], [18, cy], [18, ey], [ex, ey]] : [[cx, cy], [cx + (ex - cx) * 0.75, cy], [cx + (ex - cx) * 0.55, ey], [ex, ey]];
      const pts = [];
      for (let s = 0; s <= grown + 1e-6; s += 0.04) { const q = 1 - s, f = (k) => q ** 3 * p[0][k] + 3 * q * q * s * p[1][k] + 3 * q * s * s * p[2][k] + s ** 3 * p[3][k]; pts.push([f(0), f(1), s * 400 + ey]); }
      if (pts.length > 1) glow(ctx, pts, a.style.getPropertyValue('--c'), (a.classList.contains('must') ? 7 : 3.5) / (narrow ? 2.5 : 1), time);
    }
  });
}

/* ---------- các trang còn lại ---------- */
const jumpsAll = crossings(db.titles, chars);
function multiverse(id) {
  const own = new Map(db.universes.map((u) => [u.id, sorted(db.titles.filter((t) => t.universe === u.id))]));
  const block = (u) => {
    const films = own.get(u.id), came = jumpsAll.filter((j) => j.to === u.id), went = jumpsAll.filter((j) => j.from === u.id);
    const li = (j, home) => `<li><a href="#nv-${j.char.id}">${esc(j.char.name)}</a>${home ? ` <small>(gốc: ${esc(unis.get(j.from).name)})</small>` : ''}, trong <a href="#phim-${j.title.id}">${esc(j.title.title)}</a></li>`;
    return `<section class="uni" id="u-${u.id}" tabindex="-1" style="--c:${color(films[0]?.group ?? 'MCU')}"><h2>${esc(u.name)}</h2><p><small>${esc(u.designation ?? 'Không có số hiệu')}${/^Earth-\d/.test(u.designation) ? (u.official ? ', số hiệu chính thức' : ', số hiệu quy ước') : ''}${u.source ? ` · <a href="${esc(u.source)}" rel="noopener">Nguồn</a>` : ''}</small></p><p>${esc(u.desc)}</p>
    ${films.length ? `<div class="strip">${films.map((t) => `<a href="#phim-${t.id}">${poster(t)}<span>${esc(t.title)}</span></a>`).join('')}</div>` : ''}
    ${fold(`${came.length} nhân vật từ vũ trụ khác góp mặt`, came.map((j) => li(j, true)).join('') && `<ul class="lines">${came.map((j) => li(j, true)).join('')}</ul>`)}${fold(`${went.length} lần nhân vật ở đây sang phim vũ trụ khác`, went.length ? `<ul class="lines">${went.map((j) => li(j)).join('')}</ul>` : '')}</section>`;
  };
  const big = db.universes.filter((u) => own.get(u.id).length).sort((a, b) => own.get(b.id).length - own.get(a.id).length), small = db.universes.filter((u) => !own.get(u.id).length);
  main.innerHTML = `<div class="wrap"><h1>Đa vũ trụ</h1><p class="lead">Mỗi vũ trụ là một dòng thời gian riêng. Phim được xếp theo bối cảnh chính của nó.</p><p><button class="more" id="lanes">Xem các dòng chạy song song</button></p>${big.map(block).join('')}<h2>Các nhánh và cõi chỉ ghé qua</h2>${small.map(block).join('')}</div>`;
  $('#lanes').onclick = () => { ui.lane = 'all'; location.hash = 'dong-thoi-gian'; };
  if (id) { const el = document.getElementById(`u-${id}`); el.scrollIntoView(); scrollBy(0, -80); el.focus({ preventScroll: true }); }
}

const seen = new Map(db.characters.map((c) => [c.id, []]));
for (const t of db.titles) for (const m of t.cast) seen.get(m.c).push({ t, m });
const people = [...db.characters].sort((a, b) => seen.get(b.id).length - seen.get(a.id).length || a.name.localeCompare(b.name));
const chIndex = people.map((c) => indexDoc(c, [[c.name, 3], [[...new Set(seen.get(c.id).map((x) => x.m.actor))].join(' '), 2]]));

// Ảnh trong phim nếu có, không thì ảnh diễn viên đóng nhiều lần nhất
const face = (c) => {
  if (db.images.characters[c.id]) return db.images.characters[c.id];
  const n = new Map();
  for (const { m } of seen.get(c.id)) { const k = actorKey(m.actor); if (db.images.people[k]) n.set(k, (n.get(k) ?? 0) + 1); }
  return db.images.people[[...n].sort((a, b) => b[1] - a[1])[0]?.[0]];
};

function characters() {
  const PAGE = 60;
  main.innerHTML = `<div class="wrap"><h1>Nhân vật</h1><input id="cf" type="search" placeholder="Lọc ${db.characters.length} nhân vật theo tên hoặc diễn viên" aria-label="Lọc nhân vật"><ul class="grid" id="cg"></ul><button class="more" id="cm">Hiện thêm</button></div>`;
  let found = people, shown = 0;
  const add = () => {
    $('#cg').insertAdjacentHTML('beforeend', found.slice(shown, shown + PAGE).map((c) => `<li><a href="#nv-${c.id}">${img(face(c)) || '<i></i>'}<span><b>${esc(c.name)}</b><br><small>${esc(unis.get(c.universe).name)}</small></span></a></li>`).join(''));
    shown += PAGE; $('#cm').hidden = shown >= found.length;
  };
  add(); $('#cm').onclick = add;
  $('#cf').oninput = (e) => { found = e.target.value.trim() ? search(chIndex, e.target.value, 60) : people; shown = 0; $('#cg').innerHTML = found.length ? '' : '<li>Không có nhân vật nào khớp. Thử gõ ít chữ hơn.</li>'; add(); };
}

function character(c) {
  const root = c.variantOf ?? c.id, variants = db.characters.filter((x) => x.id !== c.id && (x.variantOf === root || x.id === root));
  const apps = sorted(seen.get(c.id).map((x) => x.t)), role = new Map(seen.get(c.id).map((x) => [x.t.id, x.m])), im = face(c);
  const actors = [...new Set(seen.get(c.id).map((x) => x.m.actor).filter(Boolean))];
  main.innerHTML = `<div class="wrap read"><div class="who">${img(im)}<div><h1>${esc(c.name)}</h1><p><small>${esc(actors.join(', '))}</small></p><p class="lead">${esc(c.bio)}</p><p>Vũ trụ gốc: <a href="#vt-${c.universe}">${esc(unis.get(c.universe).name)}</a></p>${im ? `<p><small>${im.license ? 'Ảnh diễn viên. ' : ''}${credit(im)}</small></p>` : ''}</div></div>
  ${[['origin', 'Nguồn gốc'], ['powers', 'Sức mạnh và vì sao có'], ['family', 'Gia đình và quá khứ'], ['comics', 'Trong truyện tranh']].map(([k, n]) => c[k] ? `<h2>${n}</h2><p>${esc(c[k])}</p>` : '').join('')}
  ${variants.length ? `<h2>Biến thể ở vũ trụ khác</h2><ul class="lines">${variants.map((v) => `<li><a href="#nv-${v.id}">${esc(v.name)}</a> <small>${esc(unis.get(v.universe).name)}</small></li>`).join('')}</ul>` : ''}
  <h2>Xuất hiện trong ${apps.length} phim, series</h2><ul class="cast one">${apps.map((t) => `<li>${poster(t) || '<i></i>'}<div><a href="#phim-${t.id}">${esc(t.title)}</a> <small>${year(t)}</small><br>${esc(role.get(t.id).role)}</div></li>`).join('')}</ul></div>`;
}

function listing() {
  main.innerHTML = `<div class="wrap read"><h1>${db.titles.length} phim và series</h1><p><select id="sort" aria-label="Thứ tự"><option value="story">Theo mạch truyện</option><option value="release">Theo ngày chiếu</option></select></p>
  <ul class="cast one">${sorted(db.titles).map((t) => `<li>${poster(t) || '<i></i>'}<div><a href="#phim-${t.id}">${esc(t.title)}</a><br><small>${TYPE[t.type]} · chiếu ${esc(date(t))} · diễn ra: ${esc(t.setIn ?? 'chưa rõ')}</small></div></li>`).join('')}</ul></div>`;
  $('#sort').value = ui.sort;
  $('#sort').onchange = (e) => { ui.sort = e.target.value; store.set('sort', ui.sort); listing(); $('#sort').focus(); };
}

/* ---------- điều hướng, tìm kiếm ---------- */
// Tên tiếng Việt người xem hay gõ; không suy ra được từ tên tiếng Anh
const ALIAS = { 'iron-man': 'Người Sắt', 'captain-america': 'Đội trưởng Mỹ', 'spider-man': 'Người Nhện', 'spider-man-raimi': 'Người Nhện', 'spider-man-webb': 'Người Nhện', 'black-panther': 'Báo Đen', 'black-widow': 'Góa Phụ Đen', 'ant-man': 'Người Kiến', hulk: 'Người Khổng Lồ Xanh', 'scarlet-witch': 'Phù Thủy Đỏ', thor: 'Thần Sấm', 'wolverine-fox': 'Người Sói', 'winter-soldier': 'Chiến Binh Mùa Đông' };
let booted = false;
function route() {
  stop();
  const h = location.hash.slice(1), [, kind, id] = h.match(/^(phim|nv|vt)-(.+)$/) ?? [];
  scrollTo(0, 0);
  let tab = 'dong-thoi-gian', name = '';
  if (kind === 'phim' && titles.has(id)) { film(titles.get(id)); name = titles.get(id).title; }
  else if (kind === 'nv' && chars.has(id)) { character(chars.get(id)); tab = 'nhan-vat'; name = chars.get(id).name; }
  else if (h === 'da-vu-tru' || (kind === 'vt' && unis.has(id))) { multiverse(id); tab = 'da-vu-tru'; name = 'Đa vũ trụ'; }
  else if (h === 'nhan-vat') { characters(); tab = h; name = 'Nhân vật'; }
  else if (h === 'danh-sach') { listing(); name = 'Danh sách'; }
  else timeline();
  for (const a of document.querySelectorAll('nav a')) a.hash === `#${tab}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  document.title = name ? `${name} | Dòng thời gian Marvel` : 'Dòng thời gian Marvel';
  if (booted && kind !== 'vt') main.focus({ preventScroll: true });
  booted = true;
}
addEventListener('hashchange', route);

const index = [
  ...[...db.titles].sort((a, b) => (b.group === 'MCU') - (a.group === 'MCU')).map((t) => indexDoc({ href: `phim-${t.id}`, text: t.title, sub: `${TYPE[t.type]}, ${year(t)}` }, [[t.title, 4], [`${t.group} ${year(t)}`, 1], [t.cast.map((m) => `${chars.get(m.c).name} ${m.actor}`).join(' '), 1]])),
  ...people.map((c) => indexDoc({ href: `nv-${c.id}`, text: c.name, sub: `Nhân vật, ${unis.get(c.universe).name}` }, [[c.name, 3], [ALIAS[c.id] ?? '', 3], [[...new Set(seen.get(c.id).map((x) => x.m.actor))].join(' '), 2]])),
];
const q = $('#q'), hits = $('#hits');
const close = () => { hits.hidden = true; };
q.oninput = q.onfocus = () => {
  hits.hidden = !q.value.trim();
  if (!hits.hidden) hits.innerHTML = search(index, q.value).map((d) => `<a href="#${d.href}">${esc(d.text)}<br><small>${esc(d.sub)}</small></a>`).join('') || '<p>Không tìm thấy. Thử tên tiếng Anh của phim hoặc tên diễn viên.</p>';
};
hits.onclick = (e) => { if (e.target.closest('a')) { q.value = ''; close(); } };
$('.find').onkeydown = (e) => {
  const links = [...hits.querySelectorAll('a')], i = links.indexOf(document.activeElement);
  if (e.key === 'Escape') { close(); q.focus(); close(); }
  if (e.key === 'Enter' && e.target === q && links[0]) links[0].click();
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); (links[i + (e.key === 'ArrowDown' ? 1 : -1)] ?? q).focus(); }
};
document.addEventListener('click', (e) => { if (!e.target.closest('.find')) close(); });
route();

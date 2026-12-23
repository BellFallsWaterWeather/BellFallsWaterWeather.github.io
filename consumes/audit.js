/* Raid Consume Audit — runs on a Warcraft Logs (Forever) report page via the bookmarklet.
   Reads the report the same way the WCL site does, counts consumables per player,
   then hands the result to https://bellfallswaterweather.github.io/consumes/ for pricing. */
(async function () {
  const SITE = 'https://bellfallswaterweather.github.io/consumes/';
  const m = location.pathname.match(/\/reports\/([A-Za-z0-9]+)/);
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;z-index:2147483647;top:16px;right:16px;width:320px;padding:16px 18px;border-radius:12px;' +
    'background:#14161c;color:#e8e6e3;font:14px/1.45 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.6);border:1px solid #3a3f4b';
  const say = (html) => { box.innerHTML = '<div style="font-weight:700;color:#f0c94a;margin-bottom:6px">Raid Consume Audit</div>' + html; };
  document.body.appendChild(box);
  if (!/warcraftlogs\.com$/.test(location.hostname) || !m) {
    say('Open a Warcraft Logs report first (a link with <b>/reports/…</b>), then click the bookmark again.' + closeBtn());
    wireClose(); return;
  }
  const CODE = m[1];

  const M = {
    17628:['Flask of Supreme Power','Flask'],17626:['Flask of the Titans','Flask'],17627:['Flask of Distilled Wisdom','Flask'],17629:['Flask of Chromatic Resistance','Flask'],1293742:['Flask of Natural Precision','Flask'],1293741:['Flask of Natural Aggression','Flask'],
    11390:['Arcane Elixir','Elixir'],1250931:['Elixir of Greater Fortitude','Elixir'],1245249:['Elixir of Minor Force','Elixir'],1250972:['Elixir of Nature Power','Elixir'],1250932:['Elixir of Wicked Regeneration','Elixir'],17538:['Elixir of the Mongoose','Elixir'],1250920:['Elixir of the Phalanx','Elixir'],7844:['Elixir of Firepower','Elixir'],17539:['Greater Arcane Elixir','Elixir'],1250926:["Greater Cleric's Elixir",'Elixir'],11396:['Elixir of Greater Intellect','Elixir'],1250948:['Greater Mageblood Elixir','Elixir'],1250944:['Lesser Mageblood Elixir','Elixir'],11405:['Elixir of Greater Strength','Elixir'],11474:['Elixir of Shadow Power','Elixir'],1310077:['Elixir of Holy Power','Elixir'],11371:['Gift of Arthas','Elixir'],3223:["Troll's Blood Elixir",'Elixir'],16591:['Noggenfogger Elixir','Elixir'],16593:['Noggenfogger Elixir','Elixir'],16595:['Noggenfogger Elixir','Elixir'],11348:['Elixir of Superior Defense','Elixir'],11406:['Elixir of Demonslaying','Elixir'],
    16326:['Juju Ember','Juju'],16329:['Juju Might','Juju'],16323:['Juju Power','Juju'],16325:['Juju Chill','Juju'],16321:['Juju Escape','Juju'],16322:['Juju Flurry','Juju'],16327:['Juju Guile','Juju'],
    17038:['Winterfall Firewater','Drink'],25804:['Rumsey Rum Black Label','Drink'],22790:["Kreeg's Stout Beatdown",'Drink'],22789:['Gordok Green Grog','Drink'],
    17540:['Greater Stoneshield Potion','Potion'],17534:['Major Healing Potion','Potion'],17531:['Major Mana Potion','Potion'],17530:['Superior Mana Potion','Potion'],11903:['Greater Mana Potion','Potion'],1231578:['Major Discolored Healing Potion','Potion'],1251940:['Major Frenzy Potion','Potion'],1251932:['Major Spellblasting Potion','Potion'],1251931:['Superior Spellblasting Potion','Potion'],1252559:['Potion of Beast Slaying','Potion'],1252558:['Potion of Elemental Purging','Potion'],17549:['Greater Arcane Protection Potion','Potion'],17543:['Greater Fire Protection Potion','Potion'],17546:['Greater Nature Protection Potion','Potion'],17548:['Greater Shadow Protection Potion','Potion'],17544:['Greater Frost Protection Potion','Potion'],11364:['Magic Resistance Potion','Potion'],17528:['Mighty Rage Potion','Potion'],6613:['Great Rage Potion','Potion'],9512:['Thistle Tea','Potion'],15700:['Whipper Root Tuber','Potion'],27869:['Dark Rune','Potion'],16666:['Demonic Rune','Potion'],3169:['Limited Invulnerability Potion','Potion'],6615:['Free Action Potion','Potion'],24364:['Living Action Potion','Potion'],22729:['Major Rejuvenation Potion','Potion'],2379:['Swiftness Potion','Potion'],
    13241:['Goblin Sapper Charge','Engineering'],23063:['Dense Dynamite','Engineering'],12562:['The Big One','Engineering'],19769:['Thorium Grenade','Engineering'],19784:['Dark Iron Bomb','Engineering'],
    1248406:['Well Fed','Food'],1248420:['Well Fed','Food'],1248421:['Well Fed','Food'],1248422:['Well Fed','Food'],1249519:['Well Fed','Food'],1249520:['Well Fed','Food'],1249926:['Well Fed','Food'],1249927:['Well Fed','Food'],
    25120:['Lesser Mana Oil','Weapon'],25121:['Wizard Oil','Weapon'],25122:['Brilliant Wizard Oil','Weapon'],25123:['Brilliant Mana Oil','Weapon'],16138:['Dense Sharpening Stone','Weapon'],16622:['Dense Weightstone','Weapon'],22756:['Elemental Sharpening Stone','Weapon'],1302306:['Imbue Accuracy','Weapon'],1302310:['Imbue Precision','Weapon']
  };
  // buff length in minutes, used to estimate how many were drunk across the night
  const LEN = { Flask:120, Elixir:60, Juju:30, Drink:30, Weapon:30 };
  const SPECIAL = { 'Rumsey Rum Black Label':15, "Kreeg's Stout Beatdown":15, 'Gordok Green Grog':15, 'Juju Might':10, 'Juju Ember':10, 'Juju Chill':10, 'Juju Escape':10, 'Juju Flurry':0.4, 'Noggenfogger Elixir':10, 'Elixir of Minor Force':30 };
  const BUFF = new Set(['Flask','Elixir','Juju','Drink']);
  const TANK = { 25780: 1, 1239570: 1, 20423: 1, 71: 1, 9634: 1, 5487: 1 }; // Righteous Fury, Holy Shield, Seal of Fury, Defensive Stance, (Dire) Bear Form

  // gentle fetch: one request at a time with a short gap; on 'Too Many Requests' wait and try again
  let lastT = 0, chain = Promise.resolve(), pause = 0;
  const tf = (url) => { const run = async () => {
      for (let k = 0; k < 8; k++) {
        const gap = 350 + pause - (Date.now() - lastT); if (gap > 0) await new Promise(z => setTimeout(z, gap));
        lastT = Date.now(); const r = await tf(url);
        if (r.status !== 429 && r.status < 500) { pause = Math.max(0, pause - 50); return r; }
        pause = Math.min(3000, pause + 500); const wait = 15000 * (k + 1);
        say('Warcraft Logs asked us to slow down — waiting ' + Math.round(wait / 1000) + ' s…'); await new Promise(z => setTimeout(z, wait));
      }
      throw new Error('Warcraft Logs is limiting requests right now. Try again in 15 minutes.'); };
    const p = chain.then(run, run); chain = p.catch(() => {}); return p; };
  const INST = z => /Hyjal|Rootspire|Undergrove|Pinnacle of the Dream/.test(z || '') ? 'Hyjal Summit' : (z || '');
  try {
    say('Reading report <b>' + CODE + '</b>…');
    const fp = await tf(`/reports/fights-and-participants/${CODE}/0?lang=en&`).then(r => r.json());
    const players = fp.friendlies.filter(f => !['Pet', 'NPC'].includes(f.type));
    // split the log into raids (contiguous runs of fights in the same instance)
    const segs = []; let last = null;
    for (const f of fp.fights) {
      let k = INST(f.zoneName); if (!k) k = /Onyx/.test(f.name || '') ? "Onyxia's Lair" : (last ? last.key : 'Other');
      if (!last || last.key !== k) { last = { key: k, fights: [] }; segs.push(last); }
      last.fights.push(f);
    }
    for (const g of segs) { g.S = g.fights[0].start_time; g.E = g.fights[g.fights.length - 1].end_time; g.ids = new Set(g.fights.map(f => f.id)); g.bosses = g.fights.filter(f => f.boss > 0).map(f => ({ id: f.id, s: f.start_time, e: f.end_time })); }
    const zones = [...new Set(segs.map(g => g.key))].join(', ');
    const cats = {}; const icons = {}; const jobs = []; const byP = {};
    const bossInfo = {}; for (const g of segs) for (const f of g.fights) if (f.boss > 0) bossInfo[CODE + ':' + f.id] = { name: f.name, kill: !!f.kill, raid: g.key, t: f.start_time };
    const ico = (r, n) => { const im = r.querySelector('img[src*="/abilities/"]'); if (im && !icons[n]) icons[n] = (im.getAttribute('src').match(/abilities\/([^?"]+)/) || [])[1]; };
    for (const p of players) {
      const part = new Set(String(p.fights).split('.').filter(Boolean).map(Number));
      byP[p.name] = { name: p.name, cls: p.type, spec: String(p.icon || '').split('-')[1] || '', segs: {} };
      for (const g of segs) if ([...g.ids].some(id => part.has(id))) jobs.push({ p, g, pf: g.bosses.filter(f => part.has(f.id)) });
    }
    const one = async ({ p, g, pf }) => {
      const items = {}; const up = {}; const onMap = {}; const { S, E } = g;
      const add = (n, c) => { cats[n] = c; return items[n] = items[n] || { casts: 0, est: 0 }; };
      const ct = await tf(`/reports/table/casts/${CODE}/0/${S}/${E}/ability/0/${p.id}/0/0/0/0/-1.0.-1.-1/0/Any/Any/2/-1`).then(r => r.text());
      const cd = new DOMParser().parseFromString(ct, 'text/html');
      for (const r of cd.querySelectorAll('#main-table-0 tbody > tr[id^="main-table-row-"]')) {
        const id = r.id.split('-')[3]; if (!M[id]) continue;
        ico(r, M[id][0]); add(M[id][0], M[id][1]).casts += parseInt(r.children[1].innerText.replace(/,/g, '')) || 0;
      }
      const at = await tf(`/reports/auras/${CODE}/0/${S}/${E}/buffs/0/${p.id}/0/0/0/source/0/-1.0.-1.-1/0/Any/Any/0`).then(r => r.text());
      const ad = new DOMParser().parseFromString(at, 'text/html');
      for (const r of ad.querySelectorAll('table[id^="main-table-"] tbody > tr')) {
        const a = r.querySelector('[onload*="setAbilityFilter("]'); if (!a) continue;
        const id = (a.getAttribute('onload').match(/setAbilityFilter\((\d+)/) || [])[1];
        if (TANK[id] && pf.length) { // Righteous Fury / Defensive Stance / Bear Form: was this player tanking that pull?
          const tp = [...r.querySelectorAll('.bar-piece')].map(x => { const l = parseFloat(x.style.left), w = parseFloat(x.style.width); return [S + l / 100 * (E - S), S + (l + w) / 100 * (E - S)]; });
          const str = pf.map(f => tp.some(([s, e]) => e > f.s + 500 && s < f.e - 500) ? '1' : '0').join('');
          const prev = onMap.__tank; onMap.__tank = prev ? [...str].map((c, i) => (c === '1' || prev[i] === '1') ? '1' : '0').join('') : str; continue;
        }
        if (!M[id]) continue;
        const [name, cat] = M[id]; const it = add(name, cat); ico(r, name);
        const pcs = [...r.querySelectorAll('.bar-piece')].map(x => { const l = parseFloat(x.style.left), w = parseFloat(x.style.width); return [S + l / 100 * (E - S), S + (l + w) / 100 * (E - S)]; });
        let on = null;
        if (pcs.length && pf.length) {
          on = pf.map(f => pcs.some(([s, e]) => e > f.s + 500 && s < f.e - 500));
          if (BUFF.has(cat)) { // WCL often drops a buff drunk mid-log after that fight; carry it for its full duration (it lasts through death)
            const dur = (SPECIAL[name] ?? LEN[cat]) * 60000;
            for (const [s0] of pcs.slice().sort((a, b) => a[0] - b[0])) {
              let pi = -1; pf.forEach((f, i) => { if (f.s < s0 - 3000) pi = i; });
              if (pi >= 0 && on[pi]) continue; // already up on their previous boss pull: carried in, not newly drunk
              pf.forEach((f, i) => { if (f.s >= s0 - 3000 && f.s <= s0 + dur) on[i] = true; });
            }
          }
          const prev = onMap[name]; const str = on.map(b => b ? 1 : 0).join('');
          onMap[name] = prev ? [...str].map((c, i) => (c === '1' || prev[i] === '1') ? '1' : '0').join('') : str;
          up[name] = Math.max(up[name] || 0, Math.round(on.filter(Boolean).length / pf.length * 100) / 100);
        }
        if (cat === 'Food') { delete items[name]; continue; }
        if (BUFF.has(cat) && on && on.some(Boolean)) it.buff = { cat, on, pf };
        else if (!it.buff) it.est = Math.max(it.est, 1);
      }
      // weapon oils/stones: read the temporary enchant from the gear panel at each boss pull (catches oil put on before logging)
      const WT = { 'Sharpened +8': 'Dense Sharpening Stone', 'Weighted +8': 'Dense Weightstone', 'Critical +2%': 'Elemental Sharpening Stone' };
      const wOn = {}; const wN = {}; const pc = {};
      for (let i = 0; i < pf.length; i++) {
        const f = pf[i];
        try {
          const t = await tf(`/reports/summary/${CODE}/${f.id}/${f.s}/${f.e}/${p.id}/0/Any/0/-1.0.-1.-1/0/0`).then(r => r.text());
          const d = new DOMParser().parseFromString(t, 'text/html');
          const gg = [];
          for (const r of d.querySelectorAll('tr')) { // gear + permanent enchants (kept from their last boss pull)
            if (r.children.length < 3) continue; const sl = r.children[1].innerText.trim();
            if (!/^(Head|Neck|Shoulder|Chest|Waist|Legs|Feet|Wrist|Hands|Back|Weapon|Off-Hand|Ranged \/ Relic|Finger|Trinket)$/.test(sl)) continue;
            const en = [...r.lastElementChild.querySelectorAll('span')].map(x => x.innerText.trim()).filter(x => x && !WT[x] && !/Oil$/.test(x));
            gg.push([sl, r.children[2].innerText.trim(), en[0] || '']);
          }
          if (gg.length) { const gs = byP[p.name].gs = byP[p.name].gs || {}; const seen = {}; // per slot: count each item+enchant they wore
            for (const x of gg) { const sk = x[0] + '#' + (seen[x[0]] = (seen[x[0]] || 0) + 1); const v = JSON.stringify(x); (gs[sk] = gs[sk] || {})[v] = (gs[sk][v] || 0) + 1; } }
          for (const r of d.querySelectorAll('tr')) {
            if (r.children.length < 3 || !/^(Weapon|Off-Hand|Main Hand|Two-Hand|One-Hand)$/.test(r.children[1].innerText.trim())) continue;
            for (const sp of r.lastElementChild.querySelectorAll('span')) {
              const x = sp.innerText.trim(); const n = WT[x] || (/Oil$/.test(x) ? x : null); if (!n) continue;
              (wOn[n] = wOn[n] || pf.map(() => false))[i] = true; wN[n] = Math.max(wN[n] || 0, (wN[n + '#' + i] = (wN[n + '#' + i] || 0) + 1));
            }
          }
        } catch (e) {}
        try { // potions, runes and bombs used in this pull (incl. a pre-pot up to 20 s before)
          const t = await tf(`/reports/table/casts/${CODE}/0/${f.s - 20000}/${f.e}/ability/0/${p.id}/0/0/0/0/-1.0.-1.-1/0/Any/Any/2/-1`).then(r => r.text());
          const d = new DOMParser().parseFromString(t, 'text/html');
          for (const r of d.querySelectorAll('#main-table-0 tbody > tr[id^="main-table-row-"]')) {
            const id = r.id.split('-')[3]; if (!M[id] || !['Potion', 'Engineering'].includes(M[id][1])) continue;
            const n = M[id][0]; cats[n] = M[id][1]; const cur = onMap[n] || '0'.repeat(pf.length); onMap[n] = cur.slice(0, i) + '1' + cur.slice(i + 1);
            (pc[n] = pc[n] || pf.map(() => 0))[i] = parseInt(r.children[1].innerText.replace(/,/g, '')) || 1;
          }
        } catch (e) {}
      }
      for (const [n, on] of Object.entries(wOn)) {
        const it = add(n, 'Weapon'); const str = on.map(b => b ? 1 : 0).join('');
        const prev = onMap[n]; onMap[n] = prev ? [...str].map((c, i) => (c === '1' || prev[i] === '1') ? '1' : '0').join('') : str;
        up[n] = Math.round(on.filter(Boolean).length / pf.length * 100) / 100;
        it.buff = { cat: 'Weapon', on, pf, mult: wN[n] };
      }
      if (Object.keys(items).length || pf.length) byP[p.name].segs[g.key] = { bosses: pf.length, raw: items, up, pb: pf.map(f => CODE + ':' + f.id), on: onMap, pc, S: g.S };
      done++; say('Counting consumables… ' + Math.round(done / jobs.length * 100) + '%');
    };
    let done = 0; const queue = jobs.slice();
    await Promise.all([0, 1].map(async () => { while (queue.length) await one(queue.shift()); }));
    // buffs: count applications across the whole log so one flask that lasts from one raid into the next is counted once
    for (const pl of Object.values(byP)) {
      const segList = Object.entries(pl.segs).sort((x, y) => x[1].S - y[1].S);
      const names = new Set(); segList.forEach(([, g]) => Object.entries(g.raw).forEach(([n, x]) => { if (x.buff) names.add(n); }));
      for (const n of names) {
        const pts = []; let len = 0;
        for (const [k, g] of segList) { const x = g.raw[n]; if (!x || !x.buff) { pts.push(null); continue; } len = (SPECIAL[n] ?? LEN[x.buff.cat]) * 60000;
          x.buff.pf.forEach((f, i) => pts.push({ k, s: f.s, e: f.e, on: x.buff.on[i] })); }
        // a null marks a raid where the buff never showed; that breaks the run
        let runStart = null, runSeg = null, nextAt = 0;
        const bump = (k) => { const x = pl.segs[k].raw[n]; x.est = (x.est || 0) + ((x.buff && x.buff.mult) || 1); };
        for (const q of pts) {
          if (!q || !q.on) { runStart = null; continue; }
          if (runStart === null) { runStart = q.s; nextAt = q.s + len; bump(q.k); }
          while (q.s > nextAt + 60000) { bump(q.k); nextAt += len; } // pulled after the last one would have run out
        }
      }
      for (const [, g] of segList) {
        const fin = {}; for (const [n, x] of Object.entries(g.raw)) { const v = Math.max(x.casts, x.est || 0); if (v > 0) fin[n] = v; }
        g.items = fin; delete g.raw; delete g.S;
      }
    }
    const out = Object.values(byP).filter(p => Object.keys(p.segs).length).sort((a, b) => a.name.localeCompare(b.name));
    const title = document.title.replace(/\s*\|.*$/, '').replace(/^.*Report:\s*/, '').trim();
    for (const pl of Object.values(byP)) { // enchants are judged on the gear set they wore most (not an off-spec set for one boss)
      if (!pl.gs) continue; pl.gear = Object.values(pl.gs).map(c => JSON.parse(Object.entries(c).sort((a, b) => b[1] - a[1])[0][0])); delete pl.gs; }
    say('Checking deaths…');
    for (const [bid, b] of Object.entries(bossInfo)) { const f = segs.flatMap(g => g.bosses).find(x => CODE + ':' + x.id === bid); if (!f) continue;
      try { const j = await tf(`/reports/deaths-menu/${CODE}/${f.id}/${f.s}/${f.e}/0/0/0/-1.0.-1.-1/0/Any/0`).then(r => r.json()); b.deaths = j.entries.map(e => [e.name, Math.round((e.timestamp - f.s) / 1000)]); } catch (e) {} }
    const rep = { v: 2, code: CODE, title, zones, generated: new Date().toISOString().slice(0, 10), players: out, cats, icons, bossInfo };
    // opened from the audit page? hand the result straight back and close this tab
    // done: turn this tab into the audit page (the report rides along in window.name, which survives the page change)
    if (window.__CAU_KEEP) { window.__CAU_REP = rep; say('Done.'); return; }
    try { window.name = 'cau:' + JSON.stringify(rep); say('Done — opening the audit…'); location.href = SITE + '#bookmark'; return; } catch (e) {}
    const data = btoa(unescape(encodeURIComponent(JSON.stringify(rep))));
    const count = out.reduce((s, p) => s + Object.values(p.segs).reduce((a, g) => a + Object.values(g.items).reduce((x, y) => x + y, 0), 0), 0);
    const btn = 'display:inline-block;margin:10px 8px 0 0;padding:8px 14px;border-radius:8px;font-weight:700;text-decoration:none;';
    say('Done: <b>' + count + '</b> consumables across <b>' + out.length + '</b> players (' + zones + ').<br>' +
      '<a href="' + SITE + '#d=' + data + '" target="_blank" style="' + btn + 'background:#f0c94a;color:#14161c">Open the audit →</a>' + closeBtn());
    wireClose();
  } catch (e) {
    say('Something went wrong reading this report: ' + String(e && e.message || e) + closeBtn());
    wireClose();
  }
  function closeBtn() { return '<div style="text-align:right;margin-top:8px"><a href="#" id="cauClose" style="color:#9aa3b2;font-size:12px">close</a></div>'; }
  function wireClose() { const c = box.querySelector('#cauClose'); if (c) c.onclick = (e) => { e.preventDefault(); box.remove(); }; }
})();

/* Raid Consume Audit — scans a Warcraft Logs (Forever) report through the official Warcraft Logs API.
   The visitor logs in with their own Warcraft Logs account (OAuth PKCE, no secret on this page),
   then everything runs in their browser and produces the same report the page already draws. */
window.CAU_API = (() => {
  // Warcraft Logs API key for this site (read-only access to public logs)
  const WCL_ID = '01a2a4d1-0f3d-7029-aea6-a5c030af4f7f';
  const WCL_SECRET = 'nfMYP1hjZbMp1ySqSArD1RFpvAP7qua1QTzyev5W';
  const API = 'https://forever.warcraftlogs.com/api/v2/client';
  const REDIRECT = 'https://bellfallswaterweather.github.io/consumes/';
  let TOK = null;
  async function token() {
    if (TOK && TOK.exp > Date.now() + 60000) return TOK.t;
    const r = await fetch('https://www.warcraftlogs.com/oauth/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: 'Basic ' + btoa(WCL_ID + ':' + WCL_SECRET) }, body: 'grant_type=client_credentials' });
    const j = await r.json(); if (!j.access_token) throw new Error('Warcraft Logs key problem: ' + (j.error_description || j.error || r.status));
    TOK = { t: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 }; return TOK.t;
  }

  // ---------- consumable tables (same as the bookmarklet) ----------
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
  const LEN = { Flask: 120, Elixir: 60, Juju: 30, Drink: 30, Weapon: 30 };
  const SPECIAL = { 'Rumsey Rum Black Label': 15, "Kreeg's Stout Beatdown": 15, 'Gordok Green Grog': 15, 'Juju Might': 10, 'Juju Ember': 10, 'Juju Chill': 10, 'Juju Escape': 10, 'Juju Flurry': 0.4, 'Noggenfogger Elixir': 10, 'Elixir of Minor Force': 30, 'Elixir of Demonslaying': 5 };
  const BUFF = new Set(['Flask', 'Elixir', 'Juju', 'Drink']);
  const TANK = new Set([25780, 1239570, 20423, 71, 9634, 5487]);
  const WT = { 'Sharpened +8': 'Dense Sharpening Stone', 'Weighted +8': 'Dense Weightstone', 'Critical +2%': 'Elemental Sharpening Stone' };
  const SLOTS = ['Head','Neck','Shoulder','Shirt','Chest','Waist','Legs','Feet','Wrist','Hands','Finger','Finger','Trinket','Trinket','Back','Weapon','Off-Hand','Ranged / Relic','Tabard'];
  const INST = z => /Hyjal|Rootspire|Undergrove|Pinnacle of the Dream/.test(z || '') ? 'Hyjal Summit' : (z || '');

  // ---------- API ----------
  async function gql(query, variables) {
    for (let k = 0; k < 5; k++) {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify({ query, variables }) });
      if (r.status === 429 || r.status >= 500) { await new Promise(z => setTimeout(z, 4000 * (k + 1))); continue; }
      const j = await r.json(); if (j.error) throw new Error(j.error); if (j.errors && !j.data) throw new Error(j.errors[0].message);
      return j.data;
    }
    throw new Error('Warcraft Logs is busy — try again in a minute.');
  }
  async function events(code, dataType, start, end, extra, say, label) {
    const out = []; let cur = start;
    for (let page = 0; page < 200 && cur != null && cur < end; page++) {
      say && say(`${label}… ${out.length.toLocaleString()} events`);
      const d = await gql(`query($c:String!,$s:Float!,$e:Float!){reportData{report(code:$c){events(dataType:${dataType},startTime:$s,endTime:$e,limit:10000${extra || ''}){data nextPageTimestamp}}}}`, { c: code, s: cur, e: end });
      const ev = d.reportData.report.events; out.push(...(ev.data || [])); cur = ev.nextPageTimestamp;
    }
    return out;
  }
  let NAMES = null;
  async function names() {
    if (NAMES) return NAMES;
    const [e, i] = await Promise.all([fetch(REDIRECT + 'enchants.json').then(r => r.json()).catch(() => ({})), fetch(REDIRECT + 'items.json').then(r => r.json()).catch(() => ({}))]);
    return NAMES = { e, i };
  }

  // ---------- scan one report ----------
  async function scan(CODE, say) {
    say = say || (() => {});
    say('Reading report ' + CODE + '…');
    const meta = (await gql(`query($c:String!){reportData{report(code:$c){code title startTime endTime zone{name}
      fights(killType:All){id encounterID name kill startTime endTime friendlyPlayers gameZone{name}}
      masterData{actors(type:"Player"){id name subType} abilities{gameID name icon}}
      playerDetails(startTime:0,endTime:999999999)}}}`, { c: CODE })).reportData.report;
    if (!meta) throw new Error('Report ' + CODE + ' not found (is it private?).');
    const END = meta.endTime - meta.startTime;
    const actors = Object.fromEntries((meta.masterData.actors || []).map(a => [a.id, a]));
    const icons = {}; for (const a of meta.masterData.abilities || []) if (M[a.gameID] && a.icon && !icons[M[a.gameID][0]]) icons[M[a.gameID][0]] = a.icon;
    // specs from WCL's own player details
    const specOf = {}; try { const pd = meta.playerDetails.data.playerDetails; for (const role of ['tanks', 'healers', 'dps']) for (const x of pd[role] || []) { const s = (x.specs || []).sort((a, b) => b.count - a.count)[0]; if (s && !specOf[x.name]) specOf[x.name] = s.spec; } } catch (e) {}

    // split into raids (contiguous runs of fights in the same instance)
    const segs = []; let last = null;
    for (const f of meta.fights) {
      let k = INST(f.gameZone && f.gameZone.name); if (!k) k = /Onyx/.test(f.name || '') ? "Onyxia's Lair" : (last ? last.key : (meta.zone && meta.zone.name) || 'Raid');
      if (!last || last.key !== k) { last = { key: k, fights: [] }; segs.push(last); }
      last.fights.push(f);
    }
    for (const g of segs) { g.S = g.fights[0].startTime; g.E = g.fights[g.fights.length - 1].endTime; g.bosses = g.fights.filter(f => f.encounterID > 0); }
    const bosses = segs.flatMap(g => g.bosses.map(f => ({ ...f, raid: g.key })));
    if (!bosses.length) throw new Error('No boss fights in this log.');
    const bossInfo = {}; for (const f of bosses) bossInfo[CODE + ':' + f.id] = { name: f.name, kill: !!f.kill, raid: f.raid, t: f.startTime, deaths: [] };

    // events (filtered to what we need)
    const ids = Object.keys(M).join(',');
    const casts = await events(CODE, 'Casts', 0, END, `,hostilityType:Friendlies,filterExpression:"ability.id in (${ids})"`, say, 'Potions, bombs and consumables');
    const buffs = await events(CODE, 'Buffs', 0, END, `,hostilityType:Friendlies,filterExpression:"ability.id in (${ids},${[...TANK].join(',')})"`, say, 'Buffs');
    const ci = await events(CODE, 'CombatantInfo', 0, END, '', say, 'Gear and buffs at each pull');
    const deaths = await events(CODE, 'Deaths', 0, END, ',hostilityType:Friendlies', say, 'Deaths');
    say('Working it out…');
    const NM = await names();

    // deaths per boss pull
    for (const d of deaths) { const a = actors[d.targetID]; if (!a) continue; const f = bosses.find(b => d.timestamp >= b.startTime && d.timestamp <= b.endTime + 1000); if (f) bossInfo[CODE + ':' + f.id].deaths.push([a.name, Math.round((d.timestamp - f.startTime) / 1000)]); }
    // combatant info per (player, fight)
    const ciSeen = new Set(); for (const e of ci) for (const x of (e.auras || [])) { const id = x.ability || x.abilityGameID; if (M[id]) ciSeen.add(M[id][0]); }
    const ciBy = {}; for (const e of ci) { const f = bosses.find(b => Math.abs(e.timestamp - b.startTime) < 15000 || (e.fight && b.id === e.fight)); if (!f) continue; (ciBy[e.sourceID] = ciBy[e.sourceID] || {})[f.id] = e; }
    // buff intervals per player per buff name (and tank stance)
    const iv = {}; // iv[actor][name] = [[s,e],...]
    const open = {};
    for (const e of buffs) {
      const id = e.abilityGameID, who = e.targetID; if (!actors[who]) continue;
      const name = TANK.has(id) ? '__tank' : M[id] && M[id][0]; if (!name) continue;
      const k = who + '|' + name;
      if (e.type === 'applybuff' || e.type === 'applybuffstack' || e.type === 'refreshbuff') { if (open[k] == null) open[k] = e.timestamp; if (e.type !== 'refreshbuff') ((iv[who] = iv[who] || {})[name + '#apply'] = (iv[who][name + '#apply'] || [])).push(e.timestamp); }
      else if (e.type === 'removebuff') { const s = open[k] != null ? open[k] : 0; ((iv[who] = iv[who] || {})[name] = iv[who][name] || []).push([s, e.timestamp]); delete open[k]; }
    }
    for (const [k, s] of Object.entries(open)) { const [who, name] = k.split('|'); ((iv[who] = iv[who] || {})[name] = iv[who][name] || []).push([s, END]); }
    // casts per player
    const castBy = {}; for (const e of casts) { if (!actors[e.sourceID] || !M[e.abilityGameID]) continue; (castBy[e.sourceID] = castBy[e.sourceID] || []).push(e); }

    const cats = {}; for (const [n, c] of Object.values(M)) cats[n] = c;
    const players = [];
    for (const a of Object.values(actors)) {
      const pl = { name: a.name, cls: a.subType, spec: specOf[a.name] || '', segs: {} };
      const myFights = new Set(meta.fights.filter(f => (f.friendlyPlayers || []).includes(a.id)).map(f => f.id));
      if (!myFights.size) continue;
      const gearCount = {}; let gearPulls = 0;
      for (const g of segs) {
        const pf = g.bosses.filter(f => myFights.has(f.id)); if (!pf.length && !g.fights.some(f => myFights.has(f.id))) continue;
        const items = {}, up = {}, on = {}, pc = {};
        const bit = (n, i) => { const cur = on[n] || '0'.repeat(pf.length); on[n] = cur.slice(0, i) + '1' + cur.slice(i + 1); };
        // casts in this raid: totals, and potions/bombs per pull
        for (const e of castBy[a.id] || []) {
          if (e.timestamp < g.S - 120000 || e.timestamp > g.E) continue;
          const [n, c] = M[e.abilityGameID]; if (c === 'Food') continue;
          items[n] = items[n] || { casts: 0, est: 0 }; items[n].casts++;
          if (c === 'Potion' || c === 'Engineering') pf.forEach((f, i) => { if (e.timestamp >= f.startTime - 20000 && e.timestamp <= f.endTime) { bit(n, i); (pc[n] = pc[n] || pf.map(() => 0))[i]++; } });
        }
        // buffs up on each pull: from buff intervals, or the aura list WCL logs at the pull
        const mine = iv[a.id] || {};
        const names = new Set(Object.keys(mine).filter(n => !n.endsWith('#apply')));
        pf.forEach(f => { const c = (ciBy[a.id] || {})[f.id]; (c && c.auras || []).forEach(x => { const id = x.ability || x.abilityGameID; if (TANK.has(id)) names.add('__tank'); else if (M[id]) names.add(M[id][0]); }); });
        for (const n of names) {
          const cat = n === '__tank' ? null : cats[n];
          const arr = pf.map(f => (mine[n] || []).some(([s, e]) => e > f.startTime + 500 && s < f.endTime - 500)
            || ((ciBy[a.id] || {})[f.id] && ((ciBy[a.id][f.id].auras) || []).some(x => { const id = x.ability || x.abilityGameID; return n === '__tank' ? TANK.has(id) : (M[id] && M[id][0] === n); })));
          if (cat && BUFF.has(cat) && !ciSeen.has(n)) { // buffs the log loses after the fight they were drunk in (never in the at-the-pull list): carry them their full time, also through death
            const dur = (SPECIAL[n] != null ? SPECIAL[n] : LEN[cat]) * 60000;
            for (const s0 of (mine[n + '#apply'] || []).filter(t => t >= g.S - 3600000 && t <= g.E).sort((x, y) => x - y)) {
              let pi = -1; pf.forEach((f, i) => { if (f.startTime < s0 - 3000) pi = i; });
              if (pi >= 0 && arr[pi]) continue;
              pf.forEach((f, i) => { if (f.startTime >= s0 - 3000 && f.startTime <= s0 + dur) arr[i] = true; });
            }
          }
          if (!arr.some(Boolean)) continue;
          const str = arr.map(b => b ? '1' : '0').join('');
          on[n] = on[n] ? [...str].map((c, i) => (c === '1' || on[n][i] === '1') ? '1' : '0').join('') : str;
          if (n === '__tank' || cat === 'Food') continue;
          up[n] = Math.round(arr.filter(Boolean).length / pf.length * 100) / 100;
          items[n] = items[n] || { casts: 0, est: 0 };
          if (BUFF.has(cat)) items[n].buff = { cat, on: arr, pf };
        }
        // weapon oils / stones and gear, from the gear WCL logs at each pull
        const wMult = {};
        pf.forEach((f, i) => {
          const c = (ciBy[a.id] || {})[f.id]; if (!c || !c.gear) return;
          const seen = {};
          c.gear.forEach((it, idx) => {
            const slot = it.slot != null ? it.slot : idx; const sl = SLOTS[slot]; if (!sl || !it.id) return;
            if (slot === 15 || slot === 16) { const tn = NM.e[it.temporaryEnchant]; const n = tn && (WT[tn] || (/Oil$/.test(tn) ? tn : null)); if (n) { bit(n, i); cats[n] = 'Weapon'; wMult[n + '#' + i] = (wMult[n + '#' + i] || 0) + 1; } }
            if (sl === 'Shirt' || sl === 'Tabard') return;
            const sk = sl + '#' + (seen[sl] = (seen[sl] || 0) + 1);
            const v = JSON.stringify([sl, NM.i[it.id] || ('Item ' + it.id), it.permanentEnchant ? (NM.e[it.permanentEnchant] || ('Enchant ' + it.permanentEnchant)) : '', it.itemLevel || 0]);
            (gearCount[sk] = gearCount[sk] || {})[v] = (gearCount[sk][v] || 0) + 1;
          });
          gearPulls++;
        });
        for (const n of Object.keys(on).filter(n => cats[n] === 'Weapon')) {
          const arr = [...on[n]].map(x => x === '1'); up[n] = Math.round(arr.filter(Boolean).length / pf.length * 100) / 100;
          items[n] = items[n] || { casts: 0, est: 0 };
          items[n].buff = { cat: 'Weapon', on: arr, pf, mult: Math.max(1, ...pf.map((_, i) => wMult[n + '#' + i] || 0)) };
        }
        pl.segs[g.key] = { bosses: pf.length, raw: items, up, pb: pf.map(f => CODE + ':' + f.id), on, pc, S: g.S };
      }
      // gear: the item + enchant they wore most in each slot
      if (gearPulls) pl.gear = Object.values(gearCount).map(c => JSON.parse(Object.entries(c).sort((x, y) => y[1] - x[1])[0][0]));
      // how many pulls they wore a different set (4+ core slots changed)
      players.push(pl);
    }
    // item names the name table doesn't have (older items): ask Warcraft Logs
    const missIds = new Set(); players.forEach(p => (p.gear || []).forEach(g => { const m = /^Item (\d+)$/.exec(g[1]); if (m) missIds.add(m[1]); }));
    const idl = [...missIds], itemName = {};
    for (let i = 0; i < idl.length; i += 60) {
      try { const d = await gql('{gameData{' + idl.slice(i, i + 60).map(x => 'i' + x + ':item(id:' + x + '){name}').join(' ') + '}}'); for (const [k, v] of Object.entries(d.gameData || {})) if (v && v.name) itemName[k.slice(1)] = v.name; } catch (e) {}
    }
    players.forEach(p => (p.gear || []).forEach(g => { const m = /^Item (\d+)$/.exec(g[1]); if (m && itemName[m[1]]) g[1] = itemName[m[1]]; }));
    // estimate how many flasks / elixirs / juju / oils were used from how long they were up
    for (const pl of players) {
      const segList = Object.entries(pl.segs).sort((x, y) => x[1].S - y[1].S);
      const nm = new Set(); segList.forEach(([, g]) => Object.entries(g.raw).forEach(([n, x]) => { if (x.buff) nm.add(n); }));
      for (const n of nm) {
        let lastApp = null;
        for (const [k, g] of segList) {
          const x = g.raw[n]; if (!x || !x.buff) continue;
          const len = (SPECIAL[n] != null ? SPECIAL[n] : LEN[x.buff.cat]) * 60000, mult = x.buff.mult || 1;
          x.buff.pf.forEach((f, i) => {
            if (!x.buff.on[i]) return;
            if (lastApp === null || f.startTime > lastApp + len) { x.est += mult; lastApp = f.startTime; } // the last one would have run out by now
          });
        }
      }
      for (const [, g] of segList) {
        const fin = {}; for (const [n, x] of Object.entries(g.raw)) { const v = Math.max(x.casts, x.est || 0); if (v > 0) fin[n] = v; }
        g.items = fin; delete g.raw; delete g.S;
      }
    }
    const out = players.filter(p => Object.keys(p.segs).length).sort((x, y) => x.name.localeCompare(y.name));
    return { v: 2, code: CODE, title: meta.title, zones: [...new Set(segs.map(g => g.key))].join(', '), generated: new Date().toISOString().slice(0, 10), players: out, cats, icons, bossInfo, tankData: true, source: 'api' };
  }

  return { scan, configured: () => true };
})();

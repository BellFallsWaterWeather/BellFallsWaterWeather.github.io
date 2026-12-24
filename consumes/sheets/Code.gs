/**
 * Raid Consume Audit — Google Sheets version.
 * Paste a WoW Forever Warcraft Logs link (or two, for split 10-man groups) into the Audit tab,
 * then use the menu  Consume Audit ▸ Audit log.  Same scan and grading as
 * https://bellfallswaterweather.github.io/consumes/
 */
const WCL_ID = '01a2a4d1-0f3d-7029-aea6-a5c030af4f7f';
const WCL_SECRET = 'nfMYP1hjZbMp1ySqSArD1RFpvAP7qua1QTzyev5W';
const API = 'https://forever.warcraftlogs.com/api/v2/client';
const SITE = 'https://bellfallswaterweather.github.io/consumes/';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Consume Audit').addItem('Audit log', 'auditLog').addToUi();
}
// paste a link in B3 and the audit starts by itself
function onLinkEdit(e) {
  try {
    const r = e.range; if (r.getSheet().getName() !== 'Audit') return; const a = r.getA1Notation();
    if (['B3', 'B4'].includes(a) && /warcraftlogs\.com\/reports\//.test(String(r.getValue()))) auditLog();
  } catch (x) {}
}
// run this once (choose "setup" and press Run): turns on the automatic start, then audits the link that's there
function setup() {
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'onLinkEdit')) ScriptApp.newTrigger('onLinkEdit').forSpreadsheet(SpreadsheetApp.getActive()).onEdit().create();
  auditLog();
}

// ---------- Warcraft Logs ----------
let TOK = null;
function token() {
  if (TOK) return TOK;
  const r = UrlFetchApp.fetch('https://www.warcraftlogs.com/oauth/token', { method: 'post', muteHttpExceptions: true,
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(WCL_ID + ':' + WCL_SECRET) }, payload: { grant_type: 'client_credentials' } });
  const j = JSON.parse(r.getContentText()); if (!j.access_token) throw new Error('Warcraft Logs key problem: ' + (j.error_description || j.error || r.getResponseCode()));
  return TOK = j.access_token;
}
function gql(query, variables) {
  for (let k = 0; k < 5; k++) {
    const r = UrlFetchApp.fetch(API, { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { Authorization: 'Bearer ' + token() }, payload: JSON.stringify({ query, variables }) });
    const code = r.getResponseCode();
    if (code === 429 || code >= 500) { Utilities.sleep(4000 * (k + 1)); continue; }
    const j = JSON.parse(r.getContentText()); if (j.error) throw new Error(j.error); if (j.errors && !j.data) throw new Error(j.errors[0].message);
    return j.data;
  }
  throw new Error('Warcraft Logs is busy — try again in a minute.');
}
let NAMES = null;
function names() {
  if (NAMES) return NAMES;
  const get = f => { try { return JSON.parse(UrlFetchApp.fetch(SITE + f, { muteHttpExceptions: true }).getContentText()); } catch (e) { return {}; } };
  return NAMES = { e: get('enchants.json'), i: get('items.json') };
}
function getJSON(f) { try { return JSON.parse(UrlFetchApp.fetch(SITE + f, { muteHttpExceptions: true }).getContentText()); } catch (e) { return {}; } }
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


function events(code, dataType, start, end, extra, say, label) {
  const out = []; let cur = start;
  for (let page = 0; page < 400 && cur != null && cur < end; page++) {
    say && say(`${label}… ${out.length.toLocaleString()} events`);
    const d = gql(`query($c:String!,$s:Float!,$e:Float!){reportData{report(code:$c){events(dataType:${dataType},startTime:$s,endTime:$e,limit:10000${extra || ''}){data nextPageTimestamp}}}}`, { c: code, s: cur, e: end });
    const ev = d.reportData.report.events; out.push(...(ev.data || [])); cur = ev.nextPageTimestamp;
  }
  return out;
}

// ---------- scan one report ----------
function scan(CODE, say) {
  say = say || (() => {});
  say('Reading report ' + CODE + '…');
  const meta = (gql(`query($c:String!){reportData{report(code:$c){code title startTime endTime zone{name}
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
  const casts = events(CODE, 'Casts', 0, END, `,hostilityType:Friendlies,filterExpression:"ability.id in (${ids})"`, say, 'Potions, bombs and consumables');
  const buffs = events(CODE, 'Buffs', 0, END, `,hostilityType:Friendlies,filterExpression:"ability.id in (${ids},${[...TANK].join(',')})"`, say, 'Buffs');
  const ci = events(CODE, 'CombatantInfo', 0, END, '', say, 'Gear and buffs at each pull');
  const deaths = events(CODE, 'Deaths', 0, END, ',hostilityType:Friendlies', say, 'Deaths');
  say('Working it out…');
  const NM = names();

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
    try { const d = gql('{gameData{' + idl.slice(i, i + 60).map(x => 'i' + x + ':item(id:' + x + '){name}').join(' ') + '}}'); for (const [k, v] of Object.entries(d.gameData || {})) if (v && v.name) itemName[k.slice(1)] = v.name; } catch (e) {}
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


// ---------- live auction house prices (Undermine Exchange API, your personal key in Script properties as UNDERMINE_KEY) ----------
function livePrices(base) {
  let key = null; try { key = PropertiesService.getScriptProperties().getProperty('UNDERMINE_KEY'); } catch (e) {}
  if (!key) return null;
  const pick = MARKET || 'US · PvP · Horde';
  // dropdown text like "EU · RP-PvP · Horde" → region euf, market rppvp-horde
  const parts = pick.split('·').map(x => x.trim().toLowerCase());
  const reg = parts.length === 3 ? parts[0] : 'us', side = parts.length === 3 ? parts[2] : (/alli/i.test(pick) ? 'alliance' : 'horde');
  const rules = ({ normal: 'pve', pvp: 'pvp', rp: 'rp', 'rp-pvp': 'rppvp' })[parts.length === 3 ? parts[1] : 'pvp'] || 'pvp';
  const label = parts.length === 3 ? pick.replace(/\s+/g, ' ') : 'US · PvP · ' + (side === 'alliance' ? 'Alliance' : 'Horde');
  const hdr = { muteHttpExceptions: true, headers: { Authorization: 'ApiKey ' + key.trim(), 'Accept-Encoding': 'gzip' } };
  const r = UrlFetchApp.fetch('https://api.undermine.exchange/v1/realm/' + encodeURIComponent(reg + 'f') + '/' + encodeURIComponent(rules + '-' + side) + '/items.json', hdr);
  if (r.getResponseCode() !== 200) {
    let list = ''; try { const rl = JSON.parse(UrlFetchApp.fetch('https://api.undermine.exchange/v1/static/realms.json', hdr).getContentText()); list = ' Known Forever markets: ' + ((rl.result || rl).realms || []).filter(x => /f$/.test(x.region)).map(x => x.region + '/' + x.slug + '=' + (x.name || '')).join(', '); } catch (e) {}
    throw new Error('Undermine prices for ' + label + ': HTTP ' + r.getResponseCode() + '.' + list);
  }
  const j0 = JSON.parse(r.getContentText()), j = j0.result || j0, items = j.items || {};
  const byName = {}; for (const [id, nm] of Object.entries(names().i || {})) (byName[nm] = byName[nm] || []).push(id);
  const out = {}; let n = 0;
  for (const nm of Object.keys(base)) {
    const prices = (byName[nm] || []).map(id => items[id]).filter(x => x && x.price > 0 && x.quantity > 0).map(x => x.price);
    if (prices.length) { out[nm] = Math.min(...prices); n++; } else out[nm] = base[nm];
  }
  if (out['Demonic Rune'] == null && out['Dark Rune']) out['Demonic Rune'] = out['Dark Rune'];
  return { prices: out, live: n, when: j.snapshot || j.lastUpdated, side: label + (MARKET ? ' (from the log)' : ' (could not tell from the log, so US PvP Horde)') };
}

// ---------- merge two logs (split groups): a player's raid already counted is skipped ----------
function mergeReps(a, b) {
  const out = JSON.parse(JSON.stringify(a)); out.merged = (a.merged || [a.code]).concat([b.code]);
  Object.assign(out.bossInfo, b.bossInfo); Object.assign(out.icons, b.icons || {}); Object.assign(out.cats, b.cats || {});
  for (const p of b.players) {
    const t = out.players.find(x => x.name === p.name);
    if (!t) { out.players.push(JSON.parse(JSON.stringify(p))); continue; }
    for (const [k, g] of Object.entries(p.segs)) if (!t.segs[k]) t.segs[k] = g;
    if (!t.gear && p.gear) t.gear = p.gear; if (!t.spec && p.spec) t.spec = p.spec;
  }
  return out;
}

// ---------- grading (same as the website's Normal mode) ----------
const LET = x => x >= 95 ? 'A+' : x >= 85 ? 'A' : x >= 70 ? 'B' : x >= 55 ? 'C' : 'D';
const COLOR = { 'A+': ['#1f3a28', '#7ee2a0'], A: ['#1f3a28', '#7ee2a0'], B: ['#2c3a1f', '#c3df7a'], C: ['#3d321a', '#f0c94a'], D: ['#3d1f22', '#ff7a7a'] };
function roleOf(p) {
  const k = p.cls + '-' + (p.spec || '');
  if (['Paladin-Protection', 'Warrior-Protection', 'Druid-Guardian'].includes(k)) return 'Tank';
  if (['Paladin-Holy', 'Priest-Holy', 'Priest-Discipline', 'Druid-Restoration', 'Shaman-Restoration'].includes(k)) return 'Healer';
  return ['Mage', 'Warlock'].includes(p.cls) || /Shadow|Balance|Elemental/.test(p.spec || '') ? 'Caster' : 'Physical';
}
function flatten(rep) { // one entry per player: items in total, and what was up on each boss pull
  return rep.players.map(p => {
    const items = {}, fights = {};
    for (const g of Object.values(p.segs)) {
      for (const [k, v] of Object.entries(g.items || {})) items[k] = (items[k] || 0) + v;
      (g.pb || []).forEach((bid, i) => { const o = fights[bid] = fights[bid] || {}; for (const [k, s] of Object.entries(g.on || {})) if (s[i] === '1') o[k] = 1; });
    }
    const q = { ...p, items, fights }; q.role = roleOf(q); return q;
  });
}
const BUFFCAT = (rep, k) => ['Elixir', 'Juju', 'Drink'].includes(rep.cats[k]) && !/Minor Force|Demonslaying/.test(k);
function scorePull(rep, p, on) {
  const keys = Object.keys(on), miss = []; let s = 0;
  const V = (slot, w, ok) => { if (ok) s += w; else miss.push(slot); };
  V('Flask', 25, keys.some(k => /^Flask of /.test(k)));
  if (p.role === 'Healer') {
    if (keys.some(k => /Mana Potion|Dark Rune|Demonic Rune|Rejuvenation Potion/.test(k))) s += 25;
    else { miss.push('Mana potion / rune'); if (keys.some(k => ['Potion', 'Engineering'].includes(rep.cats[k]))) s += 12; }
  } else V('Potion / rune / bomb', 25, keys.some(k => ['Potion', 'Engineering'].includes(rep.cats[k])));
  V('Food', 10, !!on['Well Fed']);
  V('Weapon oil', 10, p.cls === 'Hunter' || keys.some(k => rep.cats[k] === 'Weapon'));
  const tgt = on.__tank || p.role === 'Tank' ? 5 : p.role === 'Healer' ? 2 : 3;
  const n = keys.filter(k => BUFFCAT(rep, k)).length; s += 30 * Math.min(1, n / tgt);
  if (n < tgt) miss.push(`Only ${n} of ${tgt} elixir/juju buffs`);
  s = Math.round(s); return { score: s, L: LET(s), miss };
}
function enchMissing(p) {
  const g = p.gear; if (!g) return null;
  const core = ['Back', 'Chest', 'Wrist', 'Hands', 'Feet', 'Weapon'];
  if (p.role === 'Tank' && ['Paladin', 'Warrior'].includes(p.cls)) core.push('Off-Hand');
  if (['Rogue', 'Warrior', 'Shaman'].includes(p.cls) && p.role === 'Physical' && g.some(x => x[0] === 'Off-Hand')) core.push('Off-Hand');
  if (p.cls === 'Hunter') core.push('Ranged / Relic');
  const has = sl => { const r = g.find(x => x[0] === sl); return !r || (!!r[2] && !/Skinning|Mining|Herbalism|Fishing|Riding|Mount Speed/.test(r[2])); }; // gathering enchants don't count
  return core.filter(sl => !has(sl)).concat(['Head', 'Shoulder', 'Legs'].filter(sl => !has(sl)).map(x => x + '*'));
}

// ---------- the menu action ----------
// ---------- which auction house the log's raid uses: region from the report, ruleset from the players' "server", faction from guild or gear snapshots ----------
let MARKET = null;
function detectMarket(code) {
  const d = gql(`query($c:String){ reportData { report(code:$c) { region { slug } guild { faction { name } server { name } }
    masterData { actors(type:"Player") { server } } events(dataType:CombatantInfo, startTime:0, endTime:999999999999, limit:40) { data } } } }`, { c: code });
  const R = d.reportData.report; if (!R) return null;
  const reg = String((R.region && R.region.slug) || 'US').toUpperCase().slice(0, 2);
  const cnt = {}; (R.masterData.actors || []).forEach(a => { if (a.server) cnt[a.server] = (cnt[a.server] || 0) + 1; });
  const srv = (R.guild && R.guild.server && R.guild.server.name) || Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || '';
  const rules = /rp.*pvp|role.*pvp/i.test(srv) ? 'RP-PvP' : /^rp|role/i.test(srv) ? 'RP' : /pvp/i.test(srv) ? 'PvP' : /normal|pve/i.test(srv) ? 'Normal' : null;
  let fac = R.guild && R.guild.faction && R.guild.faction.name;
  if (!/horde|alliance/i.test(fac || '')) { const f = [0, 0]; ((R.events && R.events.data) || []).forEach(e => { if (e.faction === 0 || e.faction === 1) f[e.faction]++; }); fac = f[0] + f[1] ? (f[0] >= f[1] ? 'Horde' : 'Alliance') : null; }
  if (!rules || !fac || !['US', 'EU', 'KR', 'TW'].includes(reg)) return null;
  return reg + ' · ' + rules + ' · ' + (/alli/i.test(fac) ? 'Alliance' : 'Horde');
}

function auditLog() {
  const ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('Audit') || ss.getSheets()[0];
  const status = t => { sh.getRange('B5').setValue(t); SpreadsheetApp.flush(); };
  status('Starting…');
  const text = String(sh.getRange('B3').getValue() || '') + ' ' + String(sh.getRange('B4').getValue() || '');
  const codes = [...new Set((text.match(/reports\/([A-Za-z0-9]{8,})/g) || []).map(x => x.split('/')[1]))];
  if (!codes.length) { status('Paste a Warcraft Logs link in the Log 1 box first.'); return; }
  let rep = null; MARKET = null;
  try { MARKET = detectMarket(codes[0]); } catch (e) {}
  try {
    codes.forEach((c, i) => { const one = scan(c, t => status((codes.length > 1 ? `Log ${i + 1} of ${codes.length}: ` : '') + t)); rep = rep ? mergeReps(rep, one) : one; });
  } catch (e) { status('Couldn\'t read that log: ' + e.message); return; }
  status('Writing results…');
  try { writeAll(ss, rep); } catch (e) { status('Problem writing the tabs: ' + e.message); return; }
  status(`Done — ${rep.players.length} players · ${new Date().toLocaleString()}`);
}

// ---------- output ----------
const BG = '#14161c', ROW1 = '#181b22', ROW2 = '#1e222b', HEAD = '#262b36', GOLD = '#f0c94a', TXT = '#e8e6e3', MUT = '#8b93a3';
function tab(ss, name) {
  let s = ss.getSheetByName(name); if (!s) s = ss.insertSheet(name);
  s.setFrozenRows(0); s.setFrozenColumns(0);
  s.clear(); s.clearNotes(); s.setConditionalFormatRules([]);
  try { s.getRange(1, 1, s.getMaxRows(), s.getMaxColumns()).breakApart(); } catch (e) {}
  s.setHiddenGridlines(true);
  return s;
}
// dark table: header row, striped rows, fixed column widths, a muted note under the table
function style(s, rows, widths, note, noMerge) {
  const cols = widths.length, total = Math.max(rows + 4, 30);
  if (s.getMaxColumns() < cols + 1) s.insertColumnsAfter(s.getMaxColumns(), cols + 1 - s.getMaxColumns());
  if (s.getMaxColumns() > cols + 1) s.deleteColumns(cols + 2, s.getMaxColumns() - cols - 1);
  s.getRange(1, 1, s.getMaxRows(), s.getMaxColumns()).setBackground(BG).setFontColor(TXT).setFontFamily('Arial').setFontSize(10).setVerticalAlignment('middle').setBorder(false, false, false, false, false, false);
  widths.forEach((w, i) => s.setColumnWidth(i + 1, w)); s.setColumnWidth(cols + 1, 20);
  s.getRange(1, 1, 1, cols).setBackground('#2f3542').setFontColor('#ffe08a').setFontWeight('bold').setFontSize(11).setWrap(true);
  s.setRowHeight(1, 34);
  if (rows > 1) {
    const bands = []; for (let r = 0; r < rows - 1; r++) bands.push(new Array(cols).fill(r % 2 ? ROW2 : ROW1));
    s.getRange(2, 1, rows - 1, cols).setBackgrounds(bands);
    s.setRowHeights(2, rows - 1, 26);
    s.getRange(1, 1, rows, cols).setBorder(true, true, true, true, false, true, '#2c313c', SpreadsheetApp.BorderStyle.SOLID);
  }
  s.setFrozenRows(1);
  if (note && noMerge) { s.getRange(rows + 2, 1).setValue(note).setFontColor(MUT).setFontSize(9).setWrap(false); }
  else if (note) { const r = s.getRange(rows + 2, 1, 1, cols); try { r.merge(); } catch (e) {} r.setValue(note).setFontColor(MUT).setFontSize(9).setWrap(true).setVerticalAlignment('top'); s.setRowHeight(rows + 2, 48); }
}
function paintGrades(range, letters) { range.setBackgrounds(letters.map(r => r.map(L => (COLOR[L] || [BG])[0]))).setFontColors(letters.map(r => r.map(L => (COLOR[L] || [, MUT])[1]))).setFontWeight('bold').setHorizontalAlignment('center'); }
function writeAll(ss, rep) {
  const PJ = getJSON('prices.json'), BASE = PJ.prices || {};
  let LIVE = null; try { LIVE = livePrices(BASE); } catch (e) { LIVE = { err: e.message }; }
  const PR = Object.assign({}, (LIVE && LIVE.prices) || BASE);
  for (const k of Object.keys(PR)) if (/Wizard Oil|Mana Oil/.test(k) && PR[k]) PR[k] = PR[k] / 5; // enchanting oils: 5 charges per bottle, priced per application
  const priceNote = LIVE && LIVE.prices ? `Prices: live from Undermine Exchange (${LIVE.side} auction house, lowest buyout, updated ${Utilities.formatDate(new Date(typeof LIVE.when === 'number' ? LIVE.when * (LIVE.when < 1e12 ? 1000 : 1) : LIVE.when), 'America/Toronto', 'MMM d, h:mm a')}; ${LIVE.live} items live, the rest from the saved list).` : `Prices: saved Undermine list (${PJ.updated || ''})${LIVE && LIVE.err ? ' — live prices failed: ' + LIVE.err : ''}.`;
  const P = flatten(rep), B = rep.bossInfo;
  const order = Object.keys(B).sort((a, b) => { const [ca, ia] = a.split(':'), [cb, ib] = b.split(':'); return ca === cb ? B[a].t - B[b].t : (rep.merged || [rep.code]).indexOf(ca) - (rep.merged || [rep.code]).indexOf(cb); });
  const gold = p => Object.entries(p.items).reduce((s, [k, q]) => s + (PR[k] || 0) * q, 0) / 10000;
  const deaths = p => Object.keys(p.fights).reduce((s, bid) => s + ((B[bid] && B[bid].deaths) || []).filter(d => d[0] === p.name).length, 0);
  for (const p of P) {
    const pulls = Object.entries(p.fights).map(([bid, on]) => ({ bid, ...scorePull(rep, p, on) }));
    p.pulls = pulls; p.score = pulls.length ? Math.round(pulls.reduce((s, x) => s + x.score, 0) / pulls.length) : 0; p.L = LET(p.score);
    const mc = {}; pulls.forEach(x => x.miss.forEach(m => mc[m] = (mc[m] || 0) + 1));
    p.most = Object.entries(mc).filter(([, c]) => c / pulls.length >= 0.4).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([m, c]) => `${m} (${Math.round(c / pulls.length * 100)}%)`).join(', ') || 'Nothing regularly missing';
    p.flask = pulls.filter(x => !x.miss.includes('Flask')).length / Math.max(1, pulls.length);
    p.pot = pulls.filter(x => !x.miss.some(m => /^(Potion|Mana potion)/.test(m))).length / Math.max(1, pulls.length);
    const pots = Object.entries(p.items).filter(([k]) => (rep.cats[k] === 'Potion' && !/Protection Potion|Magic Resistance/.test(k)) || /Goblin Sapper Charge|The Big One/.test(k)).reduce((s, [, q]) => s + q, 0);
    p.perBoss = pots / Math.max(1, pulls.length); p.gold = gold(p); p.deaths = deaths(p); p.ench = enchMissing(p);
    { const low = (p.gear || []).filter(g => g[3] && g[3] < 40 && !['Shirt', 'Tabard'].includes(g[0])).length, e = p.ench || [];
      p.gearPen = Math.min(20, 4 * e.filter(x => !x.endsWith('*')).length + 2 * e.filter(x => x.endsWith('*')).length + 4 * low);
      p.rawScore = p.score; p.score = Math.max(0, p.score - p.gearPen); p.L = LET(p.score); }
  }
  P.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  // Audit tab summary
  const au = ss.getSheetByName('Audit'); if (au) { au.getRange('B6').setValue(`${rep.title || ''} — ${rep.zones || ''} · ${P.length} players · ${order.length} boss pulls`); }

  // Grades
  let s = tab(ss, 'Grades');
  const head = ['#', 'Player', 'Spec', 'Class', 'Grade', 'Score', 'Flask (pulls)', 'Potion/rune/bomb (pulls)', 'Pots & sappers / boss', 'Deaths', 'Enchants / gear to fix', 'Gold spent', 'Most often missing'];
  const rows = P.map((p, i) => [i + 1, p.name, p.spec || '', p.cls, p.L, p.gearPen ? p.score + ' (' + p.rawScore + ' − ' + p.gearPen + ' gear)' : p.score, p.flask, p.pot, Math.round(p.perBoss * 10) / 10, p.deaths, p.ench ? (p.ench.concat((p.gear || []).filter(g => g[3] && g[3] < 40 && !['Shirt', 'Tabard'].includes(g[0])).map(g => g[0] + ' ilvl ' + g[3])).join(', ') || '✓') : '?', Math.round(p.gold * 100) / 100, p.most]);
  s.getRange(1, 1, 1, head.length).setValues([head]); if (rows.length) s.getRange(2, 1, rows.length, head.length).setValues(rows);
  if (rows.length) { s.getRange(2, 7, rows.length, 2).setNumberFormat('0%'); s.getRange(2, 12, rows.length, 1).setNumberFormat('#,##0.00" g"'); }
  const gradesNote = ('Each boss pull out of 100: flask 25 · potion, rune or bomb used in the fight 25 (healers: mana potion or rune) · food 10 · weapon oil or stone 10 (hunters exempt) · elixir/juju/drink buffs 30 (5 for tanks, 3 DPS, 2 healers). Grade = average of their pulls, minus gear: 4 per missing enchant, 2 per head/legs without libram/arcanum or shoulders without an enchant, 4 per item under ilvl 40 (max 20). A+ ≥ 95 · A ≥ 85 · B ≥ 70 · C ≥ 55 · D below. Enchants: * = head/legs without libram/arcanum or shoulders without an enchant (−2 each).');
  style(s, rows.length + 1, [36, 170, 110, 80, 58, 110, 70, 120, 92, 58, 170, 96, 360], gradesNote);
  if (rows.length) { paintGrades(s.getRange(2, 5, rows.length, 1), rows.map(r => [r[4]])); s.getRange(2, 13, rows.length, 1).setFontColor(MUT).setWrap(true); s.getRange(2, 1, rows.length, 1).setFontColor(MUT).setHorizontalAlignment('center'); s.getRange(2, 2, rows.length, 1).setFontWeight('bold'); s.getRange(2, 6, rows.length, 5).setHorizontalAlignment('center'); s.getRange(2, 12, rows.length, 1).setFontColor(GOLD); }

  // Boss grid (groups of the same raid share columns; the kill is shown, wipes folded in)
  s = tab(ss, 'Boss grid');
  const cols = []; for (const bid of order) { const b = B[bid]; let c = cols.find(x => x.raid === b.raid && x.name === b.name); if (!c) cols.push(c = { raid: b.raid, name: b.name, bids: [] }); c.bids.push(bid); }
  const gh = ['Player'].concat(cols.map(c => c.name)).concat(['Average']);
  s.getRange(1, 1, 1, gh.length).setValues([gh]);
  const grid = [], notes = [], letters = [];
  for (const p of P) {
    const row = [p.name], nr = [''], lr = [];
    for (const c of cols) {
      const mine = c.bids.map(bid => p.pulls.find(x => x.bid === bid)).filter(Boolean);
      if (!mine.length) { row.push(''); nr.push(''); lr.push(''); continue; }
      const show = [...mine].reverse().find(x => B[x.bid].kill) || mine[mine.length - 1];
      row.push(show.L + (mine.length > 1 ? ' ·' + mine.length : '')); lr.push(show.L);
      nr.push(mine.map(x => { const d = (B[x.bid].deaths || []).find(d => d[0] === p.name); return `${B[x.bid].kill ? 'Kill' : 'Wipe'}: ${x.L} ${x.score}/100${x.miss.length ? ' · missing ' + x.miss.join(', ') : ''}${d ? ' · died at ' + Math.floor(d[1] / 60) + ':' + String(d[1] % 60).padStart(2, '0') : ''}`; }).join('\n'));
    }
    row.push(p.L + ' ' + p.score); grid.push(row); notes.push(nr.concat([''])); letters.push(lr);
  }
  if (grid.length) {
    s.getRange(2, 1, grid.length, gh.length).setValues(grid).setNotes(notes);
  }
  style(s, grid.length + 1, [170].concat(cols.map(() => 48)).concat([80]), 'Hover a square for that pull: score, what was missing, and when they died. A small ·N means N attempts (the kill is shown).', true);
  if (grid.length) { paintGrades(s.getRange(2, 2, grid.length, cols.length), letters); s.getRange(2, 1, grid.length, 1).setFontWeight('bold'); s.getRange(2, gh.length, grid.length, 1).setFontColor(GOLD).setFontWeight('bold').setHorizontalAlignment('center'); }
  s.getRange(1, 2, 1, cols.length).setTextRotation(90).setVerticalAlignment('bottom').setHorizontalAlignment('center').setFontColor('#ffffff').setFontSize(11).setWrap(false); s.setRowHeight(1, 190); s.setFrozenColumns(1);

  // Gold
  s = tab(ss, 'Gold');
  const gr = P.slice().sort((a, b) => b.gold - a.gold).map(p => [p.name, Math.round(p.gold * 100) / 100, Object.entries(p.items).map(([k, q]) => [k, q, (PR[k] || 0) * q / 10000]).sort((a, b) => b[2] - a[2]).map(([k, q, g]) => `${q}× ${k}${g ? ' (' + g.toFixed(2) + ' g)' : ''}`).join(' · ')]);
  s.getRange(1, 1, 1, 3).setValues([['Player', 'Gold spent', 'Everything used (most expensive first)']]);
  if (gr.length) { s.getRange(2, 1, gr.length, 3).setValues(gr); s.getRange(2, 2, gr.length, 1).setNumberFormat('#,##0.00" g"'); s.getRange(2, 3, gr.length, 1).setWrap(true); }
  style(s, gr.length + 1, [170, 100, 900], priceNote + ' Wizard and mana oils are priced per use (a bottle has 5 charges). Flasks, elixirs and oils taken before logging are estimated from how long they were up.');
  if (gr.length) { s.getRange(2, 1, gr.length, 1).setFontWeight('bold'); s.getRange(2, 2, gr.length, 1).setFontColor(GOLD).setFontWeight('bold'); s.getRange(2, 3, gr.length, 1).setWrap(true).setFontColor('#c9ccd3'); s.autoResizeRows(2, gr.length); }

  // By boss
  s = tab(ss, 'By boss');
  const by = {};
  for (const rp of rep.players) for (const g of Object.values(rp.segs)) (g.pb || []).forEach((bid, i) => { const b = B[bid], k = b.raid + '|' + b.name; const o = by[k] = by[k] || { raid: b.raid, name: b.name, bids: new Set(), gold: 0 }; o.bids.add(bid); for (const [it, a] of Object.entries(g.pc || {})) if (a[i]) o.gold += (PR[it] || 0) * a[i] / 10000; });
  const br = Object.values(by).map(o => { const bl = [...o.bids].map(x => B[x]); return [o.name, o.raid, bl.length, bl.filter(x => !x.kill).length, bl.reduce((s, x) => s + (x.deaths || []).length, 0), Math.round(o.gold * 100) / 100]; }).sort((a, b) => b[5] - a[5]);
  s.getRange(1, 1, 1, 6).setValues([['Boss', 'Raid', 'Pulls', 'Wipes', 'Deaths', 'Gold of potions/runes/bombs used']]);
  if (br.length) { s.getRange(2, 1, br.length, 6).setValues(br); s.getRange(2, 6, br.length, 1).setNumberFormat('#,##0.00" g"'); }
  style(s, br.length + 1, [220, 140, 60, 60, 64, 120], 'Potions, runes, bombs and sappers used during each boss (and up to 20 s before the pull), every attempt and group together.');
  if (br.length) { s.getRange(2, 1, br.length, 1).setFontWeight('bold'); s.getRange(2, 2, br.length, 1).setFontColor(MUT); s.getRange(2, 3, br.length, 3).setHorizontalAlignment('center'); s.getRange(2, 6, br.length, 1).setFontColor(GOLD); }

  // Gear & enchants: one row per player, one column per slot (hover a cell for the item)
  s = tab(ss, 'Gear & enchants');
  const SL = ['Head', 'Shoulder', 'Back', 'Chest', 'Wrist', 'Hands', 'Legs', 'Feet', 'Weapon', 'Off-Hand', 'Ranged / Relic'];
  const ghd = ['Player', 'Missing'].concat(SL.map(x => x === 'Ranged / Relic' ? 'Ranged' : x));
  const gp = P.filter(p => p.gear).map(p => {
    const miss = (p.ench || []); const core = miss.filter(x => !x.endsWith('*')).length + (p.gear || []).filter(g => g[3] && g[3] < 40 && SL.includes(g[0])).length;
    const cells = SL.map(sl => { const g = p.gear.find(x => x[0] === sl); if (!g) return ['', '', 'none'];
      const need = miss.some(x => x.replace('*', '') === sl), low = g[3] && g[3] < 40;
      const gath = need && g[2] && miss.includes(sl);
      const txt = (gath ? g[2] + ' (no raid value)' : g[2] || (need ? (miss.includes(sl) ? 'MISSING' : sl === 'Shoulder' ? 'no shoulder enchant' : 'no libram') : '—')) + (low ? '\nilvl ' + g[3] + '!' : '');
      return [txt, g[1] + (g[3] ? ' (ilvl ' + g[3] + ')' : ''), low ? 'low' : gath ? 'miss' : g[2] ? 'ok' : need ? (miss.includes(sl) ? 'miss' : 'soft') : 'none']; });
    return { p, core, soft: miss.length - core, cells };
  }).sort((a, b) => b.core - a.core || b.soft - a.soft || a.p.name.localeCompare(b.p.name));
  s.getRange(1, 1, 1, ghd.length).setValues([ghd]);
  if (gp.length) {
    s.getRange(2, 1, gp.length, ghd.length).setValues(gp.map(r => [r.p.name, r.core ? r.core + ' to fix' : (r.soft ? 'libram/arcanum' : '✓')].concat(r.cells.map(c => c[0]))));
    s.getRange(2, 3, gp.length, SL.length).setNotes(gp.map(r => r.cells.map(c => c[1])));
  }
  style(s, gp.length + 1, [160, 125].concat(SL.map(() => 118)), 'One row per player: the enchant on each slot of the gear they wore on most boss pulls. Hover a cell to see the item. MISSING = a slot that should be enchanted; "no libram" = head/legs without a libram or arcanum; orange "ilvl N!" = a very low item level piece (under 40).', true);
  if (gp.length) {
    const col = { ok: '#7ee2a0', miss: '#ff7a7a', soft: GOLD, none: MUT, low: '#ff9f43' };
    s.getRange(2, 3, gp.length, SL.length).setFontColors(gp.map(r => r.cells.map(c => col[c[2]]))).setFontWeights(gp.map(r => r.cells.map(c => c[2] === 'miss' ? 'bold' : 'normal'))).setFontSize(9).setWrap(true).setHorizontalAlignment('center');
    s.getRange(2, 1, gp.length, 1).setFontWeight('bold');
    s.getRange(2, 2, gp.length, 1).setHorizontalAlignment('center').setFontColors(gp.map(r => [r.core ? '#ff7a7a' : r.soft ? GOLD : '#7ee2a0'])).setFontWeight('bold');
    s.setRowHeights(2, gp.length, 34);
  }
  s.setFrozenColumns(1);

  ss.setActiveSheet(ss.getSheetByName('Grades'));
}

/* MOODIVE 무다이브 — 무드를 찾지 말고, 빠져들어.
 * 서버도 비밀 키도 없이 GitHub Pages에서 도는 무드보드 장치
 * 1) 넣은 글 읽기  2) 검색어 정리  3) 이미지 모으기  4) 화면  5) 담은 무드
 */
(() => {
  'use strict';
  const W = window.MD_WORDS;
  const $ = id => document.getElementById(id);
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...kids.flat().filter(x => x != null && x !== false));
    return el;
  };
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
  };
  const https = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : ''; } catch { return ''; } };

  // 받침에 맞는 조사
  const josa = (w, a, b) => {
    const c = w.charCodeAt(w.length - 1) - 0xac00;
    if (c < 0 || c > 11171) return w + b;
    const t = c % 28;
    return w + (t === 0 || (a === '으로' && t === 8) ? b : a);
  };

  /* ---------- 1. 문장 읽기 ---------- */
  const AXES = [['thing', '소재', W.things], ['field', '분야', W.fields], ['form', '형태', W.forms], ['mood', '분위기', W.moods], ['material', '재료', W.materials], ['subject', '대상', W.subjects]];

  function read(text, drop = new Set(), translated = {}) {
    const found = [];
    for (const [axis, axisKo, list] of AXES) for (const e of list) {
      for (const m of text.matchAll(new RegExp(e[0].source, e[0].flags + 'g'))) if (m[0]) found.push({ axis, axisKo, ko: e[1], en: e[2], e, at: m.index, end: m.index + m[0].length });
    }
    // 겹치면 긴 쪽만 남긴다
    found.sort((a, b) => (b.end - b.at) - (a.end - a.at));
    const kept = [];
    for (const f of found) if (!kept.some(k => f.at < k.end && k.at < f.end)) kept.push(f);

    // '말고, 제외, 없이' 앞에 있는 낱말은 빼는 쪽으로
    const zones = [];
    for (const [re, back] of W.excludeMarks) for (const m of text.matchAll(re)) {
      const clause = Math.max(text.lastIndexOf(',', m.index), text.lastIndexOf('.', m.index), text.lastIndexOf('\n', m.index)) + 1;
      zones.push([Math.max(clause, m.index - back), m.index]);
    }
    const spans = [...kept]; // 같은 뜻의 낱말이 또 나오면 칩은 하나만
    for (const k of kept) k.out = zones.some(([a, b]) => k.at >= a && k.at < b);

    // 사전에 없는 낱말
    let rest = text;
    for (let i = kept.length - 1; i >= 0; i--) if (kept.findIndex(x => x.e === kept[i].e) !== i) kept.splice(i, 1);
    for (const k of spans) rest = rest.slice(0, k.at) + ' '.repeat(k.end - k.at) + rest.slice(k.end);
    const unknown = [];
    for (const m of rest.matchAll(/[가-힣A-Za-z]{2,}/g)) {
      const before = text[m.index - 1], after = spans.some(k => k.end === m.index);
      if (after && /[가-힣]/.test(m[0])) continue; // 사전 낱말 뒤에 붙은 조사·어미
      if (zones.some(([a, b]) => m.index >= a && m.index < b) || /[가-힣A-Za-z]/.test(before || '') && after) continue;
      let w = m[0];
      if (W.stop.test(w) || /.(나|가|오|지|있|없|하|되|보이|리|치|기)는$/.test(w)) continue;
      const raw = w;
      w = w.replace(/(에서|으로|에게|처럼|같은|하는|되는|이랑|부터|까지)$/, '').replace(/([가-힣]{2,})(을|를|이|가|은|는|의|에|와|과|도|로)$/, '$1');
      if (w.length < 2 || W.stop.test(w)) continue;
      if (!/[가-힣]/.test(w) && /^(the|and|for|with|like|that|this|design|designs|of|in|on|not|but|system|concept|idea|style|mood|reference|references|project|visual|visuals|art|artwork|print|vibe|aesthetic|feeling|image|images|some|want|need)$/i.test(w)) continue;
      // '버스 정류장'처럼 붙어 있는 이름은 한 덩어리로
      const prev = unknown.at(-1);
      if (prev && prev.bare && prev.end + 1 === m.index && !/한$|운$/.test(prev.ko)) { prev.ko += ' ' + w; prev.end = m.index + raw.length; prev.bare = raw === w; continue; }
      unknown.push({ axis: 'word', ko: w, at: m.index, end: m.index + raw.length, bare: raw === w });
    }
    for (const u of unknown) { u.en = (/[가-힣]/.test(u.ko) ? translated[u.ko] : u.ko.toLowerCase()) || ''; u.axisKo = '낱말'; }
    const id = c => c.axis + ':' + c.ko;
    const all = [...kept.sort((a, b) => a.at - b.at), ...unknown.slice(0, 3)].filter(c => !drop.has(id(c)));
    const inn = all.filter(c => !c.out);
    const by = a => inn.filter(c => c.axis === a);
    const fields = by('field');
    const strong = fields.filter(f => f.ko !== '그래픽');
    const head = strong.at(-1) || fields.at(-1) || null;
    return {
      text, chips: all.map(c => ({ ...c, id: id(c) })), head, side: strong.filter(f => f !== head),
      things: by('thing'), forms: by('form'), moods: by('mood'), materials: by('material'), subjects: by('subject'),
      words: by('word').filter(w => w.en), pending: by('word').filter(w => !w.en).map(w => w.ko),
      out: all.filter(c => c.out)
    };
  }

  async function translateMissing(words, cache) {
    await Promise.all(words.map(async w => {
      if (cache[w]) return;
      try {
        const d = await getJSON('https://api.mymemory.translated.net/get?' + new URLSearchParams({ q: w, langpair: 'ko|en' }));
        const t = (d.responseData?.translatedText || '').toLowerCase().replace(/[^a-z\s-]/g, ' ').replace(/\b(the|a|an|of|to|is|are|it|be)\b/g, ' ').replace(/\s+/g, ' ').trim();
        if (t && d.responseStatus == 200) cache[w] = t.split(' ').slice(0, 3).join(' ');
      } catch { /* 번역이 안 되면 칩에 그대로 알린다 */ }
    }));
    store.set('moodive-dict', cache);
  }

  /* ---------- 2. 검색어 정리 ---------- */
  const tidy = s => { const seen = new Set(); return s.replace(/\s+/g, ' ').trim().split(' ').filter(w => !seen.has(w) && seen.add(w)).join(' '); };
  const uniq = a => [...new Set(a.filter(Boolean))];
  const hash = s => [...s].reduce((a, c) => (a * 31 + c.codePointAt(0)) >>> 0, 7);

  function makeLane(kind, pick, p) {
    const f = p.head, fq = f ? f.en : 'graphic design', fm = f ? f.e[3] : 'print', fko = f ? f.ko : '그래픽';
    const order = W.forms.map(e => e[1]);
    const form = [...p.forms].sort((a, b) => order.indexOf(a.ko) - order.indexOf(b.ko))[0], mat = p.materials[0], word = p.words[0], subj = p.subjects[0], mood = p.moods[0];
    const key = word || form || mat || subj || mood;
    const core = key ? key.en : '', coreKo = key ? key.ko : '';
    const cm = W.museum[core] || core, fs = W.short[fq] || fq;
    const outEn = p.out.map(o => o.en).join(' ');
    const ok = t => !outEn || !t.split(' ').some(w => w.length > 3 && outEn.includes(w));
    const at = list => { const l = list.filter(x => ok(Array.isArray(x) ? x[1] : x)); return l[pick % l.length]; };
    const spin = a => { const n = hash(p.text) % a.length; return [...a.slice(n), ...a.slice(0, n)]; };
    switch (kind) {
      case 'main': {
        const extra = [mood, form, word, mat, p.words[1], subj].filter(Boolean).slice(0, 3).map(x => x.en);
        const side = p.side[0] ? p.side[0].en.split(' ')[0] : '';
        return { to: fko, q: tidy([...extra, side, fq].join(' ')), m: [`${cm}@${fm}`], o: uniq([tidy(`${cm} ${fs}`), fs]) };
      }
      case 'field': {
        const d = at(W.detours.field.filter(x => !f || (x[0] !== f.ko && !f.en.includes(x[2])) ));
        return { to: d[0], q: tidy(`${core} ${d[1]}`), m: [`${cm}@${d[2]}`], o: uniq([tidy(`${cm} ${d[1]}`), d[1]]) };
      }
      case 'era': {
        const d = at(W.detours.era);
        return { to: d[0], q: tidy(`${d[1]} ${core && d[1].length < 14 ? core : ''} ${fq}`), m: [`${d[2]}@${fm}`], o: uniq([tidy(`${d[1]} ${fs}`), d[1]]) };
      }
      case 'material': {
        const d = at(W.detours.material.filter(x => !mat || !mat.en.includes(x[2])));
        return { to: d[0], q: tidy(`${core || fq} ${d[1]}`), m: [`${cm}@${d[2]}`], o: uniq([tidy(`${cm} ${d[1]}`), d[1]]) };
      }
      case 'opposite': {
        const list = uniq([form?.e[4], mood?.e[3], ...spin(W.detours.opposite)]);
        const d = at(list);
        const ko = W.oppositeKo[d] || d;
        return { to: ko, q: tidy(`${d} ${fq}`), m: [`${d.split(' ')[0]}@${fm}`], o: uniq([tidy(`${d.split(' ')[0]} ${fs}`), d]) };
      }
      default: {
        const d = at(uniq([...(form ? form.e[3] : []), ...spin(W.detours.odd)]));
        const ko = W.oddKo[d] || d;
        return { to: ko, q: d, m: [d] };
      }
    }
  }

  // ChatGPT 대화나 쉼표로 적은 키워드에서 바로 쓸 수 있는 영어 검색어를 골라낸다
  function pickPhrases(text) {
    const out = [], rest = [];
    const clean = s => s.replace(/^[\s>*•\-–—·#\d.)(]+/, '').replace(/[*_`"“”‘’']/g, '').replace(/\([^)]*[가-힣][^)]*\)/g, '').trim();
    const ok = (s, min) => /^[A-Za-z][A-Za-z0-9 &+/'-]*$/.test(s) && s.split(/\s+/).length >= min && s.split(/\s+/).length <= 6 && s.length < 60;
    const parts = text.split(/\n+/).flatMap(l => l.split(/[,;|]|\s\/\s/));
    const many = parts.length > 1;
    for (const raw of parts) {
      const quoted = [...raw.matchAll(/["“`]([^"”`]+)["”`]/g)].map(m => clean(m[1])).filter(s => ok(s, 1));
      if (quoted.length) { out.push(...quoted); rest.push(raw.replace(/["“`][^"”`]+["”`]/g, ' ')); continue; }
      const s = clean(raw), left = clean(s.split(/\s*(?::|→|=|–|—|\s-\s)\s*/)[0]), right = clean(s.split(/\s*(?::|→|=)\s*/).at(-1));
      const hit = [s, left, right].find(x => ok(x, many ? 1 : 99));
      if (hit) { out.push(hit); if (/[가-힣]/.test(s)) rest.push(s.replace(hit, ' ')); } else rest.push(raw);
    }
    const talk = /^(sure|here|okay|ok|yes|you|chatgpt|keywords?|pinterest|behance|copy code|user|assistant|search)\b/i;
    const koItems = many ? uniq(parts.map(clean).filter(x => /[가-힣]/.test(x) && x.length >= 2 && x.length <= 18 && x.split(' ').length <= 4 && !/[.!?:]$/.test(x) && !/(요|[습했한된이]다|까|줘|싶어|[^로]고|하게|제외)$/.test(x))) : [];
    return { koItems: koItems.length > 1 || out.length ? koItems.slice(0, 8) : [], phrases: uniq(out.map(s => s.toLowerCase().replace(/\s+/g, ' ').trim())).filter(s => !talk.test(s)).slice(0, 12), rest: rest.join('\n').trim() };
  }

  const COLORS = [['#00b6f5', 0], ['#2b12f5', 1], ['#ffe600', 0], ['#ff5a4d', 0], ['#22e36b', 0], ['#4a2a52', 1], ['#b9a0d6', 0], ['#3c4a2c', 1], ['#35d6cc', 0], ['#c9a94a', 0]];
  // 검색 방향: 말한 그대로를 먼저 두껍게, 그다음 옆으로 넓힌다
  const koOf = en => W.things.find(t => t[2] === en || t[2] + 's' === en)?.[1] || '';
  const thingOf = p => p.things[0] || p.words[0] || null;
  const hasKo = t => /[가-힣]/.test(t);
  function suggest(p, round = 0) { const t = thingOf(p); return t ? aboutThing(p, t.en, round, hasKo(t.ko) ? t.ko : koOf(t.en)) : aboutFeeling(p, round); }
  // 오리, 고양이처럼 소재가 있을 때: 소재는 붙잡고 그래픽의 종류만 바꾼다
  function aboutThing(p, t, round, tk) {
    const mood = (p.moods[0] || p.materials[0])?.en.split(' ')[0] || '', f = p.head, fs = f ? W.short[f.en] || f.en : 'graphic', moodKo = (p.moods[0] || p.materials[0])?.ko || '', must = '!' + t + (tk ? ' ' + tk : ''), ko2 = x => tk ? tidy(`${moodKo} ${tk} ${x}`) : '', noun = t.split(' ').at(-1);
    const make = ([ko, en, type]) => ({ ko, kq: ko2(ko), q: tidy(`${mood} ${t} ${en}`), m: type ? [`${t}@${type}`] : [], o: [tidy(`${t} ${en}`)], must,
      s: en === 'illustration' ? [`rawpixel:${t} illustration`, `wkd:${t}`] : en === 'icon' ? [`mono:${t}`] : en === 'sticker' ? [`icon:${t}`] : en === 'character' ? [`rawpixel:${t} cartoon`] : en === 'logo' ? [`wkl:${t}`] : [] });
    const rest = W.formats.filter(([ko, en]) => !f || (ko !== f.ko && !f.en.includes(en)));
    if (round) return rest.slice(7 + (round - 1) * 3, 7 + round * 3).map(make);
    const plain = !f || f.ko === '그래픽', adj = p.things[0] && p.words[0] ? p.words[0].en.split(' ')[0] : '', main = { ko: '말한 그대로', kq: hasKo(p.text) && p.text.length <= 40 ? p.text : ko2(plain ? '그래픽' : f.ko), q: tidy(`${mood} ${adj} ${t} ${plain ? 'graphic' : f.en}`), m: f && !plain ? [`${t}@${f.e[3]}`] : [], o: uniq([tidy(`${adj || mood} ${t} ${plain ? 'graphic' : fs}`), tidy(`${adj || mood} ${noun}`), t]), must, s: [`icon:${t}`, `rawpixel:${mood ? mood + ' ' : ''}${t}`, ...(tk ? [`ko:${tk} ${f && !plain ? f.ko : '그래픽'}`] : []), ...(f?.ko === '로고' ? [`wkl:${t}`] : [])] };
    const others = [...p.things.slice(1), ...(p.things[0] ? [] : p.words.slice(1))].slice(0, 2).map(x => ({ ko: x.ko, kq: hasKo(x.ko) ? `${x.ko} ${f?.ko || '그래픽'}` : '', q: tidy(`${x.en} ${fs}`), m: [], o: uniq([tidy(`${x.en} ${fs}`), x.en]), must: '!' + x.en, s: [`icon:${x.en}`, `rawpixel:${x.en}`] }));
    return [main, ...others, ...rest.slice(0, 7).map(make)];
  }
  function aboutFeeling(p, round) {
    const s = hash(p.text), fko = p.head ? p.head.ko : '그래픽', feel = [...p.forms, ...p.words, ...p.materials, ...p.subjects, ...p.moods].map(c => c.ko).find(hasKo) || '', L = (k, n) => { const l = makeLane(k, n, p); return { ko: l.to, kq: !hasKo(p.text) ? '' : tidy(k === 'era' || k === 'opposite' ? `${l.to} ${fko}` : k === 'odd' ? l.to : `${feel} ${l.to}`), q: l.q, m: l.m, o: l.o }; };
    if (round) return [L('era', s % 10 + round), L('material', s % 7 + round), L('field', s % 9 + round), L(round % 2 ? 'opposite' : 'odd', round - round % 2)];
    const f = p.head, fq = f ? f.en : 'graphic design', fm = f ? f.e[3] : 'print', main = L('main', 0);
    main.ko = '말한 그대로'; main.kq = hasKo(p.text) && p.text.length <= 40 ? p.text : hasKo(p.text) ? tidy(`${feel} ${fko}`) : '';
    const near = [...p.forms, ...p.moods, ...p.materials, ...p.words, ...p.subjects].slice(0, 3)
      .map(c => ({ ko: c.ko, kq: hasKo(p.text) ? `${c.ko} ${fko}` : '', q: tidy(`${c.en} ${fq}`), m: [`${W.museum[c.en] || c.en}@${fm}`], o: uniq([tidy(`${W.museum[c.en] || c.en} ${W.short[fq] || fq}`), c.en]) }));
    return [main, ...near, L('era', s % 10), L('material', s % 7), L('field', s % 9), L('odd', 0), L('era', s % 10 + 3)];
  }
  const MEDIA = /^(logos?|posters?|graphics?|designs?|illustrations?|icons?|stickers?|patterns?|typography|lettering|flyers?|branding|brand|identity|packaging|package|covers?|album|book|magazine|editorial|layout|prints?|characters?|web|website|ui|art|drawings?|photography|photo|aesthetic|style|modern|minimal|retro|vintage|experimental|abstract|creative|contemporary)$/;
  const fromPhrase = q => {
    const w = q.split(' '), hit = W.types.find(([re]) => re.test(q)), idea = w.filter(x => !MEDIA.test(x)), it = idea.join(' '), drawn = /logo|icon|illustration|character|graphic|sticker|mascot|cartoon/.test(q);
    return { ko: '', q, m: [hit ? `${it || w[0]}@${hit[1]}` : q], o: uniq([w.filter(x => x !== 'design').slice(0, 3).join(' ') || q, it && idea.length < w.length ? idea.slice(0, 2).join(' ') : w.slice(0, 2).join(' ')]), must: (idea.length ? idea : w).join(' '), s: drawn && idea.length && idea.length < 3 ? [`icon:${it}`, `rawpixel:${it} illustration`] : [] };
  };
  const dedupe = (ks, have = []) => { const seen = new Set(have.map(k => k.q)); return ks.filter(k => k.q && !seen.has(k.q) && seen.add(k.q)); };

  /* ---------- 3. 이미지 모으기 ---------- */
  async function getJSON(url, ms = 12000) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    try {
      const r = await fetch(url, { signal: c.signal });
      if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status });
      return await r.json();
    } finally { clearTimeout(t); }
  }
  const no = '제목 없음';
  const API = { // (검색어, 몇 번째 쪽) → 이미지 목록
    'V&A': async (q, p) => { // '개념@종류': 종류가 맞는 물건만 남긴다
      const [idea, type] = q.includes('@') ? q.split('@') : [q, ''], url = o => 'https://api.vam.ac.uk/v2/objects/search?' + new URLSearchParams({ images_exist: 1, page_size: 45, page: p, ...o });
      const d = await getJSON(url(type && !idea ? { q_object_type: type } : { q: `${idea} ${type}`.trim() }));
      if (type) { const n = type.split(' ').at(-1).replace(/s$/, ''); d.records = (d.records || []).filter(r => (r.objectType || '').toLowerCase().includes(n)); }
      else d.records = (d.records || []).filter(r => hit(`${r._primaryTitle} ${r.objectType} ${r._primaryMaker?.name}`, idea));
      return (d.records || []).filter(r => r._primaryImageId).map(r => {
        const b = https(r._images?._iiif_image_base_url) || `https://framemark.vam.ac.uk/collections/${r._primaryImageId}/`;
        return { id: 'va-' + r.systemNumber, src: b + 'full/!400,600/0/default.jpg', big: b + 'full/!1000,1000/0/default.jpg', small: b + 'full/!120,120/0/default.jpg', title: r._primaryTitle || r.objectType || no, kind: r.objectType || '', maker: r._primaryMaker?.name || '', date: r._primaryDate || '', page: 'https://collections.vam.ac.uk/item/' + r.systemNumber + '/', source: 'V&A', license: '© Victoria and Albert Museum' };
      });
    },
    'Openverse': async (q, p) => { // 로그인 없이는 한 번에 20장까지
      const d = await getJSON('https://api.openverse.org/v1/images/?' + new URLSearchParams({ page_size: 20, page: p, ...(/^(rawpixel|svgsilh):/.test(q) ? { source: q.split(':')[0], q: q.split(':')[1] } : { q: q.replace(/^ko:/, '') }) }), 20000);
      return (d.results || []).map(r => ({ id: 'ov-' + r.id, src: https(r.thumbnail) || https(r.url), big: https(r.url), title: r.title || no, tags: (r.tags || []).slice(0, 12).map(t => t.name), maker: r.creator || '', date: '', page: https(r.foreign_landing_url), source: 'Openverse' + (r.source ? ` (${r.source})` : ''), license: r.license ? ('CC ' + r.license + ' ' + (r.license_version || '')).toUpperCase().trim() : '', w: r.width, h: r.height }));
    },
    '클리블랜드 미술관': async (q, p) => {
      const d = await getJSON('https://openaccess-api.clevelandart.org/api/artworks/?' + new URLSearchParams({ q, has_image: 1, limit: 15, skip: (p - 1) * 15, fields: 'id,title,creators,images,url,share_license_status,creation_date,type' }));
      return (d.data || []).filter(r => r.images?.web?.url).map(r => ({ id: 'cm-' + r.id, src: https(r.images.web.url), big: https(r.images.web.url), title: r.title || no, kind: r.type || '', maker: (r.creators?.[0]?.description || '').replace(/\s*\(.*/, ''), date: r.creation_date || '', page: https(r.url), source: '클리블랜드 미술관', license: r.share_license_status === 'CC0' ? 'CC0' : '저작권 확인 필요', w: +r.images.web.width, h: +r.images.web.height }));
    },
    'Wikimedia': async (q, p) => {
      const d = await getJSON('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: /^wkd:/.test(q) ? q.slice(4).split(' ').map(w => 'intitle:' + w).join(' ') + ' filetype:drawing' : /^wkl:/.test(q) ? q.slice(4).split(' ').map(w => 'intitle:' + w).join(' ') + ' intitle:logo' : q.split(' ').slice(0, 2).map(w => 'intitle:' + w).join(' ') + ' filetype:bitmap', gsrnamespace: 6, gsrlimit: 20, gsroffset: (p - 1) * 20, prop: 'imageinfo', iiprop: 'url|extmetadata|size', iiurlwidth: 500, format: 'json', formatversion: 2, origin: '*' }));
      return (d.query?.pages || []).filter(x => x.imageinfo?.[0]?.thumburl && !/\b(maps?|flag|locator|diagram|areas?|production|traffic|orbital|camouflage|signature|autograph|chart|graph|statistics|distribution)\b/i.test(x.title)).map(x => { const i = x.imageinfo[0], m = i.extmetadata || {}, t = s => (s || '').replace(/<[^>]+>/g, '').trim(); return { id: 'wc-' + x.pageid, src: https(i.thumburl), big: https(i.thumburl), title: x.title.replace(/^File:|\.\w+$/g, ''), maker: t(m.Artist?.value).slice(0, 80), date: '', page: https(i.descriptionurl), source: 'Wikimedia', license: t(m.LicenseShortName?.value), w: i.width, h: i.height }; });
    }
  };
  API['Iconify'] = async (q, p) => { // 요즘 벡터 그래픽과 이모지. 색이 있는 것과 한 색인 것을 나눠 쓴다
    const [mode, word] = q.split(':'), need = word.split(' ').at(-1);
    const d = await getJSON('https://api.iconify.design/search?' + new URLSearchParams({ query: need, limit: 200 })), skip = /^(logos|thesvg|selfhst|devicon|simple-icons|vscode-icons|cib|cbi|skill-icons|material-icon-theme|arcticons)/;
    const all = (d.icons || []).map(i => { const [set, name] = i.split(':'); return { i, set, name, c: d.collections?.[set] || {} }; })
      .filter(x => !skip.test(x.set) && x.name.split('-').some(t => t === need || t === need + 's') && (mode === 'icon') === !!x.c.palette);
    const seen = {}, pick = all.filter(x => (seen[x.set] = (seen[x.set] || 0) + 1) <= (mode === 'icon' ? 4 : 2)).slice((p - 1) * 24, p * 24);
    return pick.map(x => ({ id: 'ic-' + x.i, src: `https://api.iconify.design/${x.set}/${x.name}.svg?height=400`, big: '', title: x.name.replace(/-/g, ' '), kind: 'icon', maker: x.c.author?.name || '', date: '', page: `https://icon-sets.iconify.design/${x.set}/${x.name}/`, source: 'Iconify ' + (x.c.name || x.set), license: x.c.license?.title || '', w: 1, h: 1, art: mode }));
  };
  // 낱말이 정말 들어 있는지. duck은 ducks, duckling과는 맞고 duckdb와는 안 맞는다
  const hit = (text, words) => words.toLowerCase().split(/[\s-]+/).filter(w => w.length > 1 || hasKo(w)).some(w => hasKo(w) ? text.includes(w) : new RegExp('\\b' + w.replace(/[^a-z0-9]/g, '').replace(/(ies|y|es|e|s)$/, m => w.length > 4 ? '' : m) + '(s|es|y|ies|e|ling|lings|ing|ed|ar|al)?\\b', 'i').test(text));
  const isOld = x => { // 1890년 이전 물건
    const t = `${x.date || ''} ${x.title} ${(x.tags || []).join(' ')}`, y = (t.match(/\b1\d{3}\b/g) || []).map(Number).filter(n => n > 1000 && n < 1990), c = t.match(/\b(\d{1,2})(st|nd|rd|th)[ -]century/i);
    return (y.length && Math.min(...y) < 1890) || (c && +c[1] <= 19) || /\b(medieval|ancient|antique|roman|egyptian|renaissance|byzantine|biblical|naturalist'?s? miscellany)\b/i.test(t);
  };
  const LAST = { 'Iconify': 3,  'V&A': 8, 'Openverse': 3, '클리블랜드 미술관': 4, 'Wikimedia': 5 };
  const memo = new Map();
  const ask = (name, q, p = 1) => {
    const key = name + p + q;
    if (!memo.has(key)) { const job = API[name](q, p).then(r => r.filter(x => x.src && x.page)); memo.set(key, job); job.catch(() => memo.delete(key)); }
    return memo.get(key);
  };

  const LINKS = [['Pinterest', q => 'https://www.pinterest.com/search/pins/?q=' + encodeURIComponent(q)], ['Behance', q => 'https://www.behance.net/search/projects?search=' + encodeURIComponent(q)], ['Google', q => 'https://www.google.com/search?udm=2&q=' + encodeURIComponent(q)]];

  /* ---------- 4. 화면 ---------- */
  let toastT;
  const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); };
  const dict = store.get('moodive-dict', {});
  const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
  let view = 'home';

  /* 처음 화면: 글자를 채우는 이미지 */
  const GLYPH = { M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'], O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'], I: ['111', '010', '010', '010', '010', '010', '111'], V: ['10001', '10001', '10001', '10001', '01010', '01010', '00100'], E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'] };
  const EX = ['둥근 원이 갈라지는 소셜 클럽 로고', '차갑고 투명한 크롬 향수 패키지', 'kinetic typography, riso print, club flyer', '여백이 많은 조용한 전시 포스터'];
  let cells = [], markShape = '';
  function drawMark() {
    const small = matchMedia('(max-width: 760px)').matches, shape = small ? 'MOOD/IVE' : 'MOODIVE';
    if (shape === markShape) return; markShape = shape; cells = [];
    const out = [], cols = small ? 23 : 39;
    shape.split('/').forEach((word, li) => {
      if (li) for (let i = 0; i < cols; i++) out.push(h('i'));
      for (let y = 0; y < 7; y++) {
        const bits = [...word].map(c => GLYPH[c][y]).join('0').padEnd(cols, '0');
        [...bits].forEach((b, x) => { const i = h('i'); if (b === '1') { i.className = 'on'; i.style.setProperty('--c', COLORS[(x * 7 + y * 3 + (x * y) % 5) % COLORS.length][0]); cells.push(i); } out.push(i); });
      }
    });
    $('mark').replaceChildren(...out);
  }
  let markRun = 0;
  async function fillMark(qs) {
    const run = ++markRun, got = (await Promise.allSettled(qs.map(q => ask('V&A', q)))).flatMap(r => r.status === 'fulfilled' ? [r.value] : []);
    if (run !== markRun || view !== 'home') return;
    const pics = []; for (let i = 0; i < 45; i++) got.forEach(g => g[i] && pics.push(g[i].small));
    if (pics.length < 12) return; // 몇 장 없으면 색면 그대로 둔다
    const order = cells.map((c, i) => [c, (i * 37) % cells.length]);
    for (const [c, n] of order) setTimeout(() => {
      if (run !== markRun) return;
      const im = h('img', { alt: '', src: pics[n % pics.length] });
      im.onload = () => { im.classList.add('in'); setTimeout(() => { while (c.firstChild !== im && c.firstChild) c.firstChild.remove(); }, 400); };
      im.onerror = () => im.remove(); c.append(im);
    }, n * 9);
  }
  const START_MARK = ['psychedelic@poster', '@furnishing fabric', '@badge', '@record sleeve', 'toy'];
  let typeT;
  $('ask').addEventListener('input', e => {
    grow(e.target); clearTimeout(typeT);
    typeT = setTimeout(() => { const t = e.target.value.trim(); if (!t) return fillMark(START_MARK); fillMark(uniq(plan(t).keys.slice(0, 8).map(k => k.m[0]).filter(Boolean))); }, 700);
  });

  // 넣은 글 → 제목과 검색어
  function plan(text) {
    const { phrases, rest, koItems } = pickPhrases(text);
    const idea = phrases.length ? rest.replace(/\s+/g, ' ').slice(0, 400) : text, talk = phrases.length >= 3, p = read(talk || !idea ? phrases.join(' ') : idea, new Set(), dict);
    const korean = /[가-힣]/.test(idea), known = p.chips.some(c => !c.out);
    const each = koItems.map(t => { const q = read(t, new Set(), dict), k = suggest(q)[0]; return k && q.chips.some(c => c.en) ? { ...k, ko: '', kq: t } : null; }).filter(Boolean);
    let keys = phrases.map(fromPhrase);
    if (each.length) { keys = [...each, ...keys]; if (keys.length < 5) keys = keys.concat(suggest(p).slice(1, 6)); }
    else if (!phrases.length) keys = suggest(p);
    else if (keys.length < 4 && korean && known && idea.length < 200) keys = keys.concat(suggest(p).slice(0, 7 - keys.length));
    else if (keys.length < 5) { const all = read(phrases.join(' '), new Set(), dict); keys = keys.concat(suggest(all).slice(-4)); }
    const short = text.length <= 70 && !text.includes('\n');
    const first = text.split(/\n/).map(l => l.trim()).find(l => l.length > 3 && /^[가-힣]/.test(l) && !/[A-Za-z]{3}/.test(l) && !/검색|키워드|추천|콘셉트예요|좋아요|정리/.test(l)) || '';
    const title = !phrases.length || short ? text : first && first.length <= 60 ? first : phrases.slice(0, 3).join(', ');
    return { title: title.slice(0, 120), keys: dedupe(keys).slice(0, 12), out: uniq(p.out.flatMap(o => W.excludeTitles[o.en] || [o.en])), outKo: p.out.map(o => o.ko), pending: phrases.length > 4 && !koItems.length ? [] : uniq([...p.pending, ...koItems.flatMap(t => read(t, new Set(), dict).pending)]).slice(0, 8), p };
  }

  const B = { title: '', keys: [], out: [], outKo: [], depth: 1, solo: -1, items: [], ids: new Set(), cols: [], want: 0, run: 0, round: 0, busy: false, p: null };
  let size = store.get('moodive-size', 1), old = store.get('moodive-old', false);
  const WIDTH = [300, 205, 128];

  async function dive(text) {
    text = text.trim();
    if (!text) { toast('한 줄만 적어 주세요.'); $('ask').focus(); return; }
    let r = plan(text);
    if (view === 'home') { $('home').classList.add('diving'); }
    const wait = new Promise(ok => setTimeout(ok, view === 'home' && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 600 : 0));
    if (r.pending.length) { await translateMissing(r.pending, dict); r = plan(text); }
    await wait; $('home').classList.remove('diving');
    store.set('moodive-recent', [r.title, ...store.get('moodive-recent', []).filter(x => x !== r.title)].slice(0, 5));
    open({ ...r, depth: 1 }, true);
  }
  const pack = () => '#board?' + new URLSearchParams({ t: B.title, d: B.depth, k: JSON.stringify(B.keys.map(k => [k.ko, k.q, k.m.join('|'), (k.o || []).join('|'), k.must || '', (k.s || []).join('|'), k.kq || ''])), ...(B.out.length ? { x: B.out.join('|'), xk: B.outKo.join('|') } : {}) });
  const save = push => history[push ? 'pushState' : 'replaceState'](null, '', pack());

  function open(r, push) {
    Object.assign(B, { title: r.title, keys: [], out: r.out || [], outKo: r.outKo || [], depth: r.depth || 1, solo: -1, items: [], ids: new Set(), want: 0, round: 0, p: r.p || read(r.title, new Set(), dict) });
    B.run++; B.busy = false;
    addKeys(r.keys);
    if (push) save(true);
    show('board');
    $('again').value = B.title; grow($('again'));
    drawKeys(); layout(); scrollTo(0, 0); more();
  }
  function addKeys(ks) {
    for (const k of dedupe(ks, B.keys)) { const n = B.keys.length, c = COLORS[n % COLORS.length]; B.keys.push({ ...k, n, c: c[0], t: c[1] ? '#f4f5f5' : '#1c1820', queue: {}, page: 0, count: 0, end: false, fail: 0 }); }
  }

  // 한 검색어의 다음 쪽을 모든 출처에서 가져와 줄을 세운다
  async function fetchKey(k) {
    const run = B.run, p = ++k.page;
    const must = (k.must || (k.o?.[0] && !k.s ? k.o[0] : '')), strict = must[0] === '!', need = must.replace('!', '');
    const push = (list, from) => {
      let n = 0; if (run !== B.run || !B.keys.includes(k)) return 0;
      for (const x of list) {
        const sig = x.title.toLowerCase() + '|' + x.maker, words = (x.title + ' ' + (x.kind || '') + ' ' + (x.tags || []).join(' ')).toLowerCase();
        if (B.ids.has(x.id) || ((x.title.length > 12 || /rawpixel/.test(x.source)) && B.ids.has(sig)) || B.out.some(b => words.includes(b)) || W.block.test(words) || (!old && isOld(x)) || (need && (strict || from !== 'V&A') && !hit(strict && from === 'Openverse' && !/rawpixel/.test(x.source) ? x.title : words, need))) continue;
        B.ids.add(x.id); B.ids.add(sig); (k.queue[from] ||= []).push(x); k.count++; n++;
      }
      drawCounts(); pour(); return n;
    };
    let dead = 0, fresh = 0;
    await Promise.all(Object.keys(API).map(async name => {
      if (p > LAST[name]) return;
      const extra = (k.s || []).filter(q => /^(icon|mono):/.test(q) ? name === 'Iconify' : /^wk/.test(q) ? name === 'Wikimedia' : /^(rawpixel|svgsilh|ko):/.test(q) && name === 'Openverse');
      const qs = name === 'Iconify' ? [] : name === 'Openverse' ? (k.o || k.m).slice(0, 3) : name === 'V&A' ? k.m : old ? (k.o || k.m).slice(0, 1) : [];
      let n = 0;
      await Promise.all([...extra.map(async q => { try { const r = await ask(name, q, p); n += r.length; push(r, name); } catch { dead += .5; } }), (async () => {
        try { let got = 0; for (const q of qs) { const r = await ask(name, q, p); n += r.length; got += push(r, name); if (got >= 8) break; } } catch { dead++; }
      })()]);
      fresh += n;
    }));
    if (run !== B.run) return;
    k.fail = dead; if (!fresh) k.end = true;
  }
  const left = k => Object.values(k.queue).reduce((a, l) => a + l.length, 0);
  const next = k => { const names = Object.keys(k.queue).filter(n => k.queue[n].length); if (!names.length) return null; k.turn = (k.turn || 0) + 1; return k.queue[names[k.turn % names.length]].shift(); };
  const live = () => B.keys.filter(k => B.solo < 0 || k.n === B.solo);
  async function more() {
    B.want += B.cols.length * (size === 2 ? 14 : size ? 9 : 6); pour();
    if (B.busy) return;
    B.busy = true; const run = B.run; tail();
    for (let i = 0; i < 4 && run === B.run; i++) {
      if (live().reduce((a, k) => a + left(k), 0) + shown() >= B.want) break;
      let todo = live().filter(k => !k.end && k.page < 8);
      if (!todo.length) { if (B.solo >= 0 || B.round >= 3 || B.keys.every(k => k.fail > 2)) break; widen(); todo = live().filter(k => !k.page); if (!todo.length) break; }
      await Promise.all(todo.map(fetchKey)); if (run === B.run) doPour(true);
    }
    if (run !== B.run) return;
    B.busy = false; tail();
  }
  function restart() { B.run++; B.busy = false; B.items = []; B.ids = new Set(); B.want = 0; B.keys.forEach(k => Object.assign(k, { queue: {}, page: 0, count: 0, end: false, fail: 0 })); drawKeys(); layout(); more(); }
  function widen() { const b = B.keys.length; while (B.keys.length === b && B.round < 12) addKeys(suggest(B.p, ++B.round)); if (B.keys.length > b) { drawKeys(); save(); } }
  const shown = () => B.items.filter(x => B.solo < 0 || x.k === B.solo).length;

  // 검색어를 번갈아 섞어 가장 짧은 줄부터 채운다
  let pourT = 0;
  function pour() { if (!pourT) pourT = setTimeout(() => { pourT = 0; doPour(); }, 90); }
  function doPour(all) {
    if (shown()) B.cols.forEach(c => { c.y = c.el.offsetHeight / (c.el.clientWidth || 1); }); // 실제 높이로 줄 맞추기
    let room = B.want - shown(); const ks = live(), count = n => B.items.filter(i => i.k === n).length, cap = all || B.solo >= 0 ? Infinity : Math.ceil(B.want / B.keys.length * 1.5); // 한 검색어가 화면을 독차지하지 않게
    while (room > 0) { let moved = 0; for (const k of ks) { if (cap < Infinity && count(k.n) >= cap) continue; const x = next(k); if (!x) continue; moved++; const it = { x, k: k.n }; B.items.push(it); place(it); if (--room <= 0) break; } if (!moved) break; }
    if (shown()) document.querySelectorAll('.ghost').forEach(g => g.remove());
  }
  function place(it) {
    const c = B.cols.reduce((a, b) => b.y < a.y - .01 ? b : a), { x } = it, r = x.w && x.h ? Math.min(Math.max(x.h / x.w, .4), 2.2) : 1.2;
    c.el.append(tile(x, B.keys.find(k => k.n === it.k))); c.y += r + .03;
  }
  function layout() {
    const wall = $('wall'), g = size === 2 ? 2 : size ? 6 : 10, n = Math.max(size === 2 ? 5 : 2, Math.round(innerWidth / (innerWidth < 760 ? WIDTH[size] * .78 : WIDTH[size])));
    wall.style.setProperty('--g', g + 'px');
    B.cols = Array.from({ length: n }, () => ({ el: h('div', { class: 'col' }), y: 0 }));
    wall.replaceChildren(...B.cols.map(c => c.el));
    const cw = (innerWidth - g * (n + 1)) / n;
    if (B.solo < 0) saved.filter(x => x.mood === B.title && (x.type === 'pin' || x.type === 'behance')).forEach((x, i) => {
      const pin = x.type === 'pin', w = pin ? 236 : 404, t = pin ? 400 : 316, c = B.cols[i % n];
      c.el.append(h('figure', { class: 'tile mine' }, h('iframe', { src: pin ? `https://assets.pinterest.com/ext/embed.html?id=${x.pid}` : `https://www.behance.net/embed/project/${x.pid}?ilo0=1`, title: x.title, loading: 'lazy', style: `width:${w}px;height:${t}px;zoom:${cw / w}` }))); c.y += t / w;
    });
    const list = B.items.filter(x => B.solo < 0 || x.k === B.solo);
    list.forEach(place);
    if (!list.length) B.cols.forEach((c, i) => [0, 1, 2].forEach(j => c.el.append(h('div', { class: 'ghost', style: `aspect-ratio:1/${[1.3, .8, 1.5, 1, .7][(i * 2 + j) % 5]}` }))));
  }
  function tile(x, k) {
    const el = h('figure', { class: 'tile' + (x.art ? ' ' + x.art : ''), 'data-id': x.id, style: k && `--c:${k.c}` },
      h('button', { type: 'button', class: 'pic', 'aria-label': `${x.title} 크게 보기`, onclick: () => detail(x, k) },
        h('img', { src: x.art === 'mono' && k ? x.src + '&color=' + encodeURIComponent(k.t) : x.src, alt: x.title, loading: 'lazy', decoding: 'async', style: `aspect-ratio:${x.w && x.h ? Math.min(Math.max(x.w / x.h, .45), 2.5) : '1/1.2'}`, onload: e => { if (!(x.w && x.h)) e.target.style.aspectRatio = 'auto'; }, onerror: () => el.remove() })),
      k && h('span', { class: 'tag', style: `--c:${k.c};--t:${k.t}`, 'aria-hidden': 'true' }, k.kq || k.q),
      h('button', { type: 'button', class: 'keep', 'aria-pressed': String(has(x.id)), onclick: () => has(x.id) ? take(x.id) : put(x, k) }, has(x.id) ? '담음' : '담기'));
    return el;
  }

  function drawKeys() {
    const add = h('form', { class: 'key-add', onsubmit: e => { e.preventDefault(); const v = e.target.k.value.trim(); if (v) addTyped(v); } }, h('label', { class: 'sr', for: 'keyAdd' }, '검색어 더하기'), h('input', { id: 'keyAdd', name: 'k', maxlength: 80, placeholder: '+ 검색어', autocomplete: 'off' }));
    const block = k => h('button', { type: 'button', class: 'key', 'data-n': k.n, style: `--c:${k.c};--t:${k.t}`, 'aria-pressed': String(B.solo === k.n), title: '이 검색어만 보기', onclick: () => solo(k.n) }, k.kq && h('span', {}, k.kq), h('span', { lang: 'en', class: k.kq ? 'en' : '' }, k.q), h('sup', {}));
    $('slim').replaceChildren(...B.keys.map(block));
    $('keys').replaceChildren(...B.keys.map(block), add,
      h('button', { type: 'button', class: 'key-more', onclick: () => { widen(); B.want = Math.max(B.want, shown()); more(); toast('다른 분야, 시대, 재료의 검색어를 더했어요.'); } }, '더 넓게'));
    for (const id of ['keys', 'slim']) $(id).classList.toggle('solo', B.solo >= 0);
    $('cut').replaceChildren(...(B.outKo.length ? ['빼고 찾는 것', ...B.outKo.map(o => h('span', {}, ' ' + o))] : []));
    $('depth').textContent = B.depth > 1 ? `깊이 ${B.depth}` : '';
    document.body.dataset.depth = Math.min(B.depth, 5);
    drawCounts(); drawLine();
  }
  function drawCounts() { document.querySelectorAll('.key').forEach(b => { const k = B.keys.find(x => x.n === +b.dataset.n); if (k) b.querySelector('sup').textContent = [k.kq ? '' : k.ko, k.count || ''].filter(Boolean).join(' '); }); }
  function drawLine() {
    const k = B.keys.find(x => x.n === B.solo), on = k || B.keys[0];
    const oldies = h('button', { type: 'button', class: 'old', 'aria-pressed': String(old), onclick: () => { old = !old; store.set('moodive-old', old); restart(); } }, old ? '옛 유물 빼기' : '옛 유물도 보기');
    const sizes = h('span', { class: 'size', role: 'group', 'aria-label': '이미지 크기' }, ...['크게', '보통', '빽빽하게'].map((t, i) => h('button', { type: 'button', 'aria-pressed': String(i === size), onclick: () => { size = i; store.set('moodive-size', i); layout(); drawLine(); if (shown() < B.cols.length * 6) more(); } }, t)));
    const go = q => h('p', { class: 'go' }, h('b', {}, q), ...LINKS.map(([n, u], i) => h('a', { href: u(q), target: '_blank', rel: 'noopener noreferrer', class: i ? '' : 'pin', onclick: () => { lastKey = on; } }, n)));
    const nk = B.keys.filter(x => x.kq).length;
    $('line').replaceChildren(h('div', { class: 'gos' }, on.kq && go(on.kq), go(on.q)), h('div', { class: 'acts' },
      ...(k ? [h('button', { type: 'button', onclick: () => edit(k) }, '검색어 고치기'), h('button', { type: 'button', onclick: () => dropKey(k) }, '이 검색어 빼기'), h('button', { type: 'button', onclick: () => solo(k.n) }, '전체 보기')]
        : [nk && h('button', { type: 'button', onclick: () => openAll('kq') }, `한글 ${nk}개 Pinterest에 모두 열기`), h('button', { type: 'button', onclick: () => openAll('q') }, `영어 ${B.keys.length}개 모두 열기`), h('button', { type: 'button', onclick: () => copy(B.keys.flatMap(k => [k.kq, k.q]).filter(Boolean).join('\n'), '한글과 영어 검색어를 모두 복사했어요.') }, '검색어 모두 복사')].filter(Boolean)),
      h('button', { type: 'button', onclick: () => openPaste('') }, '찾은 핀 붙여 넣기'), oldies, sizes));
  }
  let lastKey = null;
  function openAll(lang) {
    const qs = uniq(B.keys.map(k => k[lang])); let n = 0;
    for (const q of qs) { const w = window.open(LINKS[0][1](q), '_blank'); if (w) { try { w.opener = null; } catch { /* 이미 다른 주소 */ } n++; } }
    if (n < qs.length) toast(`${n}개만 열렸어요. 주소창 오른쪽의 팝업 차단을 허용하고 다시 눌러 주세요.`);
  }
  function solo(n) { B.solo = B.solo === n ? -1 : n; drawKeys(); layout(); B.want = shown(); scrollTo({ top: 0 }); more(); }
  async function typed(v) { if (/[가-힣]/.test(v)) { let p = read(v, new Set(), dict); if (p.pending.length) { await translateMissing(p.pending, dict); p = read(v, new Set(), dict); } const en = p.chips.map(c => c.en).filter(Boolean).join(' '); if (!en) return null; return { ...suggest(p)[0], ko: '', kq: v }; } return fromPhrase(v.toLowerCase().replace(/\s+/g, ' ')); }
  async function addTyped(v) { const k = await typed(v); if (!k) return toast('번역하지 못했어요. 영어로 적어 주세요.'); const b = B.keys.length; addKeys([k]); if (B.keys.length === b) return toast('이미 있는 검색어예요.'); B.solo = -1; drawKeys(); save(); solo(B.keys.at(-1).n); $('keyAdd')?.focus(); }
  function dropKey(k) { if (B.keys.length < 2) return toast('검색어는 하나 이상 있어야 해요.'); B.keys = B.keys.filter(x => x !== k); B.items = B.items.filter(i => i.k !== k.n); B.solo = -1; drawKeys(); layout(); save(); B.want = shown(); more(); }
  function edit(k) {
    const b = $('keys').querySelector(`.key[data-n="${k.n}"]`), i = h('input', { value: k.kq || k.q, maxlength: 80, 'aria-label': '검색어 고치기', class: 'key', style: `--c:${k.c};--t:${k.t};width:${k.q.length * .62 + 3}em` });
    let done; const end = async ok => { if (done) return; done = 1; const v = i.value.trim(); if (!ok || !v || v === (k.kq || k.q)) return drawKeys(); const t = await typed(v); if (!t) { toast('번역하지 못했어요. 영어로 적어 주세요.'); return drawKeys(); } B.items = B.items.filter(x => x.k !== k.n); Object.assign(k, { kq: '', s: [], must: '' }, t, { queue: {}, page: 0, count: 0, end: false }); B.run++; B.busy = false; drawKeys(); layout(); save(); B.want = 0; more(); };
    i.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) end(true); if (e.key === 'Escape') end(false); }); i.addEventListener('blur', () => end(true));
    b.replaceWith(i); i.focus(); i.select();
  }
  function tail() {
    const n = shown(), t = $('tail');
    if (B.busy) return t.replaceChildren(n ? '더 깊이 내려가는 중' : '이미지를 모으는 중');
    const more = live().some(k => left(k) || (!k.end && k.page < 8)) || (B.solo < 0 && B.round < 3 && !B.keys.every(k => k.fail > 2));
    if (n && more) return t.replaceChildren();
    const q = (B.keys.find(k => k.n === B.solo) || B.keys[0]).q, out = LINKS.slice(0, 2).map(([name, u]) => h('a', { href: u(q), target: '_blank', rel: 'noopener noreferrer' }, `${name}에서 이어 보기`));
    if (!n) document.querySelectorAll('.ghost').forEach(g => g.remove());
    t.replaceChildren(h('p', {}, n ? '여기가 바닥이에요.' : live().every(k => k.fail > 2) ? '지금 이미지 출처에 연결되지 않아요.' : '이 검색어로는 이미지가 없어요. 검색어를 짧게 고쳐 보세요.'), ...out);
  }
  new IntersectionObserver(e => { if (e[0].isIntersecting && view === 'board' && shown() && !B.busy) more(); }, { rootMargin: '1200px' }).observe($('tail'));
  addEventListener('scroll', () => { if (view === 'board' && !B.busy && shown() && document.documentElement.scrollHeight - scrollY - innerHeight < 1400) { const k = live(); if (k.some(x => left(x) || (!x.end && x.page < 8)) || (B.solo < 0 && B.round < 3)) more(); } }, { passive: true });
  new IntersectionObserver(e => { $('slim').hidden = e[0].isIntersecting || e[0].boundingClientRect.top > 0; }).observe($('line'));
  let rw = innerWidth; addEventListener('resize', () => { if (Math.abs(innerWidth - rw) < 40) return; rw = innerWidth; if (view === 'board') layout(); if (view === 'home') { const s = markShape; drawMark(); if (s !== markShape) fillMark(START_MARK); } });

  // 크게 보기와 더 깊이 들어가기
  let cur = null;
  function detail(x, k) {
    cur = { x, k }; const i = $('dImg'), s = saved.find(p => p.id === x.id);
    i.src = x.src; i.alt = x.title; i.classList.toggle('flat', !!x.art); if (x.big && x.big !== x.src) { const b = new Image(); b.onload = () => { if (cur?.x === x) i.src = x.big; }; b.src = x.big; }
    $('dTitle').textContent = x.title.length > 90 ? x.title.slice(0, 88) + '…' : x.title;
    $('dMeta').textContent = [x.maker, x.date, x.source, x.license].filter(Boolean).join(', ');
    $('dNote').value = s?.note || ''; $('dSave').textContent = s ? '메모 저장' : '담기';
    $('dPage').href = x.page; $('dLens').href = 'https://lens.google.com/uploadbyurl?url=' + encodeURIComponent(x.src);
    $('dPin').href = 'https://www.pinterest.com/pin/create/button/?' + new URLSearchParams({ url: x.page, media: x.big || x.src, description: x.title });
    if (!$('detail').open) $('detail').showModal(); $('detail').scrollTop = 0;
  }
  const DULL = /^(the|and|for|with|from|into|that|this|his|her|untitled|unknown|image|photo|img|dsc|file|jpg|jpeg|png|part|one|two|three|new|set|piece|design|designs|sample|print|museum|collection|about|after|before|over)$/;
  function around(x, k) { // 이 이미지와 닮은 말, 같은 사람, 같은 시대, 같은 종류
    const words = (x.title.replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').toLowerCase().match(/[a-z][a-z'-]{2,}/g) || []).filter(w => !DULL.test(w)), kind = (x.kind || '').toLowerCase();
    const tags = (x.tags || []).map(t => t.toLowerCase()).filter(t => /^[a-z][a-z -]{2,24}$/.test(t) && !DULL.test(t));
    const maker = /^(V&A|클리블랜드)/.test(x.source) && x.maker && !/unknown|anonymous/i.test(x.maker) ? x.maker.split(',').map(s => s.trim()).reverse().join(' ').toLowerCase() : '';
    const year = +((x.date || '').match(/1[5-9]\d\d|20\d\d/) || [])[0], decade = year ? Math.floor(year / 10) * 10 + 's' : '', base = kind || (k ? k.q.split(' ').slice(-2).join(' ') : words.at(-1) || 'graphic');
    const K = (ko, q) => ({ ...fromPhrase(tidy(q)), ko });
    const ks = [words.length && K('닮은 말', words.slice(0, 3).join(' ') + (words.length < 2 ? ' ' + base : '')), maker && K('같은 작가', maker), decade && { ...K('같은 시대', `${decade} ${base}`), m: [`${decade}@${kind || 'poster'}`] }, kind && { ...K('같은 종류', kind), m: ['@' + kind] }, ...tags.slice(0, 4).map(t => K('태그', t)), words.length > 1 && K('닮은 말', `${words[0]} ${base}`), k && K('지나온 무드', k.q)].filter(Boolean);
    const p = read(uniq([...words.slice(0, 3), base]).join(' '), new Set(), dict);
    return { title: x.title === no ? base : x.title.slice(0, 80), keys: dedupe([...ks, ...suggest(p).slice(-4)]).slice(0, 8), p };
  }
  $('dDive').addEventListener('click', () => { const r = around(cur.x, cur.k); $('detail').close(); open({ ...r, out: B.out, outKo: B.outKo, depth: (view === 'board' ? B.depth : 1) + 1 }, true); });
  $('dForm').addEventListener('submit', e => { e.preventDefault(); const n = $('dNote').value.trim(), s = saved.find(p => p.id === cur.x.id); if (s) { s.note = n; keep(); toast('메모를 저장했어요.'); if (view === 'saved') drawSaved(); } else put(cur.x, cur.k, n); $('detail').close(); });
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
  $('paste').addEventListener('click', e => { if (e.target === $('paste') && (e.offsetX < 0 || e.offsetY < 0 || e.offsetX > e.target.clientWidth || e.offsetY > e.target.clientHeight)) $('paste').close(); });

  /* ---------- 5. 담은 무드 ---------- */
  let saved = store.get('moodive-saved', null);
  if (!Array.isArray(saved)) saved = (store.get('visoup-my-mix-v1', []) || []).filter(x => x && x.id && x.thumb).map(x => ({ id: x.id, type: 'image', src: x.thumb, big: x.backup, title: x.title, maker: x.creator, page: x.page, source: x.source, license: x.license, note: '', q: '', mood: 'VISOUP에서 담은 것' }));
  const has = id => saved.some(x => x.id === id);
  function keep() {
    if (!store.set('moodive-saved', saved)) toast('브라우저 저장 공간을 쓸 수 없어요. 메모와 링크를 복사해 두세요.');
    $('count').textContent = saved.length;
    document.querySelectorAll('.tile[data-id] .keep').forEach(b => { const on = has(b.parentElement.dataset.id); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '담음' : '담기'; });
  }
  function put(x, k, note = '') { const { tags, small, ...y } = x; saved.unshift({ type: 'image', ...y, note, q: k ? [k.kq, k.q].filter(Boolean).join(' / ') : '', mood: view === 'board' ? B.title : '링크로 담은 것' }); keep(); toast('담았어요.'); if (view === 'saved') drawSaved(); }
  function take(id) { saved = saved.filter(x => x.id !== id); keep(); if (view === 'saved') drawSaved(); }

  function parseLink(raw) {
    let u; try { u = new URL(raw.trim()); } catch { return { err: '주소가 https://로 시작하는지 확인해 주세요.' }; }
    if (!/^https?:$/.test(u.protocol)) return { err: '주소가 https://로 시작하는지 확인해 주세요.' };
    const host = u.hostname.replace(/^www\./, ''), path = u.pathname, seg = path.split('/').filter(Boolean).map(s => { try { return decodeURIComponent(s); } catch { return s; } }), page = u.href;
    if (host === 'pin.it') return { err: 'pin.it 짧은 주소는 열 수 없어요. 링크를 한 번 연 다음 주소창의 긴 주소를 붙여 넣어 주세요.' };
    if (/(^|\.)pinterest\.[a-z.]+$/.test(host)) {
      const pin = path.match(/\/pin\/(?:[^/]*--)?(\d+)/);
      if (pin) return { id: 'pin-' + pin[1], type: 'pin', pid: pin[1], title: 'Pinterest 핀', source: 'Pinterest', page: `https://www.pinterest.com/pin/${pin[1]}/` };
      if (seg.length >= 2 && !['search', 'ideas', 'pin', 'today'].includes(seg[0])) return { id: 'board-' + seg.slice(0, 2).join('/'), type: 'board', title: `${seg[0]}의 ${seg[1]} 보드`, source: 'Pinterest', page: `https://www.pinterest.com/${encodeURIComponent(seg[0])}/${encodeURIComponent(seg[1])}/` };
      return { err: '핀이나 보드 주소가 아니에요. 핀을 하나 열고 그 주소를 복사해 주세요.' };
    }
    if (/(^|\.)behance\.net$/.test(host)) {
      const b = path.match(/\/gallery\/(\d+)(?:\/([^/?]+))?/);
      return b ? { id: 'be-' + b[1], type: 'behance', pid: b[1], title: (seg[2] || 'Behance 프로젝트').replace(/-/g, ' '), source: 'Behance', page } : { err: 'Behance 프로젝트를 하나 열고 그 주소를 복사해 주세요.' };
    }
    if (host === 'are.na' && seg.length >= 2 && !['block', 'search', 'explore'].includes(seg[0])) return { id: 'ar-' + seg[1], type: 'arena', slug: seg[1], title: `Are.na ${seg[1].replace(/-/g, ' ')}`, source: 'Are.na', page };
    if (/\.(jpe?g|png|webp|gif|avif)$/i.test(path)) return { id: 'im-' + hash(page), type: 'image', src: page, title: seg.at(-1), source: host, page };
    return { id: 'ln-' + hash(page), type: 'link', title: host, source: host, page };
  }
  let pasteKey = null;
  function openPaste(url) { pasteKey = view === 'board' ? lastKey : null; $('pUrl').value = url; $('pNote').value = ''; $('pErr').textContent = ''; if (!$('paste').open) $('paste').showModal(); (url ? $('pNote') : $('pUrl')).focus(); }
  $('pForm').addEventListener('submit', e => {
    e.preventDefault(); const urls = uniq($('pUrl').value.match(/https?:\/\/\S+/g) || []), bad = []; let n = 0;
    if (!urls.length) { $('pErr').textContent = '주소가 https://로 시작하는지 확인해 주세요.'; return; }
    for (const u of urls) { const r = parseLink(u); if (r.err) bad.push([u, r.err]); else if (has(r.id)) bad.push([u, '이미 담은 링크예요.']); else { put({ maker: '', license: '', ...r }, pasteKey, $('pNote').value.trim()); n++; } }
    if (n && view === 'board') { layout(); scrollTo(0, 0); }
    if (bad.length) { $('pUrl').value = bad.map(b => b[0]).join('\n'); $('pErr').textContent = bad[0][1]; } else $('paste').close();
    if (n) toast(`${n}개를 무드보드에 담았어요.`);
  });
  addEventListener('paste', e => { if (e.target.closest?.('input,textarea,dialog[open]')) return; const t = e.clipboardData?.getData('text')?.trim() || ''; if (/^(https?:\/\/\S+\s*)+$/.test(t)) { e.preventDefault(); openPaste(t); } });
  $('addLink').addEventListener('click', () => openPaste(''));

  let pinReady;
  function pinWidgets() { // Pinterest 공식 위젯은 보드를 담았을 때만 부른다
    if (window.PinUtils) { window.PinUtils.build(); return; }
    if (!pinReady) { pinReady = true; document.body.append(h('script', { src: 'https://assets.pinterest.com/js/pinit.js', async: true, 'data-pin-build': 'buildPins' })); }
    else if (window.buildPins) window.buildPins();
  }
  async function arena(x, box) {
    try {
      const d = await getJSON(`https://api.are.na/v3/channels/${encodeURIComponent(x.slug)}/contents?per=40`);
      const list = (d.data || []).map(b => { const i = b.image || {}, src = https(i.medium?.src) || https(i.small?.src) || https(i.src); return src && { id: 'arb-' + b.id, src, big: https(i.large?.src) || https(i.src) || src, title: b.title || 'Are.na 블록', maker: b.user?.name || '', page: 'https://www.are.na/block/' + b.id, source: 'Are.na', license: '저작권 확인 필요', date: '' }; }).filter(Boolean);
      box.replaceChildren(...(list.length ? list.map(i => tile(i, null)) : [h('p', {}, '이 채널에는 이미지가 없어요.')]));
    } catch (e) { box.replaceChildren(h('p', {}, e.status === 404 || e.status === 403 ? '공개된 채널만 불러올 수 있어요. ' : '지금 Are.na에 연결되지 않아요. ', h('a', { href: x.page, target: '_blank', rel: 'noopener noreferrer' }, 'Are.na에서 열기'))); }
  }
  function card(x) {
    const go = { href: x.page, target: '_blank', rel: 'noopener noreferrer' };
    const body = x.type === 'pin' ? h('iframe', { src: `https://assets.pinterest.com/ext/embed.html?id=${x.pid}`, title: x.title, loading: 'lazy', class: 'f-pin' }) : x.type === 'behance' ? h('iframe', { src: `https://www.behance.net/embed/project/${x.pid}?ilo0=1`, title: x.title, loading: 'lazy', allowfullscreen: true, class: 'f-be' }) : x.type === 'link' ? h('a', { ...go, class: 'f-link' }, x.page) : h('button', { type: 'button', class: 'pic', 'aria-label': `${x.title} 크게 보기`, onclick: () => detail(x, null) }, h('img', { src: x.src, alt: x.title, loading: 'lazy' }));
    return h('article', { class: 'card' }, body, h('textarea', { rows: 1, maxlength: 300, 'aria-label': `${x.title}에서 가져올 것`, placeholder: '여기서 뭘 가져오고 싶어요?', onchange: e => { x.note = e.target.value.trim(); keep(); } }, x.note || ''),
      h('p', {}, h('a', go, x.title), x.q ? `, ${x.q}` : ''), h('button', { type: 'button', class: 'drop', onclick: () => take(x.id) }, '빼기'));
  }
  const groups = list => { const m = new Map(); list.forEach(x => { const k = x.mood || '링크로 담은 것'; m.set(k, [...(m.get(k) || []), x]); }); return [...m]; };
  function drawSaved() {
    const box = $('savedBody');
    if (!saved.length) return box.replaceChildren(h('p', { class: 'none' }, '아직 비어 있어요. 이미지 위의 ‘담기’를 누르거나, Pinterest에서 복사한 주소를 이 화면에 붙여 넣으세요. ', h('a', { href: B.title ? pack() : '#home' }, B.title ? '보던 무드로 돌아가기' : '빠져들러 가기')));
    const big = saved.filter(x => x.type === 'board' || x.type === 'arena'), job = [];
    box.replaceChildren(...groups(saved.filter(x => !big.includes(x))).map(([t, xs]) => h('section', { class: 'group' }, h('h2', {}, t), h('div', { class: 'cards' }, ...xs.map(card)))),
      ...big.map(x => { const b = h('div', { class: x.type === 'arena' ? 'strip' : '' }, x.type === 'arena' ? h('p', {}, '채널을 불러오고 있어요.') : h('a', { 'data-pin-do': 'embedBoard', 'data-pin-board-width': Math.min(1100, innerWidth - 40), 'data-pin-scale-height': 460, 'data-pin-scale-width': 130, href: x.page }, 'Pinterest에서 보드 열기')); if (x.type === 'arena') job.push([x, b]); return h('section', { class: 'group' }, h('h2', {}, x.title), b, h('button', { type: 'button', class: 'drop', onclick: () => take(x.id) }, '빼기')); }));
    if (big.some(x => x.type === 'board')) pinWidgets(); job.forEach(([x, b]) => arena(x, b));
  }
  const notes = () => groups(saved).map(([t, xs]) => `## ${t}\n\n` + xs.map(x => `- [${x.title.replace(/[[\]]/g, '')}](${x.page})\n  - 가져올 것: ${x.note || '(아직 안 적음)'}${x.q ? `\n  - 검색어: ${x.q}` : ''}\n  - 출처: ${[x.maker, x.source, x.license].filter(Boolean).join(', ')}`).join('\n')).join('\n\n');
  async function copy(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch { prompt('아래 내용을 복사하세요.', t); } }
  $('copyNotes').addEventListener('click', () => saved.length ? copy(notes(), '메모와 링크를 복사했어요.') : toast('담은 것이 아직 없어요.'));
  $('pdf').addEventListener('click', () => print());
  let sure; $('empty').addEventListener('click', e => { const b = e.currentTarget; if (!saved.length) return; if (!sure) { b.textContent = `${saved.length}개 모두 지우기`; sure = setTimeout(() => { sure = 0; b.textContent = '비우기'; }, 3500); return; } clearTimeout(sure); sure = 0; b.textContent = '비우기'; saved = []; keep(); drawSaved(); });
  $('share').addEventListener('click', () => copy(location.href, view === 'board' ? '이 무드보드가 그대로 열리는 링크를 복사했어요.' : '주소를 복사했어요.'));
  $('gpt').addEventListener('click', () => copy('지금까지 이야기한 콘셉트를 Pinterest와 Behance에서 찾을 수 있는 검색어 10개로 정리해 줘. 형태, 분위기, 재료, 시대, 매체가 골고루 섞이게 하고, 한 검색어는 2~4단어로 써 줘. 한 줄에 하나씩, 한글과 영어를 번갈아 적고 설명은 빼 줘.', '복사했어요. ChatGPT에 붙여 넣고, 받은 답을 여기에 그대로 붙여 넣으세요.'));

  /* ---------- 화면 전환 ---------- */
  function show(v) {
    view = v; document.body.dataset.view = v; for (const id of ['home', 'board', 'saved']) $(id).hidden = id !== v;
    if (v !== 'board') { document.body.dataset.depth = 1; $('depth').textContent = ''; setTimeout(() => scrollTo(0, 0)); }
    if (v === 'home') {
      drawMark(); const r = store.get('moodive-recent', []);
      $('tries').replaceChildren(...(r.length ? r.slice(0, 4) : EX).map(t => h('button', { type: 'button', onclick: () => { $('ask').value = t; grow($('ask')); dive(t); } }, t)));
      if (!$('mark').querySelector('img')) fillMark(START_MARK);
    }
    if (v === 'saved') drawSaved();
  }
  function route() {
    const [name, qs = ''] = location.hash.slice(1).split(/\?(.*)/s), q = new URLSearchParams(qs), t = (q.get('t') || '').slice(0, 200).trim();
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    if (name === 'board' && t) {
      if (B.keys.length && pack() === location.hash) { show('board'); drawKeys(); return; }
      let ks = []; try { ks = JSON.parse(q.get('k') || '[]').slice(0, 40).filter(k => Array.isArray(k) && k[1]).map(([ko, a, m, o, must, x, kq]) => ({ kq: String(kq || '').slice(0, 60), must: String(must || '').slice(0, 60), s: String(x || '').split('|').filter(Boolean).slice(0, 4), ko: String(ko || '').slice(0, 30), q: String(a).slice(0, 90), m: String(m ?? a).split('|').filter(Boolean).slice(0, 4), o: o ? String(o).split('|').slice(0, 3) : null })); } catch { /* 깨진 링크면 문장으로 다시 */ }
      const s = k => (q.get(k) || '').split('|').filter(Boolean);
      open({ title: t, keys: ks.length ? ks : plan(t).keys, out: s('x'), outKo: s('xk'), depth: Math.max(1, +q.get('d') || 1) });
    } else if (name === 'go' && t) dive(t); else show(name === 'saved' ? 'saved' : 'home');
  }
  addEventListener('popstate', route);
  for (const [f, i] of [['homeForm', 'ask'], ['boardForm', 'again']]) {
    $(f).addEventListener('submit', e => { e.preventDefault(); dive($(i).value); });
    $(i).addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $(f).requestSubmit(); } });
  }
  $('again').addEventListener('input', e => grow(e.target));
  document.fonts?.ready.then(() => { grow($('ask')); grow($('again')); });
  keep(); route();
  window.__md = { plan, pickPhrases, around, parseLink, B }; // 점검용
})();

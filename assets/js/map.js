/* 首页渲染：进度总览、今日复习清单、学习地图卡片、SVG 思维导图。
   依赖：data.js（SITE_DATA）、progress.js（Progress）。 */
(function () {
  'use strict';
  var D = window.SITE_DATA;
  var P = window.Progress;
  if (!D) return;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* ---------- 状态判定 ---------- */
  function statusOf(p) {
    if (!P) return 'new';
    var info = P.info(p.id);
    if (!info) return 'new';
    var q = P.quiz(p.id);
    var due = info.dueAt && Date.now() >= info.dueAt;
    if (due) return 'due';
    if (q && (q.best || 0) >= 60) return 'done';
    return 'learning';
  }

  /* ---------- 标签筛选 ---------- */
  var currentFilter = '全部';
  var TAG_ORDER = ['面试高频', '架构必会', '进阶', '2026 新知'];
  function allTags() {
    var set = {};
    D.points.forEach(function (p) { (p.tags || []).forEach(function (t) { set[t] = true; }); });
    return TAG_ORDER.filter(function (t) { return set[t]; })
      .concat(Object.keys(set).filter(function (t) { return TAG_ORDER.indexOf(t) < 0; }));
  }
  function matchFilter(p) {
    return currentFilter === '全部' || (p.tags || []).indexOf(currentFilter) >= 0;
  }
  function renderFilterBar() {
    var bar = document.getElementById('filter-bar');
    if (!bar) return;
    var tags = ['全部'].concat(allTags());
    var html = tags.map(function (t) {
      var n = t === '全部' ? D.points.length
        : D.points.filter(function (p) { return (p.tags || []).indexOf(t) >= 0; }).length;
      return '<button type="button" class="filter-chip' + (t === currentFilter ? ' active' : '') +
        '" data-tag="' + esc(t) + '">' + esc(t) + '<span class="fc-count">' + n + '</span></button>';
    }).join('');
    bar.innerHTML = html;
    Array.prototype.forEach.call(bar.querySelectorAll('.filter-chip'), function (btn) {
      btn.addEventListener('click', function () {
        currentFilter = btn.getAttribute('data-tag');
        renderFilterBar();
        applyFilter();
        applyMindmapFilter();
      });
    });
  }
  function applyFilter() {
    document.querySelectorAll('#learning-map-cards .point-chip').forEach(function (chip) {
      var tags = (chip.getAttribute('data-tags') || '').split(',');
      var show = currentFilter === '全部' || tags.indexOf(currentFilter) >= 0;
      chip.classList.toggle('tag-hidden', !show);
    });
    document.querySelectorAll('#learning-map-cards .module-card').forEach(function (mc) {
      var visible = mc.querySelectorAll('.point-chip:not(.tag-hidden)').length;
      mc.classList.toggle('filter-empty', visible === 0 && currentFilter !== '全部');
    });
  }

  /* ---------- 进度总览 ---------- */
  function renderProgress() {
    var host = document.getElementById('progress-overview');
    if (!host) return;
    var st = P ? P.stats(D.points) : { total: D.points.length, visited: 0, passed: 0, due: 0 };
    var pct = st.total ? Math.round(st.visited / st.total * 100) : 0;
    var html =
      '<div class="bar-row"><span class="bar-label">总进度</span>' +
      '<div class="bar"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
      '<span class="bar-val">' + st.visited + '/' + st.total + '</span></div>';
    D.layers.forEach(function (layer) {
      var n = 0, v = 0;
      layer.modules.forEach(function (m) {
        m.points.forEach(function (p) { n++; if (P && P.info(p.id)) v++; });
      });
      var lp = n ? Math.round(v / n * 100) : 0;
      html +=
        '<div class="bar-row"><span class="bar-label">' + layer.name + '</span>' +
        '<div class="bar"><div class="bar-fill" style="width:' + lp + '%;background:' + layer.color + '"></div></div>' +
        '<span class="bar-val">' + v + '/' + n + '</span></div>';
    });
    host.innerHTML = html;

    var statsRow = document.getElementById('stats');
    if (statsRow) {
      statsRow.innerHTML =
        '<div class="stat-card"><div class="stat-num">' + st.visited + '</div><div class="stat-label">已学知识点 / ' + st.total + '</div></div>' +
        '<div class="stat-card"><div class="stat-num">' + st.passed + '</div><div class="stat-label">测验通过（≥60%）</div></div>' +
        '<div class="stat-card"><div class="stat-num">' + st.due + '</div><div class="stat-label">待复习（含逾期）</div></div>';
    }
  }

  /* ---------- 复习清单 ---------- */
  function fmtDue(dueAt) {
    var now = Date.now();
    var diff = dueAt - now;
    var day = 86400000;
    if (diff <= 0) {
      var over = Math.floor(-diff / day);
      return over >= 1 ? '已到期 ' + over + ' 天' : '今天到期';
    }
    var future = Math.ceil(diff / day);
    return future <= 1 ? '明天到期' : future + ' 天后到期';
  }

  function renderReview() {
    var host = document.getElementById('review-list');
    if (!host) return;
    if (!P) { host.innerHTML = '<p class="hint">进度模块未加载。</p>'; return; }
    var st = P.stats(D.points);
    if (!st.visited) {
      host.innerHTML = '<p class="hint">还没有学习记录——先去 <a href="#learning-map">🗺️ 学习地图</a> 挑一个知识点开始吧！学过的知识点会按 <b>1 天 / 3 天 / 7 天</b> 遗忘曲线出现在这里。</p>';
      return;
    }
    var due = P.dueList(D.points);
    if (!due.length) {
      var nxt = P.nextDue(D.points);
      host.innerHTML = '<p class="hint">🎉 今天没有到期复习，保持节奏！' +
        (nxt ? '下一次复习：<a href="' + nxt.p.path + '">' + esc(nxt.p.title) + '</a>（' + fmtDue(nxt.i.dueAt) + '）' : '全部知识点都复习毕业了！') +
        '</p>';
      return;
    }
    var html = '<p class="hint">以下知识点按遗忘曲线到了复习时间。点「去复习」重读页面、重做小测，然后点「✅ 已复习」进入下一阶段。</p>';
    due.forEach(function (x) {
      html +=
        '<div class="review-item">' +
        '<span class="rv-title"><a href="' + x.p.path + '">' + esc(x.p.title) + '</a></span>' +
        '<span class="rv-meta">' + esc(x.p.module.name) + ' · ' + fmtDue(x.i.dueAt) + ' · 第 ' + (x.i.stage + 1) + ' 轮</span>' +
        '<button type="button" class="btn-mini rv-done" data-point="' + x.p.id + '">✅ 已复习</button>' +
        '</div>';
    });
    host.innerHTML = html;
    Array.prototype.forEach.call(host.querySelectorAll('.rv-done'), function (btn) {
      btn.addEventListener('click', function () {
        P.markReviewed(btn.getAttribute('data-point'));
        rerenderAll();
      });
    });
  }

  /* ---------- 学习地图（卡片） ---------- */
  function renderMap() {
    var root = document.getElementById('learning-map-cards') || document.getElementById('learning-map');
    if (!root) return;
    root.innerHTML = '<div class="legend">' +
      '<span><span class="dot"></span>未开始</span>' +
      '<span><span class="dot" style="background:#0a84ff"></span>已学</span>' +
      '<span><span class="dot" style="background:#16a34a"></span>测验通过</span>' +
      '<span><span class="dot" style="background:#f97316"></span>待复习</span>' +
      '</div>';
    D.layers.forEach(function (layer) {
      var lc = el('section', 'layer-card');
      lc.id = 'layer-' + layer.id;
      lc.appendChild(el('h3', 'layer-title',
        '<span class="layer-dot" style="background:' + layer.color + '"></span>' + esc(layer.name)));
      lc.appendChild(el('p', 'layer-goal', esc(layer.goal)));
      layer.modules.forEach(function (module) {
        var mc = el('div', 'module-card');
        mc.id = 'module-' + module.id;
        mc.appendChild(el('h4', 'module-name', esc(module.name)));
        mc.appendChild(el('p', 'module-desc', esc(module.desc)));
        var pts = el('div', 'point-list');
        module.points.forEach(function (p) {
          var st = statusOf(p);
          var a = el('a', 'point-chip st-' + st,
            '<span class="dot"></span>' + esc(p.title) +
            (st === 'due' ? ' ⏰' : st === 'done' ? ' ✔' : ''));
          a.href = p.path;
          a.title = p.desc || p.title;
          a.setAttribute('data-tags', (p.tags || []).join(','));
          pts.appendChild(a);
        });
        mc.appendChild(pts);
        lc.appendChild(mc);
      });
      root.appendChild(lc);
    });
  }

  /* ---------- SVG 思维导图 ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var RH = 34, GAP = 9, TOP = 16;

  function buildMindmap() {
    var host = document.getElementById('mindmap');
    if (!host) return;
    var COLS = [
      { x: 14, w: 100 },   // 根
      { x: 138, w: 108 },  // 层
      { x: 270, w: 168 },  // 模块
      { x: 462, w: 252 }   // 知识点
    ];
    var rows = [];
    D.layers.forEach(function (L) {
      L.modules.forEach(function (M) {
        M.points.forEach(function (p) { rows.push({ L: L, M: M, p: p }); });
      });
    });
    var H = TOP + rows.length * (RH + GAP) - GAP + TOP;
    var W = 730;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'mindmap-svg');
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);

    function link(x1, y1, x2, y2) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', 'M' + x1 + ' ' + y1 + ' C ' + (x1 + 34) + ' ' + y1 + ', ' + (x2 - 34) + ' ' + y2 + ', ' + x2 + ' ' + y2);
      p.setAttribute('class', 'mm-link');
      svg.appendChild(p);
    }
    function box(x, y, w, h, lines, cls, onClick, title) {
      var g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'mm-node ' + cls);
      var r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y);
      r.setAttribute('width', w); r.setAttribute('height', h);
      r.setAttribute('rx', 8);
      g.appendChild(r);
      if (lines.length === 1) {
        var t = document.createElementNS(NS, 'text');
        t.setAttribute('x', x + w / 2); t.setAttribute('y', y + h / 2 + 4.5);
        t.setAttribute('text-anchor', 'middle');
        t.textContent = lines[0];
        g.appendChild(t);
      } else {
        lines.forEach(function (ln, i) {
          var t = document.createElementNS(NS, 'text');
          t.setAttribute('x', x + w / 2);
          t.setAttribute('y', y + h / 2 + (i === 0 ? -2 : 14));
          t.setAttribute('text-anchor', 'middle');
          t.textContent = ln;
          g.appendChild(t);
        });
      }
      if (title) {
        var ti = document.createElementNS(NS, 'title');
        ti.textContent = title;
        g.appendChild(ti);
      }
      if (onClick) {
        g.style.cursor = 'pointer';
        g.addEventListener('click', onClick);
      }
      svg.appendChild(g);
    }

    var ys = rows.map(function (_, i) { return TOP + i * (RH + GAP); });
    var rowIdx = 0;
    var layerRanges = [];
    D.layers.forEach(function (L) {
      var layerStart = rowIdx;
      L.modules.forEach(function (M) {
        var start = rowIdx;
        M.points.forEach(function (p) {
          var y = ys[rowIdx];
          link(COLS[2].x + COLS[2].w, y + RH / 2, COLS[3].x, y + RH / 2);
          box(COLS[3].x, y, COLS[3].w, RH, [p.title], 'mm-point mm-' + L.id,
            (function (path) { return function () { window.location.href = path; }; })(p.path),
            p.desc || p.title);
          rowIdx++;
        });
        var end = rowIdx - 1;
        var my = ys[start], mh = ys[end] + RH - my;
        link(COLS[1].x + COLS[1].w, my + mh / 2, COLS[2].x, my + mh / 2);
        box(COLS[2].x, my, COLS[2].w, mh, [M.name], 'mm-module', null, M.desc || '');
      });
      var layerEnd = rowIdx - 1;
      var ly = ys[layerStart], lh = ys[layerEnd] + RH - ly;
      box(COLS[1].x, ly, COLS[1].w, lh, [L.name], 'mm-layer mm-' + L.id, null, L.goal || '');
      layerRanges.push({ L: L, y: ly, h: lh });
    });
    /* 根节点与层连线 */
    layerRanges.forEach(function (lr) {
      link(COLS[0].x + COLS[0].w, lr.y + lr.h / 2, COLS[1].x, lr.y + lr.h / 2);
    });
    var midY = H / 2 - 24;
    box(COLS[0].x, midY, COLS[0].w, 48, ['iOS 开发', '成长之路'], 'mm-root', null, D.site.title);

    /* 记录每个知识点节点的标签，供筛选时调暗（节点 tooltip 是 desc，标题是正文文本，两者都作键） */
    var tagMap = {};
    D.points.forEach(function (p) {
      tagMap[p.title] = (p.tags || []).join(',');
      if (p.desc) tagMap[p.desc] = (p.tags || []).join(',');
    });
    Array.prototype.forEach.call(svg.querySelectorAll('.mm-point'), function (g) {
      var t = g.querySelector('title');
      g.setAttribute('data-tags', t ? (tagMap[t.textContent] || '') : '');
    });
    svg.dataset.mindmapReady = '1';
    host.appendChild(svg);
  }

  /* 思维导图与筛选联动：不匹配的节点调暗 */
  function applyMindmapFilter() {
    var svg = document.querySelector('.mindmap-svg');
    if (!svg) return;
    Array.prototype.forEach.call(svg.querySelectorAll('.mm-point'), function (g) {
      var tags = (g.getAttribute('data-tags') || '').split(',');
      var show = currentFilter === '全部' || tags.indexOf(currentFilter) >= 0;
      g.classList.toggle('mm-dim', !show);
    });
  }

  /* 首页英雄区动态统计 */
  function renderHeroStats() {
    var span = document.getElementById('hero-stats');
    if (!span) return;
    span.textContent = D.layers.length + ' 个阶段 · ' +
      D.layers.reduce(function (n, l) { return n + l.modules.length; }, 0) + ' 个模块 · ' +
      D.points.length + ' 个知识点';
  }

  /* ---------- 总入口 ---------- */
  function rerenderAll() {
    renderProgress();
    renderReview();
    renderMap();
    applyFilter();
    applyMindmapFilter();
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderHeroStats();
    renderFilterBar();
    buildMindmap();
    rerenderAll();
    var btn = document.getElementById('reset-progress');
    if (btn) {
      btn.addEventListener('click', function () {
        if (!window.confirm('确定清空全部学习进度与复习记录吗？此操作不可恢复。')) return;
        var keys = [];
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k && k.indexOf('iosroad.') === 0) keys.push(k);
        }
        keys.forEach(function (k) { localStorage.removeItem(k); });
        rerenderAll();
      });
    }
  });
})();

/* 知识点页增强：面包屑、上一篇/下一篇、学习记录与复习打卡。
   依赖：data.js（SITE_DATA）、progress.js（Progress），在两者之后加载。 */
(function () {
  'use strict';
  var D = window.SITE_DATA;
  if (!D) return;
  var points = D.points;
  var body = document.body;
  var pid = body.getAttribute('data-point');
  var cur = pid ? D.byId[pid] : null;

  /* 面包屑：首页 › 层 › 模块 › 当前知识点 */
  var bc = document.getElementById('breadcrumb');
  if (bc && cur) {
    var html = '<a href="../../index.html">🏠 学习地图</a><span class="sep">›</span>' +
      '<a href="../../index.html#layer-' + cur.layer.id + '">' + cur.layer.name + '</a><span class="sep">›</span>' +
      '<a href="../../index.html#module-' + cur.module.id + '">' + cur.module.name + '</a><span class="sep">›</span>' +
      '<b>' + cur.title + '</b>';
    bc.innerHTML = html;
  }

  /* 上一篇 / 下一篇（按大纲学习顺序） */
  var pager = document.getElementById('pager');
  if (pager && cur) {
    var idx = points.indexOf(cur);
    var prev = idx > 0 ? points[idx - 1] : null;
    var next = idx < points.length - 1 ? points[idx + 1] : null;
    var p = '';
    p += prev
      ? '<a class="pager-prev" href="../../' + prev.path + '"><span class="pager-label">⬅️ 上一篇</span>' + prev.title + '</a>'
      : '<a class="pager-empty"></a>';
    p += next
      ? '<a class="pager-next" href="../../' + next.path + '"><span class="pager-label">下一篇 ➡️</span>' + next.title + '</a>'
      : '<a class="pager-next" href="../../index.html"><span class="pager-label">🎉 全部学完</span>回到学习地图</a>';
    pager.innerHTML = p;
  }

  /* 学习记录 + 复习打卡按钮 */
  if (cur && window.Progress) {
    window.Progress.visit(cur.id);
    var slot = document.getElementById('review-slot');
    if (slot) {
      var info = window.Progress.info(cur.id);
      var q = window.Progress.quiz(cur.id);
      var chip = '📝 已加入学习记录';
      if (q) chip += ' · 测验最高 ' + (q.best || 0) + '%';
      slot.innerHTML = '<span class="learned-chip">' + chip + '</span>';
      if (info && info.stage < 3) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-mini';
        btn.textContent = '✅ 标记已复习';
        btn.title = '点击后按 1/3/7 天遗忘曲线安排下一次复习';
        btn.addEventListener('click', function () {
          window.Progress.markReviewed(cur.id);
          btn.disabled = true;
          btn.textContent = '已记录，按计划提醒你复习 ✓';
        });
        slot.appendChild(btn);
      }
    }
  }
})();

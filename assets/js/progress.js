/* 进度管理：localStorage 实现。键前缀 iosroad.*
   - 学习记录：首次打开知识点页面即记录 learnedAt
   - 遗忘曲线：按学习/复习时间，以 1 天 / 3 天 / 7 天 三阶段提醒复习 */
window.Progress = (function () {
  'use strict';
  var K = { visit: 'iosroad.visit.', quiz: 'iosroad.quiz.', stage: 'iosroad.stage.', reviewAt: 'iosroad.reviewAt.' };
  var DAY = 86400000;
  var STAGES = [1, 3, 7]; // 天：三阶段复习间隔

  function lsGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function lsSet(key, val) { try { localStorage.setItem(key, val); } catch (e) { /* 隐私模式等场景下静默降级 */ } }

  /* 首次学习：记录时间，进入第 0 阶段（1 天后提醒复习） */
  function visit(id) {
    if (!id) return;
    if (!lsGet(K.visit + id)) {
      lsSet(K.visit + id, String(Date.now()));
      if (!lsGet(K.stage + id)) lsSet(K.stage + id, '0');
    }
  }

  /* 单点进度详情：{learnedAt, stage, reviewAt, dueAt}；未学过返回 null；stage 3 = 已毕业 */
  function info(id) {
    var t = lsGet(K.visit + id);
    if (!t) return null;
    var stage = parseInt(lsGet(K.stage + id) || '0', 10);
    var learnedAt = +t;
    var reviewAt = +(lsGet(K.reviewAt + id) || learnedAt);
    var dueAt = stage >= STAGES.length ? null : reviewAt + STAGES[stage] * DAY;
    return { learnedAt: learnedAt, stage: stage, reviewAt: reviewAt, dueAt: dueAt };
  }

  /* 标记「今日已复习」：进入下一阶段 */
  function markReviewed(id) {
    var i = info(id);
    var stage = Math.min((i ? i.stage : 0) + 1, STAGES.length);
    lsSet(K.stage + id, String(stage));
    lsSet(K.reviewAt + id, String(Date.now()));
  }

  /* 测验成绩：只保留最高分 */
  function recordQuiz(id, pct) {
    if (!id) return;
    var cur = quiz(id);
    var best = Math.max(cur ? (cur.best || 0) : 0, pct);
    lsSet(K.quiz + id, JSON.stringify({ best: best, attempts: (cur ? (cur.attempts || 0) : 0) + 1, last: Date.now() }));
  }
  function quiz(id) {
    var raw = lsGet(K.quiz + id);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  /* 到期待复习列表（按到期时间升序） */
  function dueList(points) {
    var now = Date.now();
    var out = [];
    (points || []).forEach(function (p) {
      var i = info(p.id);
      if (i && i.dueAt && now >= i.dueAt) out.push({ p: p, i: i });
    });
    out.sort(function (a, b) { return a.i.dueAt - b.i.dueAt; });
    return out;
  }

  /* 下一个未来的复习时间点 */
  function nextDue(points) {
    var now = Date.now();
    var best = null;
    (points || []).forEach(function (p) {
      var i = info(p.id);
      if (i && i.dueAt && i.dueAt > now && (!best || i.dueAt < best.i.dueAt)) best = { p: p, i: i };
    });
    return best;
  }

  /* 总览统计 */
  function stats(points) {
    var visited = 0, passed = 0;
    (points || []).forEach(function (p) {
      if (info(p.id)) visited++;
      var q = quiz(p.id);
      if (q && (q.best || 0) >= 60) passed++;
    });
    return { total: (points || []).length, visited: visited, passed: passed, due: dueList(points).length };
  }

  return {
    visit: visit, info: info, markReviewed: markReviewed,
    recordQuiz: recordQuiz, quiz: quiz,
    dueList: dueList, nextDue: nextDue, stats: stats
  };
})();

/* SW 注册（推广自标杆 architect-exam-learning app.js:996-998，OPT-01） */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  try { var __swUrl = new URL('../../sw.js', (document.currentScript && document.currentScript.src) || location.href).pathname;
    navigator.serviceWorker.register(__swUrl).catch(function () {}); } catch (e) {}
}

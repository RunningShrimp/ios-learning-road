/* 判题引擎：解析页面内 <script type="application/json" class="quiz-data"> 的 JSON，
   渲染题目并即时判题反馈。支持 single（单选）/ multi（多选）/ judge（判断）/ short（简答关键词判分）。 */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    var sa = a.slice().sort(), sb = b.slice().sort();
    for (var i = 0; i < sa.length; i++) if (sa[i] !== sb[i]) return false;
    return true;
  }
  function keyOf(i) { return 'ABCDEFGH'[i] || String(i + 1); }

  var engine = {
    pointId: null,

    render: function (box, data, pointId) {
      var self = this;
      self.pointId = pointId || null;
      var questions = data.questions || [];
      var results = questions.map(function () { return null; });
      box.innerHTML = '';

      if (data.intro) {
        var intro = document.createElement('p');
        intro.className = 'quiz-intro';
        intro.textContent = data.intro;
        box.appendChild(intro);
      }

      function resolve(qi, correct) {
        results[qi] = correct;
        if (results.every(function (r) { return r === true || r === false; })) self.summary(box, questions, results);
      }

      questions.forEach(function (q, qi) {
        var card = document.createElement('div');
        card.className = 'quiz-card';
        var typeLabel = { single: '单选', multi: '多选', judge: '判断', short: '简答' }[q.type] || '题目';
        card.innerHTML =
          '<div class="quiz-q"><span class="quiz-no">' + (qi + 1) + '</span>' +
          '<span class="quiz-type">' + typeLabel + '</span><span>' + esc(q.q) + '</span></div>';
        box.appendChild(card);

        if (q.type === 'single' || q.type === 'judge') self.choice(card, qi, q, false, resolve);
        else if (q.type === 'multi') self.choice(card, qi, q, true, resolve);
        else if (q.type === 'short') self.short(card, qi, q, resolve);
      });
    },

    choice: function (card, qi, q, isMulti, resolve) {
      var self = this;
      var opts = q.type === 'judge' ? ['正确', '错误'] : (q.options || []);
      /* 判断题的 explain 以 "true"/"false" 为键，归一化成选项索引 0/1 */
      if (q.type === 'judge' && q.explain) {
        q.explain = { 0: q.explain.true || q.explain[0] || '', 1: q.explain.false || q.explain[1] || '' };
      }
      var correctIdx = q.type === 'judge' ? (q.answer ? 0 : 1) : q.answer;
      var correctSet = isMulti ? (q.answers || []) : [correctIdx];
      var picked = [];

      var list = document.createElement('div');
      list.className = 'quiz-opts';
      var buttons = [];
      opts.forEach(function (text, oi) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'quiz-opt';
        b.innerHTML = '<span class="opt-key">' + keyOf(oi) + '</span><span>' + esc(text) + '</span>';
        b.addEventListener('click', function () {
          if (b.disabled) return;
          if (isMulti) {
            var at = picked.indexOf(oi);
            if (at >= 0) { picked.splice(at, 1); b.classList.remove('selected'); }
            else { picked.push(oi); b.classList.add('selected'); }
          } else {
            picked = [oi];
            buttons.forEach(function (x) { x.classList.remove('selected'); });
            b.classList.add('selected');
          }
        });
        buttons.push(b);
        list.appendChild(b);
      });
      card.appendChild(list);

      var submit = document.createElement('button');
      submit.type = 'button';
      submit.className = 'quiz-btn';
      submit.textContent = isMulti ? '提交（可多选）' : '提交本题';
      submit.addEventListener('click', function () {
        if (!picked.length) {
          card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
          return;
        }
        var correct = isMulti ? sameSet(picked, correctSet) : picked[0] === correctIdx;
        buttons.forEach(function (b, oi) {
          b.disabled = true;
          if (correctSet.indexOf(oi) >= 0) b.classList.add('opt-correct');
          else if (picked.indexOf(oi) >= 0) b.classList.add('opt-wrong');
        });
        submit.disabled = true;

        var fb = document.createElement('div');
        fb.className = 'quiz-feedback ' + (correct ? 'fb-ok' : 'fb-no');
        var html = correct
          ? '<p class="fb-title">✅ 答对了！</p>'
          : '<p class="fb-title">❌ 答错了，正确答案是 ' + correctSet.map(keyOf).join('、') + '</p>';
        if (q.explain) {
          if (!correct) {
            picked.forEach(function (oi) {
              if (correctSet.indexOf(oi) < 0 && q.explain[oi] != null) {
                html += '<p class="fb-item"><b>选项 ' + keyOf(oi) + '：</b>' + esc(q.explain[oi]) + '</p>';
              }
            });
          }
          correctSet.forEach(function (oi) {
            if (q.explain[oi] != null) {
              html += '<p class="fb-item ok"><b>选项 ' + keyOf(oi) + ' 为什么对：</b>' + esc(q.explain[oi]) + '</p>';
            }
          });
        }
        fb.innerHTML = html;
        card.appendChild(fb);
        self.showNextHint(card, qi, isMulti);
        resolve(qi, correct);
      });
      card.appendChild(submit);
    },

    short: function (card, qi, q, resolve) {
      var self = this;
      var ta = document.createElement('textarea');
      ta.className = 'quiz-textarea';
      ta.placeholder = '用自己的话写答案（写下关键词即可判分）…';
      card.appendChild(ta);

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-btn';
      btn.textContent = '对照参考答案';
      card.appendChild(btn);

      btn.addEventListener('click', function () {
        var ans = ta.value || '';
        ta.disabled = true;
        btn.disabled = true;
        var hits = (q.keywords || []).map(function (k) {
          return { k: k, hit: ans.indexOf(k) >= 0 };
        });

        var ref = document.createElement('div');
        ref.className = 'quiz-ref';
        var html = '<b>参考答案：</b>' + esc(q.reference || '') +
          '<div style="margin-top:6px"><b>关键词命中：</b>';
        hits.forEach(function (h) {
          html += '<span class="kw-chip ' + (h.hit ? 'kw-hit' : 'kw-miss') + '">' + (h.hit ? '✔ ' : '✘ ') + esc(h.k) + '</span>';
        });
        if (!hits.length) html += '<span class="kw-chip kw-miss">本题未设关键词，请自行对照参考答案</span>';
        html += '</div>';
        ref.innerHTML = html;
        card.appendChild(ref);

        var row = document.createElement('div');
        row.style.marginTop = '10px';
        var ok = document.createElement('button');
        ok.type = 'button'; ok.className = 'quiz-btn'; ok.textContent = '✔ 我答到了核心';
        var no = document.createElement('button');
        no.type = 'button'; no.className = 'quiz-btn'; no.textContent = '✘ 差得远，再记一遍';
        no.style.marginLeft = '8px'; no.style.background = '#64748b';
        row.appendChild(ok); row.appendChild(no);
        card.appendChild(row);

        function done(got) {
          ok.disabled = true; no.disabled = true;
          var fb = document.createElement('div');
          fb.className = 'quiz-feedback ' + (got ? 'fb-ok' : 'fb-no');
          fb.innerHTML = got
            ? '<p class="fb-title">👍 很棒！简答过关。</p>'
            : '<p class="fb-title">💪 没关系，把上面的参考答案读一遍，稍后复习时再回来做。</p>';
          card.appendChild(fb);
          self.showNextHint(card, qi, false);
          resolve(qi, got);
        }
        ok.addEventListener('click', function () { done(true); });
        no.addEventListener('click', function () { done(false); });
      });
    },

    showNextHint: function (card, qi, isMulti) {
      var hint = document.createElement('p');
      hint.className = 'fb-item';
      hint.style.marginTop = '8px';
      hint.style.color = '#9ca3af';
      var total = document.querySelectorAll('.quiz-card').length;
      hint.textContent = qi + 1 < total ? '（还有下一题，继续～）' : '（最后一题，看看总得分 👇）';
      card.appendChild(hint);
    },

    summary: function (box, questions, results) {
      var score = results.filter(Boolean).length;
      var n = questions.length;
      var pct = Math.round(score / n * 100);
      var sum = document.createElement('div');
      sum.className = 'quiz-summary';
      var pass = pct >= 60;
      sum.innerHTML =
        (pct >= 80 ? '🎉' : pass ? '👍' : '📖') +
        ' 得分 ' + score + ' / ' + n + '（' + pct + '%）' +
        (pass ? ' · 已记录最高成绩，这个知识点算过关了！' : ' · 建议回到讲解部分再看一遍，重做一次。') +
        ' <button type="button" class="quiz-btn">↺ 重做</button>';
      box.appendChild(sum);
      if (this.pointId && window.Progress) window.Progress.recordQuiz(this.pointId, pct);
      sum.querySelector('.quiz-btn').addEventListener('click', function () {
        var dataScript = document.querySelector('script.quiz-data');
        if (!dataScript) return;
        var boxEl = box;
        try {
          var data = JSON.parse(dataScript.textContent);
          var pid = document.body.getAttribute('data-point');
          window.QuizEngine.render(boxEl, data, pid);
        } catch (e) { /* 忽略重做失败 */ }
      });
    }
  };

  window.QuizEngine = engine;

  document.addEventListener('DOMContentLoaded', function () {
    var pid = document.body.getAttribute('data-point');
    var scripts = document.querySelectorAll('script.quiz-data');
    Array.prototype.forEach.call(scripts, function (s) {
      var box = document.createElement('div');
      box.className = 'quiz-box';
      s.parentNode.insertBefore(box, s);
      try {
        engine.render(box, JSON.parse(s.textContent), pid);
      } catch (e) {
        box.innerHTML = '<p class="quiz-error">题目数据加载失败：' + esc(e.message) + '</p>';
        if (window.console && console.error) console.error('quiz-data parse error:', e);
      }
    });
  });
})();

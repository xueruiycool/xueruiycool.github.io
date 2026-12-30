// Abstract and summary toggles: closed until the reader opens one.
(function () {
  Array.prototype.forEach.call(document.querySelectorAll('.toggle'), function (b) {
    b.addEventListener('click', function () {
      b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true'));
      document.getElementById(b.getAttribute('aria-controls')).classList.toggle('is-open');
    });
  });
})();

// Food path filter on the home page: choosing a stage shows only that stage's papers.
(function () {
  var wrap = document.querySelector('[data-path]');
  if (!wrap) return;

  var stops = Array.prototype.slice.call(wrap.querySelectorAll('.stop'));
  var papers = Array.prototype.slice.call(document.querySelectorAll('.paper[data-stage]'));
  var groups = Array.prototype.slice.call(document.querySelectorAll('[data-paper-group]'));
  var status = wrap.querySelector('[data-status]');
  var reset = wrap.querySelector('[data-reset]');
  var defaultText = status.textContent;
  var total = papers.length;
  var current = null;

  function nameOf(stage) {
    var stop = stops.filter(function (b) { return b.dataset.stage === stage; })[0];
    return stop ? stop.querySelector('.name').textContent.trim().toLowerCase() : stage;
  }

  function apply(stage) {
    current = stage;
    var shown = 0;
    stops.forEach(function (b) {
      var on = b.dataset.stage === stage;
      b.setAttribute('aria-pressed', String(on));
      var tile = b.closest('.tile');
      if (tile) tile.classList.toggle('is-on', on);
    });
    wrap.classList.toggle('is-filtered', stage !== null);
    papers.forEach(function (p) {
      var hide = stage !== null && p.dataset.stage !== stage;
      p.hidden = hide;
      if (!hide) shown += 1;
    });
    groups.forEach(function (g) {
      var visible = g.querySelectorAll('.paper:not([hidden])').length;
      g.hidden = visible === 0;
      var n = g.querySelector('[data-count]');
      if (n) n.textContent = visible;
    });
    reset.hidden = stage === null;
    status.textContent = stage === null
      ? defaultText
      : 'Showing ' + shown + ' of ' + total + ' papers on ' + nameOf(stage) + '.';
  }

  stops.forEach(function (b) {
    b.addEventListener('click', function () {
      apply(current === b.dataset.stage ? null : b.dataset.stage);
    });
    // The stage's figure sits outside its button; a click on it works the same way.
    var tile = b.closest('.tile');
    var fig = tile ? tile.querySelector('.tile-figure') : null;
    if (fig) fig.addEventListener('click', function () { b.click(); });
  });

  reset.addEventListener('click', function () {
    apply(null);
    stops[0].focus();
  });

  // A link to a paper that the filter has hidden clears the filter first.
  function revealTarget(hash) {
    if (!hash || hash.length < 2) return;
    var target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target && target.closest('[hidden]')) apply(null);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (a) revealTarget(a.hash);
  });

  revealTarget(window.location.hash);
})();

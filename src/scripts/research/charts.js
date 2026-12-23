// --- Range charts: position bars and axis ticks from data attributes ---
document.querySelectorAll('.rc-chart').forEach(function(chart){
  var max = parseFloat(chart.dataset.max);
  var pct = function(v){ return (v / max) * 100; };
  var axis = chart.querySelector('.rc-axis');
  var ticks = axis.dataset.ticks.split(',').map(parseFloat);

  chart.querySelectorAll('.rc-row').forEach(function(row){
    var lo = parseFloat(row.dataset.lo), hi = parseFloat(row.dataset.hi);
    var track = row.querySelector('.rc-track');
    ticks.forEach(function(t){
      var g = document.createElement('span');
      g.className = 'rc-grid';
      g.style.left = pct(t) + '%';
      track.insertBefore(g, track.firstChild);
    });
    var bar = row.querySelector('.rc-bar');
    var val = row.querySelector('.rc-val');
    bar.style.left = pct(lo) + '%';
    bar.style.width = pct(hi - lo) + '%';
    // Keep the value label inside the plot: flip it to the left of the bar near the right edge.
    if (pct(hi) > 78) {
      val.style.right = (100 - pct(lo)) + '%';
      val.style.paddingLeft = '0';
      val.style.paddingRight = '.6rem';
    } else {
      val.style.left = 'calc(' + pct(hi) + '% + 10px)';
    }
  });

  ticks.forEach(function(t){
    var s = document.createElement('span');
    s.style.left = pct(t) + '%';
    s.textContent = t + (t === ticks[ticks.length - 1] ? axis.dataset.unit : '');
    axis.appendChild(s);
  });
});

// --- Range chart tooltip (enhancement only; every value is also labeled) ---
var tip = document.querySelector('.rc-tip');
var tipText = tip && tip.querySelector('.rc-tip-text');
function showTip(row){
  if (!tip) return;
  var host = tip.parentElement.getBoundingClientRect();
  var bar = row.querySelector('.rc-bar').getBoundingClientRect();
  tipText.textContent = row.dataset.note;
  tip.classList.add('show');
  var left = Math.min(Math.max(bar.left - host.left, 12), host.width - tip.offsetWidth - 12);
  tip.style.left = left + 'px';
  tip.style.top = (bar.bottom - host.top + 10) + 'px';
}
function hideTip(){ if (tip) tip.classList.remove('show'); }
document.querySelectorAll('.rc-row').forEach(function(row){
  row.addEventListener('mouseenter', function(){ showTip(row); });
  row.addEventListener('mouseleave', hideTip);
  row.addEventListener('focus', function(){ showTip(row); });
  row.addEventListener('blur', hideTip);
});

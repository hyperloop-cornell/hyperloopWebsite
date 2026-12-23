// --- Index filter: by type; years with nothing left are hidden ---
var pills = document.querySelectorAll('.pill');
var newsGroups = document.querySelectorAll('.news-group');
pills.forEach(function(pill){
  pill.addEventListener('click', function(){
    var filter = pill.dataset.filter;
    pills.forEach(function(p){ p.setAttribute('aria-pressed', String(p === pill)); });
    newsGroups.forEach(function(group){
      var any = false;
      group.querySelectorAll('.news-card').forEach(function(card){
        var show = filter === 'all' || card.dataset.type === filter;
        card.hidden = !show;
        if (show) any = true;
      });
      group.hidden = !any;
      if (any) group.classList.add('is-in');
    });
  });
});

// --- News archive: full-size viewer (steps through the items currently shown) ---
var viewer = document.getElementById('viewer');
var newsCards = document.querySelectorAll('.news-card:not(.is-paper)');
if (viewer && typeof viewer.showModal === 'function') {
  var vImg = document.getElementById('viewer-img');
  var vTag = document.getElementById('viewer-tag');
  var vTitle = document.getElementById('viewer-title');
  var vDesc = document.getElementById('viewer-desc');
  var vOpen = document.getElementById('viewer-open');
  var vCount = document.getElementById('viewer-count');
  var vPrev = viewer.querySelector('.viewer-prev');
  var vNext = viewer.querySelector('.viewer-next');
  var vClose = viewer.querySelector('.viewer-close');
  var shown = [], current = 0, opener = null;
  var pad = function(n){ return (n < 10 ? '0' : '') + n; };

  function render(){
    var card = shown[current];
    vImg.src = card.dataset.view;
    vImg.alt = card.dataset.title;
    vTag.textContent = card.dataset.tag;
    vTitle.textContent = card.dataset.title;
    vDesc.textContent = card.dataset.desc;
    vOpen.href = card.dataset.full;
    vCount.textContent = pad(current + 1) + ' / ' + pad(shown.length);
    vPrev.hidden = vNext.hidden = shown.length < 2;
  }
  function step(delta){
    current = (current + delta + shown.length) % shown.length;
    render();
  }

  newsCards.forEach(function(card){
    card.addEventListener('click', function(){
      shown = Array.prototype.slice.call(document.querySelectorAll('.news-group:not([hidden]) .news-card:not(.is-paper):not([hidden])'));
      current = shown.indexOf(card);
      opener = card;
      render();
      document.documentElement.classList.add('viewer-open');
      viewer.showModal();
      vClose.focus();
    });
  });
  vPrev.addEventListener('click', function(){ step(-1); });
  vNext.addEventListener('click', function(){ step(1); });
  vClose.addEventListener('click', function(){ viewer.close(); });
  viewer.addEventListener('click', function(e){ if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', function(e){
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });
  viewer.addEventListener('close', function(){
    document.documentElement.classList.remove('viewer-open');
    vImg.removeAttribute('src');
    if (opener) opener.focus({ preventScroll: true });
  });
} else {
  newsCards.forEach(function(card){
    card.addEventListener('click', function(){ window.open(card.dataset.full, '_blank', 'noopener'); });
  });
}

// --- Copy citation ---
var status = document.getElementById('sr-status');
function fallbackCopy(text){
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (e) {}
  document.body.removeChild(ta);
}
document.querySelectorAll('.cite-btn').forEach(function(btn){
  btn.addEventListener('click', function(){
    var text = btn.dataset.cite;
    var done = function(){
      btn.dataset.copied = 'true';
      if (status) status.textContent = 'Citation copied to clipboard.';
      clearTimeout(btn._t);
      btn._t = setTimeout(function(){ btn.dataset.copied = 'false'; }, 2000);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function(){ fallbackCopy(text); done(); });
    } else {
      fallbackCopy(text);
      done();
    }
  });
});

(function () {
  var params = new URLSearchParams(window.location.search);
  var hashParams = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
  var rawParam =
    params.get('invite') ||
    params.get('code') ||
    hashParams.get('invite') ||
    hashParams.get('code') ||
    '';

  var cleaned = rawParam.toUpperCase().replace(/[^A-Z0-9!@$*+~]/g, '').slice(0, 20);
  var raw = '';
  if (cleaned.length === 16) {
    raw =
      cleaned.slice(0, 4) +
      '-' +
      cleaned.slice(4, 8) +
      '-' +
      cleaned.slice(8, 12) +
      '-' +
      cleaned.slice(12, 16);
  }

  // Scrub single-use code from browser URL bar / history immediately
  if (window.history && window.history.replaceState && (window.location.search || window.location.hash)) {
    try {
      window.history.replaceState(null, '', window.location.pathname);
    } catch (_) {}
  }

  var openBtn = document.getElementById('openAppBtn');
  var copyBtn = document.getElementById('copyBtn');
  var codeSection = document.getElementById('codeSection');
  var codeText = document.getElementById('inviteCodeText');
  var statusNote = document.getElementById('statusNote');

  if (!raw) {
    statusNote.textContent =
      'Geçerli bir davet kodu bulunamadı. Lütfen yeni bir davet bağlantısı isteyin.';
    return;
  }

  codeSection.style.display = 'block';
  copyBtn.style.display = 'block';
  codeText.textContent = raw;

  var customSchemeUrl = 'stocco://invite?invite=' + encodeURIComponent(raw);
  var isAndroid = /Android/i.test(navigator.userAgent || '');
  var intentUrl =
    'intent://invite?invite=' +
    encodeURIComponent(raw) +
    '#Intent;scheme=stocco;package=com.stoccohome.app;end';

  var targetLaunchUrl = isAndroid ? intentUrl : customSchemeUrl;
  openBtn.href = targetLaunchUrl;

  copyBtn.addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(raw)
        .then(function () {
          copyBtn.textContent = 'Kod Kopyalandı ✓';
          setTimeout(function () {
            copyBtn.textContent = 'Kodu Kopyala';
          }, 2000);
        })
        .catch(function () {
          copyBtn.textContent = 'Kodu Elle Seçip Kopyalayın';
        });
    }
  });

  // Frame-busting guard: never auto-launch app intents from inside an embedded iframe
  if (window.top === window.self) {
    setTimeout(function () {
      window.location.href = targetLaunchUrl;
    }, 250);
  }
})();

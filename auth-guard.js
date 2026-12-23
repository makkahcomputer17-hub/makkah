// লগইন ছাড়া টুল পাতা খুললে লগইন পাতায় পাঠায়
(function () {
  try {
    var u = sessionStorage.getItem('mcUser') || localStorage.getItem('mcUser');
    if (!u || u === 'null') location.replace('login.html');
  } catch (e) {}
})();

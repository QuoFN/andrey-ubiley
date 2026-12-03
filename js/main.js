/* Сохраните этот файл как js/main.js */

/* ===== Интро: шторы и название ===== */
(function () {
  var hero = document.getElementById('hero');
  var intro = document.getElementById('intro');
  var vip = document.getElementById('vip');

  'VIP 2000'.split('').forEach(function (ch, i) {
    var s = document.createElement('span');
    s.className = 'l';
    s.innerHTML = ch === ' ' ? '&nbsp;' : ch;
    s.style.animationDelay = (1.0 + i * 0.12) + 's';
    vip.appendChild(s);
  });

  setTimeout(function () { intro.classList.add('out'); }, 2600);
  setTimeout(function () { hero.classList.add('open'); }, 3100);
  setTimeout(function () {
    hero.classList.add('done');
    document.body.classList.remove('lock');
  }, 6800);
})();

/* ===== Золотые частицы ===== */
(function () {
  var c = document.getElementById('sparks');
  var x = c.getContext('2d');
  var P = [], W, H;

  function size() {
    W = c.width = c.offsetWidth;
    H = c.height = c.offsetHeight;
  }
  size();
  window.addEventListener('resize', size);

  for (var i = 0; i < 70; i++) {
    P.push({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 1.6 + 0.4,
      v: Math.random() * 12 + 4,
      p: Math.random() * 6.28
    });
  }

  function loop(t) {
    x.clearRect(0, 0, W, H);
    P.forEach(function (p) {
      p.y -= p.v / 3000;
      if (p.y < 0) p.y = 1;
      var a = 0.3 + 0.7 * Math.abs(Math.sin(t / 900 + p.p));
      x.beginPath();
      x.arc(p.x * W, p.y * H, p.r, 0, 6.3);
      x.fillStyle = 'rgba(255,214,130,' + a + ')';
      x.fill();
    });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

/* ===== Обратный отсчёт ===== */
(function () {
  var target = new Date('2027-02-13T16:30:00+03:00').getTime();
  var d = document.getElementById('cd-d');
  var h = document.getElementById('cd-h');
  var m = document.getElementById('cd-m');
  var s = document.getElementById('cd-s');

  function tick() {
    var diff = Math.max(0, target - Date.now());
    d.textContent = Math.floor(diff / 86400000);
    h.textContent = Math.floor(diff / 3600000) % 24;
    m.textContent = Math.floor(diff / 60000) % 60;
    s.textContent = Math.floor(diff / 1000) % 60;
  }
  tick();
  setInterval(tick, 1000);
})();

/* ===== Появление блоков при прокрутке ===== */
(function () {
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(items, function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  Array.prototype.forEach.call(items, function (el) { io.observe(el); });
})();

/* ===== Форма: отправка на почту ===== */
(function () {
  var EMAIL = 'invantionandrey@gmail.com';

  var form = document.getElementById('rsvp-form');
  var status = document.getElementById('status');
  var statusText = document.getElementById('status-text');
  var statusIcon = document.getElementById('status-icon');
  var btn = document.getElementById('submit-btn');

  function setInvalid(id, bad) {
    document.getElementById(id).classList.toggle('invalid', bad);
  }

  function showStatus(text, ok) {
    statusText.textContent = text;
    status.classList.toggle('fail', !ok);
    statusIcon.className = ok ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-exclamation';
    status.classList.add('show');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var contact = form.contact.value.trim();
    var guests = parseInt(form.guests.value, 10);
    var attend = form.attend.value;
    var coming = attend === 'Да, буду';

    var badName = name.length < 2;
    var badContact = contact.length < 3;
    var badGuests = coming && (isNaN(guests) || guests < 1 || guests > 10);

    setInvalid('f-name', badName);
    setInvalid('f-contact', badContact);
    setInvalid('f-guests', badGuests);
    if (badName || badContact || badGuests) return;

    var payload = {
      _subject: 'VIP 2000: ответ гостя — ' + name,
      _template: 'table',
      _captcha: 'false',
      'Имя': name,
      'Контакт': contact,
      'Придёт': attend,
      'Количество гостей': coming ? guests : 0,
      'Комментарий': form.message.value.trim() || '—'
    };

    btn.disabled = true;
    status.classList.remove('show');

    fetch('https://formsubmit.co/ajax/' + encodeURIComponent(EMAIL), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (r) {
        return r.json().then(function (data) { return { ok: r.ok, data: data }; });
      })
      .then(function (res) {
        if (!res.ok || res.data.success === 'false' || res.data.success === false) {
          throw new Error('send failed');
        }
        showStatus(coming
          ? 'Спасибо, ' + name + '! Мы записали ваш ответ и очень ждём встречи на VIP 2000.'
          : 'Спасибо, ' + name + '! Жаль, что вы не сможете прийти. Будем скучать!', true);
        form.reset();
        document.getElementById('f-guests').style.display = '';
      })
      .catch(function () {
        showStatus('Не удалось отправить ответ. Попробуйте ещё раз или позвоните Сусанне: +7 903 215-95-34.', false);
      })
      .then(function () {
        setTimeout(function () { btn.disabled = false; }, 1500);
      });
  });

  ['name', 'contact', 'guests'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', function () {
      this.closest('.field').classList.remove('invalid');
    });
  });

  Array.prototype.forEach.call(form.querySelectorAll('input[name="attend"]'), function (r) {
    r.addEventListener('change', function () {
      var no = form.attend.value === 'Не смогу';
      document.getElementById('f-guests').style.display = no ? 'none' : '';
    });
  });
})();

/* ===== Музыка ===== */
(function () {
  var audio = document.getElementById('bgm');
  var btn = document.getElementById('music');
  var icon = btn.querySelector('i');

  btn.addEventListener('click', function () {
    if (audio.paused) {
      audio.play().then(function () {
        btn.classList.add('on');
        icon.className = 'fa-solid fa-volume-high';
      }).catch(function () {});
    } else {
      audio.pause();
      btn.classList.remove('on');
      icon.className = 'fa-solid fa-volume-xmark';
    }
  });
})();

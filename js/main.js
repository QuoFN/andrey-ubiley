/* Сохраните этот файл как js/main.js */

/* ===== Интро: шторы ===== */
(function(){
  var hero=document.getElementById('hero'),intro=document.getElementById('intro'),vip=document.getElementById('vip');
  'VIP 2000'.split('').forEach(function(ch,i){
    var s=document.createElement('span');
    s.className='l';
    s.innerHTML=ch===' '?'&nbsp;':ch;
    s.style.animationDelay=(1.4+i*.11)+'s';
    vip.appendChild(s);
  });
  function finish(){
    hero.classList.add('done');
    document.body.classList.remove('lock');
  }
  setTimeout(function(){intro.classList.add('out')},2600);
  setTimeout(function(){hero.classList.add('open')},3100);
  setTimeout(finish,6200);
})();

/* ===== Золотые частицы ===== */
(function(){
  var c=document.getElementById('sparks'),x=c.getContext('2d'),P=[],W,H;
  function size(){W=c.width=c.offsetWidth;H=c.height=c.offsetHeight}
  size();
  addEventListener('resize',size);
  for(var i=0;i<70;i++)P.push({x:Math.random(),y:Math.random(),r:Math.random()*1.8+.4,v:Math.random()*.15+.03,p:Math.random()*6});
  (function loop(t){
    x.clearRect(0,0,W,H);
    P.forEach(function(p){
      p.y-=p.v/300;
      if(p.y<0)p.y=1;
      var a=.3+.7*Math.abs(Math.sin(t/900+p.p));
      x.beginPath();
      x.arc(p.x*W,p.y*H,p.r,0,6.3);
      x.fillStyle='rgba(255,215,130,'+a+')';
      x.shadowColor='#ffc860';
      x.shadowBlur=8;
      x.fill();
    });
    requestAnimationFrame(loop);
  })(0);
})();

/* ===== Появление при прокрутке ===== */
(function(){
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){
    els.forEach(function(e){e.classList.add('in')});
    return;
  }
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}
    });
  },{threshold:.15});
  els.forEach(function(e){io.observe(e)});
})();

/* ===== Обратный отсчёт ===== */
(function(){
  var target=new Date('2027-02-13T16:30:00+03:00').getTime();
  var d=document.getElementById('cd-d'),h=document.getElementById('cd-h'),m=document.getElementById('cd-m'),s=document.getElementById('cd-s');
  function tick(){
    var diff=Math.max(0,target-Date.now());
    d.textContent=Math.floor(diff/86400000);
    h.textContent=Math.floor(diff/3600000)%24;
    m.textContent=Math.floor(diff/60000)%60;
    s.textContent=Math.floor(diff/1000)%60;
  }
  tick();
  setInterval(tick,1000);
})();

/* ===== Музыка ===== */
(function(){
  var a=document.getElementById('bgm'),b=document.getElementById('music');
  b.addEventListener('click',function(){
    if(a.paused){
      a.play().then(function(){b.classList.add('on')}).catch(function(){});
    }else{
      a.pause();
      b.classList.remove('on');
    }
  });
})();

/* ===== Форма -> почта (FormSubmit) ===== */
(function(){
  var EMAIL='savpyzhov@mail.ru';
  var form=document.getElementById('rsvp-form'),status=document.getElementById('status'),
      statusText=document.getElementById('status-text'),statusIcon=document.getElementById('status-icon'),
      btn=document.getElementById('submit-btn');
  function setInvalid(id,bad){document.getElementById(id).classList.toggle('invalid',bad)}
  function showStatus(t,ok){
    statusText.textContent=t;
    status.classList.toggle('fail',!ok);
    statusIcon.className=ok?'fa-solid fa-circle-check':'fa-solid fa-circle-exclamation';
    status.classList.add('show');
  }
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var name=form.name.value.trim(),contact=form.contact.value.trim(),
        guests=parseInt(form.guests.value,10),attend=form.attend.value,coming=attend==='Да, буду';
    var bn=name.length<2,bc=contact.length<3,bg=coming&&(isNaN(guests)||guests<1||guests>10);
    setInvalid('f-name',bn);
    setInvalid('f-contact',bc);
    setInvalid('f-guests',bg);
    if(bn||bc||bg)return;
    var payload={
      _subject:'VIP 2000: ответ гостя — '+name,_template:'table',_captcha:'false',
      'Имя':name,'Контакт':contact,'Придёт':attend,
      'Количество гостей':coming?guests:0,'Комментарий':form.message.value.trim()||'—'
    };
    btn.disabled=true;
    status.classList.remove('show');
    fetch('https://formsubmit.co/ajax/'+encodeURIComponent(EMAIL),{
      method:'POST',
      headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify(payload)
    }).then(function(r){return r.json().then(function(d){return{ok:r.ok,d:d}})})
    .then(function(res){
      if(!res.ok||res.d.success==='false'||res.d.success===false)throw 0;
      showStatus(coming?'Спасибо, '+name+'! Мы записали ваш ответ и очень ждём встречи на VIP 2000.':'Спасибо, '+name+'! Жаль, что вы не сможете прийти. Будем скучать!',true);
      form.reset();
      document.getElementById('f-guests').style.display='';
    }).catch(function(){
      showStatus('Не удалось отправить ответ. Попробуйте ещё раз или позвоните Сусанне: +7 903 215-95-34.',false);
    }).finally(function(){
      setTimeout(function(){btn.disabled=false},1500);
    });
  });
  ['name','contact','guests'].forEach(function(id){
    document.getElementById(id).addEventListener('input',function(){this.closest('.field').classList.remove('invalid')});
  });
  Array.prototype.forEach.call(form.querySelectorAll('input[name=attend]'),function(r){
    r.addEventListener('change',function(){
      document.getElementById('f-guests').style.display=form.attend.value==='Не смогу'?'none':'';
    });
  });
})();

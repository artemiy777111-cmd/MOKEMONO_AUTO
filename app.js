const form=document.querySelector('#lead'), statusEl=document.querySelector('#status');
const cfg=window.MOKEMONO_CONFIG||{};
const apiBase=(typeof cfg.API_URL==='string'?cfg.API_URL.trim().replace(/\/+$/,''):'');
const waNumber=(typeof cfg.WHATSAPP_PHONE==='string'?cfg.WHATSAPP_PHONE.replace(/\D/g,''):'');
if(waNumber){const wa=document.querySelector('#whatsapp-contact');wa.href='https://wa.me/'+waNumber;wa.style.display='inline-block';}
document.querySelectorAll('[data-car]').forEach(b=>b.addEventListener('click',()=>{form.elements.car.value=b.dataset.car;document.querySelector('#order').scrollIntoView();form.elements.name.focus({preventScroll:true})}));
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(!apiBase || !/^https:\/\//i.test(apiBase) && !/^http:\/\/localhost(?::\d+)?$/i.test(apiBase)){
   statusEl.textContent='Отправка заявок ещё не подключена. Попробуйте позже.';return;
 }
 const btn=form.querySelector('button[type="submit"]'); btn.disabled=true;
 statusEl.textContent='Отправляем заявку…';
 const v=Object.fromEntries(new FormData(form));
 try{
  const response=await fetch(apiBase+'/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v),signal:AbortSignal.timeout(15000)});
  let result; try{result=await response.json()}catch{throw new Error('bad-response')}
  statusEl.textContent=typeof result.message==='string'?result.message:'Не удалось отправить заявку.';
  if(response.ok && result.ok)form.reset();
 }catch{
  statusEl.textContent='Не удалось связаться с сервером. Попробуйте позже или напишите нам в WhatsApp.';
 }finally{btn.disabled=false}
});

const menu=document.querySelector('.menu-toggle'), nav=document.querySelector('#main-nav'), mobile=matchMedia('(max-width:760px)');function syncMenu(){nav.hidden=mobile.matches;menu.setAttribute('aria-expanded','false');menu.textContent='☰'}syncMenu();mobile.addEventListener('change',syncMenu);menu.addEventListener('click',()=>{nav.hidden=!nav.hidden;menu.setAttribute('aria-expanded',String(!nav.hidden));menu.textContent=nav.hidden?'☰':'×'});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{if(mobile.matches)syncMenu()}));

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobile.matches && !nav.hidden) {
    syncMenu();
    menu.focus();
  }
});

;(()=>{const meter=document.querySelector('.scroll-meter');function progress(){const max=document.documentElement.scrollHeight-innerHeight;meter.style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,scrollY/max)):0)+')'}addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);progress();if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const items=document.querySelectorAll('.section h2,.grid article,.steps article,.feature-grid article,.inspection,.order form');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');observer.unobserve(e.target)}}),{threshold:0.08});items.forEach(el=>{el.classList.add('reveal-item');observer.observe(el)});document.body.classList.add('motion-ready')}})();

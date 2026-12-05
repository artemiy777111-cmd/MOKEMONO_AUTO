"use strict";
const http = require('node:http');
const PORT = Number(process.env.PORT || 3000);
const TOKEN = process.env.BOT_TOKEN || '';
const CHAT_ID = process.env.ADMIN_CHAT_ID || '-5281881851';
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGIN || '').split(',').map(v=>v.trim().replace(/\/$/, '')).filter(Boolean);
const MAX_BODY_BYTES = 6000;
const rate = new Map();

const fields = [
  ['name','Имя',80,true],
  ['contact','Контакт',100,true],
  ['car','Автомобиль',120,false],
  ['country','Страна',40,false],
  ['budget','Бюджет',40,false],
  ['city','Город',100,false],
  ['comment','Пожелания',1000,false]
];
const respond = (res,status,message,ok=false)=>{
 res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
 res.end(JSON.stringify({ok,message}));
};
const normalized=(v,max)=>typeof v==='string' && v.length<=max ? v.trim().replace(/[\r\n\t]+/g,' ') : null;

const server=http.createServer(async(req,res)=>{
 const origin=req.headers.origin||'';
 if(origin && ALLOWED_ORIGINS.includes(origin)){
  res.setHeader('Access-Control-Allow-Origin',origin);
  res.setHeader('Vary','Origin');
  res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
 }
 if(req.url==='/health' && req.method==='GET')return respond(res,200,'Сервис запущен.',true);
 if(req.url!=='/api/lead')return respond(res,404,'Не найдено.');
 if(!ALLOWED_ORIGINS.length)return respond(res,503,'Адрес сайта ещё не настроен.');
 if(!origin || !ALLOWED_ORIGINS.includes(origin))return respond(res,403,'Отправка с этого сайта не разрешена.');
 if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
 if(req.method!=='POST')return respond(res,405,'Метод не поддерживается.');
 if(!(req.headers['content-type']||'').toLowerCase().startsWith('application/json'))return respond(res,415,'Неверный формат заявки.');
 if(!TOKEN || !CHAT_ID)return respond(res,503,'Приём заявок пока не настроен.');

 const clientIP=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'unknown').split(',')[0].trim();
 const now=Date.now();
 const recent=(rate.get(clientIP)||[]).filter(v=>now-v<60000);
 if(recent.length>=3)return respond(res,429,'Слишком много заявок. Повторите через минуту.');
 rate.set(clientIP,[...recent,now]);
 if(rate.size>2000){for(const [k,v] of rate){if(v.every(t=>now-t>=60000))rate.delete(k)}}

 let body='';
 try{
  for await(const chunk of req){body+=chunk.toString('utf8');if(Buffer.byteLength(body,'utf8')>MAX_BODY_BYTES)return respond(res,413,'Слишком большой запрос.');}
  const data=JSON.parse(body);
  if(!data || Array.isArray(data) || typeof data!=='object')return respond(res,400,'Неверные поля формы.');
  if(data.website)return respond(res,200,'Заявка отправлена.',true); // honeypot
  if(data.consent!=='yes')return respond(res,400,'Необходимо согласие на обработку заявки.');
  const output=[];
  for(const [key,label,max,required] of fields){
   const raw=data[key]??'';
   const v=normalized(raw,max);
   if(v===null || (required && !v))return respond(res,400,'Проверьте поля формы.');
   output.push(`${label}: ${v||'—'}`);
  }
  const message='🌐 Заявка с сайта — МОКЕМОНО АВТО\n'+output.join('\n');
  if(message.length>3900)return respond(res,400,'Слишком длинная заявка.');
  const reply=await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`,{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({chat_id:CHAT_ID,text:message}),
   signal:AbortSignal.timeout(11000)
  });
  const result=await reply.json().catch(()=>({}));
  if(!reply.ok || !result.ok){console.error('Telegram send failed:',reply.status,result.error_code||'');return respond(res,502,'Не удалось отправить заявку. Попробуйте позже.');}
  return respond(res,200,'Заявка отправлена! Мы скоро свяжемся с вами.',true);
 }catch(err){console.error('Lead error:',err.message);return respond(res,502,'Ошибка отправки. Попробуйте позже.');}
});
server.listen(PORT,'0.0.0.0',()=>console.log(`Mokemono site leads listening on ${PORT}`));

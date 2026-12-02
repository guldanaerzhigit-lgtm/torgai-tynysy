import {createRemoteJWKSet,jwtVerify} from 'jose';

const jwks=createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));
const cors=(origin,env)=>({
 'Access-Control-Allow-Origin':(env.ALLOWED_ORIGINS||'').split(',').map(x=>x.trim()).includes(origin)?origin:(env.ALLOWED_ORIGINS||'https://torgai-tynysy.pages.dev').split(',')[0],
 'Access-Control-Allow-Methods':'POST,OPTIONS',
 'Access-Control-Allow-Headers':'Authorization,Content-Type',
 'Vary':'Origin'
});
const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8',...headers}});
const escapeHtml=value=>String(value||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export default {
 async fetch(request,env){
  const url=new URL(request.url),origin=request.headers.get('Origin')||'';
  const headers=cors(origin,env);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(url.pathname!=='/telegram/publish'||request.method!=='POST')return json({error:'Маршрут табылмады.'},404,headers);
  try{
   if(!env.FIREBASE_PROJECT_ID||!env.TELEGRAM_BOT_TOKEN||!env.TELEGRAM_CHANNEL)throw new Error('Worker secrets бапталмаған.');
   const token=(request.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'');
   if(!token)throw new Error('Авторизация қажет.');
   const {payload}=await jwtVerify(token,jwks,{issuer:'https://securetoken.google.com/'+env.FIREBASE_PROJECT_ID,audience:env.FIREBASE_PROJECT_ID});
   if(payload.email_verified!==true||!(payload.role==='superadmin'||payload.role==='editor'||payload.admin===true))return json({error:'Бұл әрекетке рұқсат жоқ.'},403,headers);
   const body=await request.json();
   const title=String(body.title||'').trim().slice(0,180);
   const text=String(body.body||'').trim().slice(0,2500);
   const category=String(body.category||'Жаңалық').trim().slice(0,80);
   const articleUrl=String(body.url||'').trim();
   if(!title||!text) return json({error:'Мақала тақырыбы мен мәтіні қажет.'},400,headers);
   if(body.channel&&body.channel!==env.TELEGRAM_CHANNEL)return json({error:'Telegram арнасы Worker баптауымен сәйкес емес.'},400,headers);
   const message='<b>'+escapeHtml(title)+'</b>\n\n'+(category?'<i>'+escapeHtml(category)+'</i>\n\n':'')+escapeHtml(text.slice(0,2500))+(articleUrl?'\n\n<a href="'+escapeHtml(articleUrl)+'">Толығырақ оқу</a>':'');
   const response=await fetch('https://api.telegram.org/bot'+env.TELEGRAM_BOT_TOKEN+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:env.TELEGRAM_CHANNEL,text:message,parse_mode:'HTML',disable_web_page_preview:false})});
   const result=await response.json().catch(()=>({}));
   if(!response.ok||!result.ok)return json({error:result.description||'Telegram хабарламасын жіберу мүмкін болмады.'},502,headers);
   return json({success:true,messageId:result.result?.message_id},200,headers);
  }catch(error){return json({error:error.message||'Сервер қатесі.'},400,headers)}
 }
};

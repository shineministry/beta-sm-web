const $=s=>document.querySelector(s);
const field=$('#search');
if(field){
 const groups=[...document.querySelectorAll('.directory section')];
 function filter(){
  const q=field.value.trim().toLowerCase();
  for(const g of groups){
   for(const a of g.querySelectorAll('a'))a.hidden=!(a.textContent+' '+g.querySelector('h2').textContent).toLowerCase().includes(q);
   g.hidden=!g.querySelector('a:not([hidden])');
  }
  $('#empty').hidden=groups.some(g=>!g.hidden);
 }
 field.addEventListener('input',filter);filter();
}
if($('.tools')){
 let size=history.state?.shineSize||100;
 if(size!==100)$('.reading').style.fontSize=1.18*size/100+'rem';
 for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>{
  size=Math.min(160,Math.max(85,size+Number(b.dataset.step)));
  try{history.replaceState({...history.state,shineSize:size},'')}catch{}
  $('.reading').style.fontSize=1.18*size/100+'rem';
 };
 $('#print').onclick=()=>window.print();
}
if($('#light'))$('#light').onclick=()=>{
 const on=$('#light').getAttribute('aria-pressed')!=='true';
 $('#light').setAttribute('aria-pressed',String(on));
 $('#light').textContent=on?'Extinguish candle':'Light a candle';
 $('#flame').hidden=!on;
 $('#intention').textContent=on?'Your candle is lit. May the peace of Christ be with you.':'';
};
if($('#signup'))$('#signup').onsubmit=async e=>{
 e.preventDefault();
 const form=e.currentTarget,button=form.querySelector('button'),status=$('#status');
 if(button.disabled)return;
 button.disabled=true;status.textContent='Sending your request…';
 try{
 const response=await fetch('https://script.google.com/macros/s/AKfycbyH3vvT252vE0Z5dfD6GLkKmr9-aNq2HMmzDPqOXshkBurJJkU8piFbCbPbvmO-OvW4/exec',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form))),signal:AbortSignal.timeout(20000)});
 const result=await response.text();
 if(!response.ok||/error|failed|exception|<!doctype|false/i.test(result))throw Error();
 status.textContent='Request sent. Please check your inbox.';form.reset();
 }catch{status.textContent='We could not confirm your request. Please check your inbox or contact the ministry.'}
 finally{button.disabled=false}
};
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrive');io.unobserve(e.target)}}));
 document.querySelectorAll('.card,.letter,.reading section').forEach(el=>io.observe(el));
}

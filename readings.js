(() => {
 const byId=id=>document.getElementById(id);
 const date=byId('readingDate'), content=byId('passages'), status=byId('readStatus');
 const start='2026-12-01', end='2027-12-31';
 date.min=start;
 date.max=end;
 const local=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const today=()=>local(new Date());
 const names={'first-reading':'First reading','second-reading':'Second reading','responsorial-psalm':'Responsorial psalm',gospel:'Gospel',epistle:'Epistle'};
 const cache=new Map();
 let request=0, follow=true;
 function node(tag,text){
  const n=document.createElement(tag);
  n.textContent=text;
  return n;
 }
 async function show(day){
  const current=++request;
  date.value=day;
  byId('previousDay').disabled=!day||day<=start;
  byId('nextDay').disabled=!day||day>=end;
  content.replaceChildren();
  byId('retryDay').hidden=true;
  if(!day||!date.validity.valid||date.value!==day){
   status.textContent='Choose a date between December 2026 and December 2027.';
   return;
  }
  status.textContent='Loading readings…';
  const month=day.slice(0,7);
  try{
   if(!cache.has(month)){
    const response=await fetch('/scripture-data/'+month+'.json');
    if(!response.ok)throw Error();
    cache.set(month,await response.json());
   }
   if(current!==request)return;
   const [title,season,readings]=cache.get(month)[day];
   status.textContent=new Date(day+'T12:00:00').toLocaleDateString('en-GB',{dateStyle:'full'})+' · '+season;
   content.append(node('h2',title));
   for(const [kind,citation,verses] of readings){
    const name=names[kind]||(kind.includes('psalm')?'Response ':'Reading ')+kind.split('-').pop();
    const section=document.createElement('section');
    section.append(node('h3',name),node('cite',citation));
    let para;
    verses.forEach(([num,text],i)=>{
     if(i%4===0){para=document.createElement('p');section.append(para)}
     para.append(node('sup',num),' '+text+' ');
    });
    content.append(section);
   }
  }catch{
   if(current!==request)return;
   status.textContent='The readings could not be loaded. Please check your connection.';
   byId('retryDay').hidden=false;
  }
 }
 date.onchange=()=>{follow=false;show(date.value)};
 byId('readToday').onclick=()=>{follow=true;show(today())};
 byId('retryDay').onclick=()=>show(date.value);
 for(const [id,n] of [['previousDay',-1],['nextDay',1]]){
  byId(id).onclick=()=>{
   const d=new Date(date.value+'T12:00:00');
   d.setDate(d.getDate()+n);
   follow=false;show(local(d));
  };
 }
 function rollover(){if(follow&&!document.hidden&&date.value!==today())show(today())}
 document.addEventListener('visibilitychange',rollover);
 setInterval(rollover,60000);
 const previous=history.state?.shineView?.day;
 follow=!previous||previous===today();
 show(previous||today()).then(()=>document.dispatchEvent(new Event('shine-readings-ready')));
})();

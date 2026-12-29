(()=>{
 const el=id=>document.getElementById(id);
 const base='projects/prayer-candle-26/databases/(default)/documents';
 const endpoint='https://firestore.googleapis.com/v1/'+base;
 const collection=base+'/prayers/';
 const form=el('candleForm'), submit=form.querySelector('button');
 const grid=el('candleGrid'),status=el('wallStatus'),older=el('older');
 const refresh=el('reloadWall'),result=el('result');
 let token='',busy=false,posting=false,previous=null;
 const cards=new Map();
 const text=(tag,value)=>{
  const node=document.createElement(tag);
  node.textContent=value;
  return node;
 };
 async function request(path,data){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  try{
   const options={signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'};
   if(data)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
   const response=await fetch(endpoint+path,options);
   if(!response.ok)throw Error('Request declined');
   return await response.json();
  }finally{clearTimeout(timer)}
 }
 function countLabel(n){return n===1?'1 person prayed':n+' prayers offered'}
 function card(doc){
  const data=doc.fields;
  const message=data.intention.stringValue.trim();
  const author=data.name?.stringValue?.trim()||'Anonymous';
  const box=document.createElement('article');
  const icon=text('span','');icon.className='little-candle';icon.setAttribute('aria-hidden','true');
  const body=text('p',message.length>80?message.slice(0,80)+'…':message);
  box.append(icon,text('h4',author),body);
  let n=Number(data.prayers?.integerValue??data.prayers?.doubleValue)||0;
  const count=text('small',countLabel(n)),pray=text('button','Pray');
  const note=text('small','');note.setAttribute('role','status');
  pray.type='button';pray.className='action';pray.setAttribute('aria-label','Pray for '+author);
  pray.onclick=async()=>{
   if(pray.disabled)return;
   pray.disabled=true;note.textContent='Saving…';
   try{
    // One atomic increment, even when two people respond at the same time.
    const response=await request(':commit',{writes:[{currentDocument:{exists:true},
     transform:{document:doc.name,fieldTransforms:[{fieldPath:'prayers',increment:{integerValue:'1'}}]}}]});
    const updated=response.writeResults?.[0]?.transformResults?.[0];
    if(!updated)throw Error();
    n=Number(updated.integerValue??updated.doubleValue) || n+1;
    count.textContent=countLabel(n);
    note.textContent='Thank you for praying.';
    pray.textContent='Prayed';
   }catch{note.textContent='We could not confirm the count. Refresh before trying again.'}
  };
  box.append(count,pray,note);
  return box;
 }
 function syncControls(){
  older.disabled=refresh.disabled=busy||posting;
  submit.disabled=busy||posting;
 }
 async function load(append=false){
  if(busy||posting)return;
  busy=true;syncControls();
  status.textContent='Loading candles…';
  try{
   const params=new URLSearchParams({pageSize:'18',orderBy:'timestamp desc'});
   if(append&&token)params.set('pageToken',token);
   const batch=await request('/prayers?'+params);
   const docs=(batch.documents||[]).filter(doc=>typeof doc.name==='string'&&doc.name.startsWith(collection)&&
    /^[A-Za-z0-9_-]+$/.test(doc.name.slice(collection.length))&&doc.fields?.intention?.stringValue?.trim());
   if(!append){cards.clear();grid.replaceChildren()}
   let first;
   for(const doc of docs){
    if(cards.has(doc.name))continue;
    const node=card(doc);grid.append(node);cards.set(doc.name,node);first??=node;
   }
   token=batch.nextPageToken||'';
   older.hidden=!token;
   status.textContent=cards.size?'':'No candles to display yet.';
   if(append&&first){first.tabIndex=-1;first.focus()}
  }catch{
   status.textContent='The wall could not be updated. Try Refresh or visit the original candle wall below.';
  }finally{busy=false;syncControls()}
 }
 el('openWall').onclick=()=>{
  el('openWall').hidden=true;
  el('openWall').setAttribute('aria-expanded','true');
  el('wallPanel').hidden=false;
  el('wallPanel').tabIndex=-1;el('wallPanel').focus({preventScroll:true});
  load();
 };
 refresh.onclick=()=>load();
 older.onclick=()=>load(true);
 form.onsubmit=async event=>{
  event.preventDefault();
  if(posting||busy||!el('publicOkay').checked)return;
  const intention=el('candlePrayer').value.trim(),name=el('candleName').value.trim()||'Anonymous';
  if(!intention){result.textContent='Please enter your prayer intention.';el('candlePrayer').focus();return}
  // Keep the same document ID if a response was lost. No form data goes into browser storage.
  if(!previous||previous.name!==name||previous.intention!==intention)
   previous={name,intention,id:crypto.randomUUID()};
  posting=true;syncControls();result.textContent='Lighting your candle…';
  const inputs=form.querySelectorAll('input,textarea');
  inputs.forEach(input=>input.disabled=true);
  try{
   const fields={name:{stringValue:name},intention:{stringValue:intention},prayers:{integerValue:'0'},timestamp:{integerValue:String(Date.now())}};
   const saved=await request('/prayers?documentId='+previous.id,{fields});
   if(saved.name!==collection+previous.id)throw Error();
   form.reset();previous=null;
   result.textContent='Your candle is lit. Your intention is now on the community wall.';
  }catch{
   result.textContent='We could not confirm your candle. Refresh the wall before trying again. Your text is still here.';
  }finally{posting=false;inputs.forEach(input=>input.disabled=false);syncControls()}
  if(!previous)load();
 };
 window.addEventListener('pagehide',()=>{form.reset();previous=null;result.textContent=''});
})();

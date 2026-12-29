// Local civil days, with UTC arithmetic to avoid daylight-saving shifts.
(()=>{
 const root=document.documentElement;
 const day=(y,m,d)=>Date.UTC(y,m-1,d)/86400000;
 const weekday=n=>new Date(n*86400000).getUTCDay();
 function easter(y){
  // Gregorian computus (Meeus/Jones/Butcher).
  const f=Math.floor,a=y%19,b=f(y/100),c=y%100;
  const h=(19*a+b-f(b/4)-f((b-f((b+8)/25)+1)/3)+15)%30;
  const l=(32+2*(b%4)+2*f(c/4)-h-c%4)%7;
  const p=h+l-7*f((a+11*h+22*l)/451)+114;
  return day(y,f(p/31),p%31+1);
 }
 function theme(key,entry){
  const [y,m,d]=key.split('-').map(Number),n=day(y,m,d),delta=n-easter(y);
  const dec3=day(y,12,3),start=dec3-weekday(dec3);
  const advent=n>=start&&n<day(y,12,25)?1+Math.floor((n-start)/7):0;
  const [name='',rank='',season='']=entry||[];
  const result=(tone,art,title)=>({tone,art,title,advent});
  const gold=(title,art='star')=>result('gold',art,title);
  const fixed=key.slice(5);
  if(fixed==='01-01')return gold('Mary, Mother of God · New Year '+y);
  if(fixed==='12-25')return gold('The Nativity of the Lord');
  if(delta===-46)return result('violet','cross','Ash Wednesday');
  if(delta===-7)return result('red','palm','Palm Sunday');
  if(delta===-3)return gold('Holy Thursday','cross');
  if(delta===-2)return result('passion','cross','Good Friday');
  if(delta===-1)return result('vigil','cross','Holy Saturday');
  if(delta< -3&&delta> -7)return result('violet','cross','Holy Week');
  if(delta===0)return gold('Easter Sunday','dawn');
  if(delta===49)return result('red','fire','Pentecost Sunday');
  if(delta===-21)return result('rose','cross','Laetare Sunday');
  if(n===start+14)return result('rose','wreath','Gaudete Sunday');
  if(!entry){
   if(delta===56)return gold('The Most Holy Trinity');
   if(delta===60)return gold('The Most Holy Body and Blood of Christ');
   if(delta===68)return gold('The Most Sacred Heart of Jesus');
   if(n===start-7)return gold('Christ the King');
   if(fixed==='08-15')return gold('The Assumption of Mary','lily');
   if(fixed==='11-01')return gold('All Saints');
   if(fixed==='11-02')return result('violet','cross','All Souls’ Day');
   if(n===day(y,12,8)+(weekday(day(y,12,8))===0?1:0))return gold('The Immaculate Conception','lily');
  }
  if(rank==='Solemnity'||rank==='Feast'||rank==='Memorial'){
   if(/All Souls/i.test(name))return result('violet','cross','All Souls’ Day');
   if(/martyr|Peter and Paul|Exaltation of the Holy Cross|Stigmata|Passion of Saint John/i.test(name)||
      (/apostle|evangelist/i.test(name)&&!['01-25','02-22','12-27'].includes(fixed)))return result('red','cross',name);
   if(rank==='Memorial'&&advent)return result('gold','wreath',name);
   return gold(name,/Mary|Our Lady/.test(name)?'lily':delta>0&&delta<49?'dawn':'star');
  }
  if(advent)return result('violet','wreath','Advent · Week '+advent);
  if(delta>=-46&&delta<0)return result('violet','cross','Lent');
  if(delta>0&&delta<49)return gold('Easter Time','dawn');
  if(season==='Christmas Time'||m===12&&d>=25||!entry&&m===1&&n<=day(y,1,7)+(7-weekday(day(y,1,7)))%7)return gold('Christmas Time');
  if(m===5||m===10)return result('green','lily',m===5?'May · Month of Mary':'October · Month of the Rosary');
  return result('green','branch','Ordinary Time');
 }
 const branch='<path d="M25 51Q52 42 70 9M36 46Q22 45 21 29Q36 30 36 46ZM49 37Q35 33 39 17Q52 23 49 37ZM54 32Q67 24 79 31Q68 44 54 32ZM41 45Q57 39 66 51Q50 58 41 45ZM61 22Q60 8 76 5Q75 20 61 22Z"/>';
 const cross='<path d="M48 6V55M32 22H64" stroke-width="3"/>';
 const art={
  cross,branch,palm:branch,
  star:'<g class="celestial"><path d="M48 2L52 25L73 29L52 33L48 60L44 33L23 29L44 25Z" fill="currentColor"/><path d="M32 12L40 21M56 37L64 46M32 46L40 37M56 21L64 12"/></g><path d="M11 19h8m-4-4v8m62 19h8m-4-4v8"/>',
  dawn:'<g class="sunrise"><path d="M26 44A22 22 0 0 1 70 44" fill="currentColor" fill-opacity=".23"/><path d="M48 4V15M29 9L34 18M67 9L62 18M15 22L24 28M81 22L72 28M48 26V43M41 32H55"/></g><path d="M6 44H90M19 50H77M30 56H66"/>',
  lily:'<path d="M48 58V31M48 39Q27 28 48 4Q69 28 48 39ZM48 39Q25 37 19 14Q37 17 48 39ZM48 39Q71 37 77 14Q59 17 48 39ZM48 55Q24 54 21 41Q40 41 48 55ZM48 55Q72 54 75 41Q56 41 48 55Z"/>',
  fire:[-1,0,1].map(i=>'<g transform="translate('+(48+i*23)+' 53) scale('+(i ? .64 : 1)+')"><path class="ember" fill="currentColor" d="M0 0C-17 -5 -18 -18 -9 -30Q-10 -19 -5 -19Q-10 -33 4 -49C1 -30 20 -23 12 -9Q8 -2 0 0Z"/></g>').join('')
 };
 function wreath(count){
  let s='<ellipse cx="48" cy="48" rx="43" ry="10" stroke="#326148" stroke-width="6"/>';
  for(let i=0;i<4;i++){
   const x=21+18*i;
   s+='<rect x="'+(x-5)+'" y="21" width="10" height="27" rx="2" fill="'+(i===2?'#ca6286':'#73528a')+'" stroke="none"/><path d="M'+x+' 21v-4"/>';
   if(i<count)s+='<g transform="translate('+x+' 17)"><path class="ember" d="M0 0Q-8 -3 1 -14Q8 -3 0 0" fill="#ffbc46" stroke="#af691f"/></g>';
  }
  return s+'<path d="M7 48Q48 65 89 48" stroke="#326148" stroke-width="5"/>';
 }
 const stamp=document.createElement('div');
 stamp.className='season-stamp';
 const host=document.querySelector('.occasion')||document.querySelector('footer .wrap');
 if(!host)return;
 host.prepend(stamp);
 let calendar={},last='';
 function show(){
  const now=new Date();
  const key=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
  const current=theme(key,calendar[key]);
  const signature=key+current.title;
  if(last===signature)return;
  last=signature;
  root.dataset.tone=current.tone;
  root.dataset.season=current.art;
  stamp.innerHTML='<svg viewBox="0 0 96 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(current.advent?wreath(current.advent):art[current.art])+'</svg>';
  const label=document.createElement('span');
  const [name,rank]=calendar[key]||[];
  const inHome=host.classList.contains('occasion');
  const prayers={fire:'Come, Holy Spirit',dawn:'Alleluia! Christ is risen',lily:'Holy Mary, pray for us',cross:'Lord, have mercy',star:'Glory to God in the highest'};
  label.textContent=current.title;
  if(inHome&&name===current.title){
   label.textContent=current.advent?'Advent · Week '+current.advent:prayers[current.art]||current.title;
  }
  const month=now.getMonth()+1;
  if((month===5||month===10)&&!['Solemnity','Feast'].includes(rank)&&current.art!=='fire'){
   const devotion=month===5?'May · Month of Mary':'October · Month of the Rosary';
   if(current.title!==devotion){
    const small=document.createElement('small');
    small.textContent=devotion;
    label.append(small);
   }
   if(current.art==='branch'||current.art==='star')stamp.querySelector('svg').innerHTML=art.lily;
  }
  stamp.append(label);
 }
 show();
 fetch('/saints-calendar.json?v=18',{credentials:'omit'}).then(r=>r.ok?r.json():{}).then(data=>{calendar=data||{};show()}).catch(()=>{});
 setInterval(show,60000);
 window.addEventListener('pageshow',show);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)show()});
})();

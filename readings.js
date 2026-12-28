(() => {
 const byId=id=>document.getElementById(id);
 const date=byId('readingDate'), content=byId('passages'), status=byId('readStatus');
 const start='2026-12-01', bundled='2027-12-31';
 const remote='https://raw.githubusercontent.com/shineministry/beta-sm-web/ministry-readings/';
 let end=bundled,checked='',checking,retryAt=0;
 function checkRange(){
  if(checking)return checking;
  checking=(async()=>{
   retryAt=Date.now()+30*60000;
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
   try{
    const response=await fetch(remote+'range.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
    if(!response.ok)return;
    const data=await response.json();
    if(typeof data.end!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(data.end)||data.end<end||local(new Date(data.end+'T12:00:00'))!==data.end)return;
    end=data.end;
    date.max=end;
    checked=today();
    byId('nextDay').disabled=!date.value||date.value>=end;
   }catch{}finally{clearTimeout(timer);checking=null}
  })();
  return checking;
 }
 date.min=start;
 date.max=end;
 const local=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const today=()=>local(new Date());
 const names={'first-reading':'First reading','second-reading':'Second reading','responsorial-psalm':'Responsorial psalm',gospel:'Gospel',epistle:'Epistle'};
 const menu=byId('prayerPages'),wide=matchMedia('(min-width: 860px)');
 const layout=()=>menu.open=wide.matches;
 layout();
 wide.addEventListener?.('change',layout);
 const toggle=byId('verseToggle'),links=byId('massIndex');
 toggle.onclick=()=>toggle.setAttribute('aria-pressed',String(content.classList.toggle('numbered')));
 const cache=new Map();
 let request=0, follow=true;
 function node(tag,text){
  const n=document.createElement(tag);
  n.textContent=text;
  return n;
 }
 // Devotional responses use the psalm or canticle and, where needed, the celebration.
 const refrains={
  "1": "Blessed are those who hope in the Lord.",
  "2": "You are my Son. Today I have begotten you.",
  "3": "Lord, rise up and save me.",
  "4": "Lord, let the light of your face shine upon us.",
  "7": "Lord my God, in you I take refuge.",
  "8": "Lord, our Lord, how glorious is your name throughout the earth!",
  "9": "I will praise you, Lord, with all my heart.",
  "11": "The upright shall see the face of the Lord.",
  "13": "I trust in your mercy, Lord.",
  "15": "Lord, who may dwell in your holy tent?",
  "16": "Keep me safe, O God, for in you I take refuge.",
  "17": "When I awake, Lord, I shall see your face.",
  "18": "I love you, Lord, my strength.",
  "19": "Lord, your words are spirit and life.",
  "21": "The king rejoices in your strength, O Lord.",
  "22": "I will praise you, Lord, in the great assembly.",
  "23": "The Lord is my shepherd. I shall not want.",
  "24": "Lord, we long to see your face.",
  "25": "Teach me your paths, O Lord.",
  "27": "The Lord is my light and my salvation.",
  "28": "Blessed be the Lord, who hears my prayer.",
  "29": "The Lord blesses his people with peace.",
  "30": "I praise you, Lord, for you have raised me up.",
  "31": "Lord, be my rock of refuge.",
  "32": "You are my shelter, Lord. You surround me with songs of deliverance.",
  "33": "Lord, let your mercy rest on us as we put our trust in you.",
  "34": "Taste and see that the Lord is good.",
  "37": "Trust in the Lord and do good.",
  "40": "Here I am, Lord. I come to do your will.",
  "42": "My soul thirsts for God, the living God.",
  "43": "Send out your light and your truth, O Lord.",
  "45": "The queen stands at your right hand, clothed in gold.",
  "46": "The Lord of hosts is with us. The God of Jacob is our stronghold.",
  "47": "God ascends amid shouts of joy and the sound of trumpets.",
  "48": "Great is the Lord in the city of our God.",
  "49": "Blessed are the poor in spirit. The kingdom of heaven is theirs.",
  "50": "To those who walk uprightly I will show the salvation of God.",
  "51": "Have mercy on us, O God, in your faithful love.",
  "52": "I trust in the mercy of God for ever.",
  "54": "The Lord sustains my life.",
  "57": "I will give you thanks among the nations, Lord.",
  "62": "In God alone my soul finds rest.",
  "63": "My soul thirsts for you, O Lord my God.",
  "66": "Let all the earth cry out to God with joy.",
  "67": "Let all the nations praise you, O God.",
  "68": "Sing to God, all kingdoms of the earth.",
  "69": "Lord, in your great love, answer me.",
  "71": "My lips will proclaim your saving help, Lord.",
  "72": "Justice shall flourish in his days, and peace until the moon is no more.",
  "78": "Do not forget the works of the Lord.",
  "79": "For the glory of your name, deliver us, O Lord.",
  "80": "Lord, restore us. Let your face shine on us and we shall be saved.",
  "81": "If only my people would listen to my voice!",
  "82": "Rise up, O God, and judge the earth.",
  "84": "How lovely is your dwelling place, Lord of hosts!",
  "85": "Show us your mercy, Lord, and grant us your salvation.",
  "86": "Teach me your way, O Lord, that I may walk in your truth.",
  "87": "Glorious things are said of you, O city of God.",
  "89": "I will sing of the Lord’s faithful love for ever.",
  "90": "Lord, you have been our refuge from generation to generation.",
  "91": "My God, in you I trust.",
  "92": "It is good to give thanks to the Lord.",
  "93": "The Lord is king, clothed in majesty.",
  "94": "The Lord will never abandon his people.",
  "95": "If today you hear his voice, do not harden your hearts.",
  "96": "Proclaim the Lord’s glory among all nations.",
  "97": "The Lord reigns. Let the earth rejoice!",
  "98": "All the ends of the earth have seen the salvation of our God.",
  "99": "Holy is the Lord our God.",
  "100": "We are his people, the flock he shepherds.",
  "102": "Lord, hear my prayer and let my cry come to you.",
  "103": "The Lord is compassionate and merciful.",
  "104": "Bless the Lord, O my soul!",
  "105": "The Lord remembers his covenant for ever.",
  "106": "Remember us, O Lord, in your love for your people.",
  "107": "Give thanks to the Lord, for his love endures for ever.",
  "110": "You are a priest for ever in the order of Melchizedek.",
  "111": "Great are the works of the Lord.",
  "112": "Blessed are those who fear the Lord.",
  "113": "Praise the name of the Lord for ever.",
  "114": "Tremble, O earth, before the Lord.",
  "115": "Give glory to your name, O Lord.",
  "116": "I will walk before the Lord in the land of the living.",
  "117": "Go out to all the world and proclaim the good news.",
  "118": "Give thanks to the Lord, for he is good. His love endures for ever.",
  "119": "Lord, teach me your ways.",
  "122": "Let us go rejoicing to the house of the Lord.",
  "123": "Our eyes look to the Lord until he shows us mercy.",
  "124": "Our help is in the name of the Lord.",
  "126": "The Lord has done great things for us. We are filled with joy.",
  "128": "Blessed are those who fear the Lord and walk in his ways.",
  "130": "With the Lord there is mercy and abundant redemption.",
  "136": "His faithful love endures for ever.",
  "137": "Let my tongue fall silent if I ever forget you, Jerusalem.",
  "138": "Lord, on the day I called, you answered me.",
  "139": "Lord, you have searched me and you know me.",
  "145": "I will praise your name for ever, my king and my God.",
  "146": "Praise the Lord, O my soul!",
  "147": "Praise the Lord, Jerusalem!",
  "148": "Heaven and earth are full of your glory.",
  "149": "The Lord delights in his people.",
  "150": "Let everything that breathes praise the Lord!",
  "1 Chronicles 29": "We praise your glorious name, O Lord.",
  "1 Samuel 2": "My heart exults in the Lord, my Saviour.",
  "Dan 3": "Glory and praise to you for ever!",
  "Exod 15": "Let us sing to the Lord, for he has triumphed gloriously.",
  "Isa 12": "With joy you will draw water from the springs of salvation.",
  "Jer 31": "The Lord will guard us as a shepherd guards his flock.",
  "Jonah 2": "You have brought my life up from the depths, O Lord.",
  "Luke 1": "My spirit rejoices in God my Saviour.",
  "Tobit 13": "Blessed be God, who lives for ever."
};
 function refrain(day,citation){
  const key=citation.split(':')[0].replace(/^Ps /,'');
  const md=day.slice(5);
  if(key==='19' && citation.startsWith('Ps 19:2'))return 'Their message goes out through all the earth.';
  if(key==='147' && citation.startsWith('Ps 147:1-'))return 'Praise the Lord, who heals the brokenhearted.';
  if(key==='98' && md==='12-08')return 'Sing a new song to the Lord, for he has done wonders.';
  if(key==='25' && md==='12-23')return 'Lift up your heads, for your redemption draws near.';
  if(key==='96' && md.startsWith('12-'))return 'Let the heavens rejoice and the earth be glad!';
  if(key==='72' && md.startsWith('01-'))return 'Lord, every nation on earth shall worship you.';
  if(key==='23' && md.startsWith('12-'))return 'I shall dwell in the house of the Lord all my days.';
  if(key==='31' && ['12-26','03-26','04-13'].includes(md))return 'Into your hands, O Lord, I commend my spirit.';
  if(key==='104' && day!=='2027-02-08')return 'Lord, send forth your Spirit and renew the face of the earth.';
  if(key==='118' && ['04-02','04-18'].includes(md))return 'The stone rejected by the builders has become the cornerstone.';
  if(key==='118' && ['03-27','03-28'].includes(md))return 'This is the day the Lord has made. Let us rejoice and be glad!';
  if(key==='Luke 1' && citation.startsWith('Luke 1:69'))return 'Blessed be the Lord, the God of Israel, who has visited his people.';
  return ({
   '2026-12-20':'For ever I will sing of the goodness of the Lord.',
   '2027-01-01':'May God bless us in his mercy.',
   '2027-02-14':'Your ways, O Lord, are love and truth for those who keep your covenant.',
   '2027-03-14':'Create a clean heart in me, O God.',
   '2027-03-19':'The son of David will live for ever.',
   '2027-03-21':'My God, my God, why have you forsaken me?',
   '2027-03-25':'Our cup of blessing is a sharing in the blood of Christ.',
   '2027-05-27':'I will raise the cup of salvation and call on the name of the Lord.',
   '2027-06-24':'I praise you, Lord, for I am wonderfully made.',
   '2027-11-28':'To you, O Lord, I lift up my soul.'
  })[day]||refrains[key];
 }
 // Each comma separates stanzas. Shared partial verses appear only once in
 // our whole-verse edition. Count in citation order to allow alternate numbering.
 function stanzaEnds(citation,count){
  const seen=new Set(),ends=new Set([count]);
  let chapter=citation.split(':')[0];
  for(let group of citation.slice(citation.indexOf(':')+1).split(/[,;]/)){
   if(group.includes(':'))[chapter,group]=group.split(':');
   for(const part of group.split(' and ')){
    const nums=part.match(/\d+/g)?.map(Number);
    if(nums)for(let i=nums[0];i<=nums[nums.length-1];i++)seen.add(chapter+':'+i);
   }
   ends.add(seen.size);
  }
  if(seen.size<count && count>2)ends.delete(seen.size);
  return ends;
 }
 function response(text){
  const p=node('p','');
  p.className='response';
  const mark=node('span','℟.');
  mark.setAttribute('aria-label','Response');
  p.append(mark,text);
  return p;
 }
 async function show(day){
  const current=++request;
  date.value=day;
  byId('previousDay').disabled=!day||day<=start;
  byId('nextDay').disabled=!day||day>=end;
  content.replaceChildren();
  links.replaceChildren();
  byId('celebration').textContent='';
  byId('massSeason').textContent='';
  byId('retryDay').hidden=true;
  if(!day||!date.validity.valid||date.value!==day){
   status.textContent='Readings are available from 1 December 2026 through '+new Date(end+'T12:00:00').toLocaleDateString('en-GB',{dateStyle:'long'})+'.';
   byId('retryDay').hidden=false;
   return;
  }
  status.textContent='Loading readings…';
  const month=day.slice(0,7);
  try{
   if(!cache.has(month)){
    const base=day>bundled?remote:'/scripture-data/';
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),15000);
    let entries;
    try{
     const response=await fetch(base+month+'.json',{cache:'no-cache',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
     if(!response.ok)throw Error();
     entries=await response.json();
    }finally{clearTimeout(timeout)}
    if(!Array.isArray(entries[day]))throw Error();
    cache.set(month,entries);
   }
   if(current!==request)return;
   const [title,season,readings]=cache.get(month)[day];
   status.textContent=new Date(day+'T12:00:00').toLocaleDateString('en-GB',{dateStyle:'full'});
   byId('celebration').textContent=title;
   byId('massSeason').textContent=season+' · General Roman Calendar';
   for(const [kind,citation,verses] of readings){
    const name=names[kind]||(kind.includes('psalm')?'Response ':'Reading ')+kind.split('-').pop();
    const section=document.createElement('section');
    section.id='mass-'+kind;
    section.tabIndex=-1;
    const jump=node('a',name);
    jump.href='#'+section.id;
    links.append(jump);
    const heading=node('h2',name);
    heading.append(node('cite',citation));
    section.append(heading);
    const psalm=kind.includes('psalm');
    section.classList.toggle('psalm',psalm);
    const answer=psalm&&refrain(day,citation);
    const ends=answer&&stanzaEnds(citation,verses.length);
    if(answer){
     const label=node('small','Shine Ministry · Devotional response');
     label.className='response-label';
     section.append(label,response(answer));
    }
    let para;
    verses.forEach(([num,text],i)=>{
     if(psalm||i%4===0){para=document.createElement('p');section.append(para)}
     para.append(node('sup',num),' '+text+' ');
     if(answer&&ends.has(i+1))section.append(response(answer));
    });
    content.append(section);
   }
   if(current===1&&location.hash.startsWith('#mass-')&&!history.state?.shineView){
    byId(location.hash.slice(1))?.scrollIntoView();
   }
  }catch{
   if(current!==request)return;
   cache.delete(month);
   content.replaceChildren();links.replaceChildren();
   status.textContent='The readings could not be loaded. Please check your connection.';
   byId('retryDay').hidden=false;
  }
 }
 date.onchange=()=>{follow=!date.value||date.value===today();show(date.value||today())};
 byId('readToday').onclick=()=>{follow=true;show(today())};
 byId('retryDay').onclick=async()=>{await checkRange();show(date.value||today())};
 for(const [id,n] of [['previousDay',-1],['nextDay',1]]){
  byId(id).onclick=()=>{
   const d=new Date(date.value+'T12:00:00');
   d.setDate(d.getDate()+n);
   follow=false;show(local(d));
  };
 }
 async function rollover(){
  if(document.hidden)return;
  if(checked!==today()&&Date.now()>=retryAt)await checkRange();
  if(follow&&(date.value!==today()||(!content.firstChild&&today()<=end)))show(today());
 }
 document.addEventListener('visibilitychange',rollover);
 setInterval(rollover,60000);
 const previous=history.state?.shineView?.day;
 follow=!previous||previous===today();
 const first=previous||today();
 const range=checkRange();
 const initial=first>bundled?range.then(()=>show(first)):show(first);
 initial.then(()=>document.dispatchEvent(new Event('shine-readings-ready')));
 window.addEventListener('online',()=>{checked='';retryAt=0;rollover()});
})();

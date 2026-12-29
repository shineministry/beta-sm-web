(() => {
 const lines=[["In creation", "Romans 1:20"], ["In prayer", "Jeremiah 29:12"], ["In worship", "Psalm 22:3"], ["In silence", "Psalm 46:10"], ["Through the Word", "Hebrews 4:12"], ["In fasting", "Joel 2:12"], ["Through the Holy Spirit", "John 16:13"], ["In trials and tribulations", "James 1:2–3"], ["In healing", "Exodus 15:26"], ["In dreams", "Genesis 28:12–13"], ["In nature", "Psalm 19:1"], ["In the Church", "Matthew 18:20"], ["In community", "Acts of the Apostles 2:42"], ["In service", "Matthew 25:40"], ["Through His promises", "2 Corinthians 1:20"], ["In repentance", "Isaiah 1:18"], ["In obedience", "Deuteronomy 28:1"], ["In the sacraments", "Luke 22:19"], ["In sacrifice", "Romans 12:1"], ["In the breakthrough", "2 Samuel 5:20"]];
 const byId=id=>document.getElementById(id);
 const play=byId('versePlay'),next=byId('verseNext'),phrase=byId('phrase');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const root=document.documentElement;
 let i=0, timer,paused=false;
 const counter=document.createElement('span');
 counter.className='verse-count';counter.setAttribute('aria-hidden','true');
 function still(){return motion.matches||root.classList.contains('use-still')}
 function display(animate){
  clearTimeout(timer);
  const [line,ref]=lines[i];
  counter.textContent=' · '+(i+1)+' / '+lines.length;
  byId('citation').replaceChildren(ref,counter);
  byId('verseText').textContent=line+' · '+ref;
  play.hidden=still();
  play.textContent=paused?'Play':'Pause';
  const moving=animate&&!paused&&!still()&&!document.hidden;
  let n=moving?1:line.length;
  function tick(){
   phrase.textContent=line.slice(0,n);
   phrase.classList.toggle('writing',n<line.length);
   if(still()||paused||document.hidden||document.querySelector('.shine-welcome'))return;
   if(n<line.length){n++;timer=setTimeout(tick,58)}
   else timer=setTimeout(()=>{i=(i+1)%lines.length;display(true)},4600);
  }
  tick();
 }
 next.hidden=false;
 next.onclick=()=>{i=(i+1)%lines.length;display(false)};
 play.onclick=()=>{paused=!paused;display(false)};
 motion.addEventListener('change',()=>display(false));
 document.addEventListener('visibilitychange',()=>display(false));
 let previous=still();
 new MutationObserver(()=>{if(previous!==still()){previous=still();display(false)}}).observe(root,{attributes:true,attributeFilter:['class']});
 const greeting=document.querySelector('.shine-welcome');
 if(greeting){
  display(false);
  clearTimeout(timer);
  const observer=new MutationObserver(()=>{
   if(!greeting.isConnected){observer.disconnect();display(true)}
  });
  observer.observe(document.body,{childList:true});
 }else display(true);
})();

(()=>{
const en=document.documentElement.lang==='en';
const f=document.querySelectorAll('.filters button');
f.forEach(b=>b.onclick=()=>{f.forEach(t=>t.setAttribute('aria-pressed',String(b===t)));document.querySelectorAll('.staffrow').forEach(item=>item.hidden=!item.dataset.version.includes(b.dataset.v));});
if(!document.querySelector('#stage-data'))return;

const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
let current=0;
const slides=all('.slide img');
function picture(t){current=(current+t+slides.length)%slides.length;slides.forEach((el,i)=>{el.classList.toggle('on',current===i);el.setAttribute('aria-hidden',String(i!==current))});$('.counter').textContent='0'+(current+1)+' / 03'}
$('#prev').onclick=()=>picture(-1);$('#next').onclick=()=>picture(1);
const {stories,lines}=JSON.parse($("#stage-data").textContent);
function choose(els,callback){els.forEach((btn,i)=>btn.addEventListener('click',()=>{els.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));callback(i)}))}
choose(all('.role'),i=>{let t=stories[i];['#number','#scene','#body','#act'].forEach((id,j)=>$(id).textContent=t[j]);$('#act').href=t[4];$('#card').href=t[5];$('#card').textContent=t[6]});

let room=0, muted=false, context, mix, bag=[], last=-1;
choose(all('.rooms button'),i=>{room=i});
$('#sound').onclick=()=>{muted=!muted;$('#sound').setAttribute('aria-pressed',String(!muted));$('#sound').title=muted?(en?'Enable sound':'Включить звук'):(en?'Mute':'Выключить звук');if(muted&&mix)mix.disconnect()};
async function metal(){
 if(muted)return;
 try{
 context??=new (window.AudioContext||window.webkitAudioContext)();let c=context;
 if(c.state!=='running')await c.resume();if(muted)return;
 if(mix)mix.disconnect();mix=c.createGain();mix.gain.value=.36;mix.connect(c.destination);
 const echoes=[[[0,1],[.064,.25],[.142,.14]],[[0,1],[.013,.16]],[[0,1],[.102,.40],[.222,.23],[.354,.15],[.488,.10]]][room];
 const duration=[2.6,.48,3.8][room], gain=[.30,.26,.23][room], start=c.currentTime+.01;
 for(const [delay,level] of echoes){
  const at=start+delay;
  const b=c.createBuffer(1,Math.floor(c.sampleRate*.055),c.sampleRate),a=b.getChannelData(0);
  for(let j=0;j<a.length;j++)a[j]=(Math.random()*2-1)*Math.pow(1-j/a.length,5)*level*.42;
  const n=c.createBufferSource(),f=c.createBiquadFilter();n.buffer=b;f.frequency.value=740;n.connect(f);f.connect(mix);n.start(at);
  [119,237,411,652,992,1573,2621].forEach((freq,j)=>{
   const osc=c.createOscillator(),env=c.createGain(),length=duration/(1+j*.4);
   osc.frequency.value=freq;env.gain.setValueAtTime(.0001,at);env.gain.linearRampToValueAtTime(gain*level*[1,.61,.52,.45,.32,.18,.1][j]*(room===1&&j>1?.21:1),at+.007);env.gain.exponentialRampToValueAtTime(.0001,at+length);osc.connect(env);env.connect(mix);osc.start(at);osc.stop(at+length+.01)
  });
 }
 }catch(e){$('#hint').textContent=en?'Audio unavailable. Lines will still appear.':'В этом браузере звук недоступен. Реплики на Луне можно менять без звука.'}
}
$('#hit').onclick=()=>{
 if(!bag.length){bag=lines.map((_,i)=>i);for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}if(bag.at(-1)===last)bag.reverse()}
 last=bag.pop();const [line,by]=lines[last];
 const d=$('.disc');d.classList.remove('struck');void d.offsetWidth;d.classList.add('struck');
 $('.disc blockquote').textContent=en?'“'+line+'”':'«'+(line.endsWith('...')?line.slice(0,-3)+'…':line.replace(/\.$/,''))+'»';$('.disc span').textContent=by;metal()
};

let down=null;
$('.slide').addEventListener('touchstart',e=>{down=e.touches[0]},{passive:true});
$('.slide').addEventListener('touchend',e=>{if(!down)return;const t=e.changedTouches[0],dx=t.clientX-down.clientX;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(t.clientY-down.clientY))picture(dx<0?1:-1);down=null},{passive:true});
const dialog=$('#main-dialog'),movie=dialog.querySelector('video');
$('#promo').onclick=e=>{if(!dialog.showModal)return;e.preventDefault();dialog.showModal();movie.src=$('#promo').href;movie.play().catch(()=>{})};
dialog.querySelector('button').onclick=()=>dialog.close();
dialog.onclose=()=>movie.pause();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
})();

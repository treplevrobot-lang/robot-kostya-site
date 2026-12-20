(() => {
  const button=document.querySelector('#afisha .notify-cta');
  if(button) {
    const row=button.previousElementSibling, en=document.documentElement.lang==='en';
    fetch('https://robot-kostya-teatr.devotedsnipe8.chatgpt.site/api/requests/showtime',{credentials:'omit',referrerPolicy:'no-referrer'})
      .then(r=>r.ok?r.json():null).then(data=>{
        if(!row?.hasAttribute('data-next')||!data?.start)return;
        const [d,time]=data.start.split('T');
        if(d<new Date(Date.now()+10800000).toISOString().slice(0,10))return;
        row.textContent=new Date(d+'T12:00:00Z').toLocaleDateString(en?'en-GB':'ru-RU',{dateStyle:'long',timeZone:'UTC'})+(time?' · '+time+(en?' Moscow time':' по Москве'):(en?' · time to be announced':' · время уточняется'));
      }).catch(()=>{});
  }
  if (navigator.doNotTrack==='1'||navigator.globalPrivacyControl||window.top!==self) return;
  const url='https://robot-kostya-teatr.devotedsnipe8.chatgpt.site/api/requests/count';
  const count=metric=>fetch(url,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',mode:'no-cors',keepalive:true,body:metric}).catch(()=>{});
  function start(){
    if(document.visibilityState!=='visible') return;
    document.removeEventListener('visibilitychange',start);
    count('view');
    document.addEventListener('click',e=>{
      if(!e.isTrusted)return;
      const a=e.target.closest('a');
      if(a?.matches('.notify-cta')) count('notify');
      if(a?.matches('.hero-cta')) count('talk');
    });
  }
  document.addEventListener('visibilitychange',start);
  start();
})();

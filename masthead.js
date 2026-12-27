(() => {
  const header = document.querySelector('.masthead');
  const nav = header && header.querySelector('.nav');
  if (!nav || header.querySelector('.menu-toggle')) return;

  const mobile = matchMedia('(max-width: 830px)');
  const en = document.documentElement.lang === 'en';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'menu-toggle';
  button.append(document.createElement('span'));
  nav.id = nav.id || 'site-navigation';
  button.setAttribute('aria-controls', nav.id);

  function toggle(open) {
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open
      ? (en ? 'Close menu' : 'Закрыть меню')
      : (en ? 'Open menu' : 'Открыть меню'));
  }
  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  toggle(false);
  nav.before(button);
  button.addEventListener('click', () => toggle(!isOpen()));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) toggle(false);
  });
  document.addEventListener('click', event => {
    if (isOpen() && !header.contains(event.target)) toggle(false);
  });
  header.addEventListener('focusout', event => {
    if (isOpen() && event.relatedTarget && !header.contains(event.relatedTarget)) toggle(false);
  });
  document.addEventListener('keydown', event => {
    if (isOpen() && event.key === 'Escape') {
      toggle(false);
      button.focus();
    }
  });
  mobile.addEventListener('change', () => toggle(false));
  window.addEventListener('pageshow', () => toggle(false));
})();

;(async()=>{
 const one=s=>document.querySelector(s),en=document.documentElement.lang==='en';
 const list=one('.pressList'),historyList=one('#playbill .itinerary');
 if(!list&&!historyList)return;
 const editor='https://robot-kostya-teatr.devotedsnipe8.chatgpt.site';
 const res=await fetch(editor+(en?'/en':'')+'/api/published',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
 if(res.status!==200)return;
 const data=await res.json();

// Project-owned public data only. Keep static pages as a fallback when offline.
function applyEditionText(data){
 const base=data.defaults;
 if(!base||!Array.isArray(data.texts))return;
 const q=s=>document.querySelector(s);
 const put=(el,value)=>{if(el&&typeof value==='string')el.textContent=value};
 if(data.description!==base.description){
  put(q('#more .about-edition')||q('.press-head p')||q('.press-intro p'),data.description);
  const meta=q('meta[name=description]');if(meta)meta.content=data.description;
 }
 if(!q('#playbill'))return;
 if(data.title!==base.title){put(q('h1'),data.title);document.title=data.title}
 const norm=t=>t.replace(/\s+/g,' ').trim();
 const walk=document.createTreeWalker(q('main')||document.body,NodeFilter.SHOW_TEXT);
 const nodes=[];
 for(let n=walk.nextNode();n;n=walk.nextNode())if(norm(n.data)&&!n.parentElement.closest('script,style,svg,template,dialog,form'))nodes.push(n);
 const used=new Set();
 data.texts.forEach((value,i)=>{
  const original=base.texts[i];
  if(typeof value!=='string'||!original)return;
  const node=nodes.find(n=>!used.has(n)&&norm(n.data)===norm(original));
  if(node)used.add(node);
  if(value===original)return;
  if(node){node.data=node.data.replace(node.data.trim(),value);return}
  if(i===1&&q('h1+p:not(.directors)')){put(q('h1+p:not(.directors)'),value);return}
  const block=i<2?q('h1')?.parentElement:i<10?q('#scenes'):i===data.texts.length-1?q('#playbill'):i>=25&&q('#performance')||q('#history');
  if(block){const p=document.createElement('p');put(p,value);block.append(p)}
 });
 const links=q('#more .sources');
 if(links&&Array.isArray(data.links)){
  const items=data.links.filter(r=>/^https:\/\//i.test(r.url)).map(r=>{
   const li=document.createElement('li'),a=document.createElement('a');a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';
   for(const [key,cls] of [['title','source-title'],['outlet','source-type']]){const span=document.createElement('span');span.className=cls;put(span,r[key]);a.append(span)}
   li.append(a);return li;
  });
  links.replaceChildren(...items)
 }
}
  const make=(tag,value,cls)=>{
    const el=document.createElement(tag);
    if(value)el.textContent=value;
    if(cls)el.className=cls;
    return el;
  };
  function link(row,text) {
    if(!/^https:\/\//i.test(row.url))return document.createTextNode(text);
    const a=make('a',text);
    a.href=row.url;a.rel='noopener noreferrer';a.target='_blank';
    return a;
  }
  function updatePress(rows) {
    const translations=new Map([...list.querySelectorAll('article')].map(el=>[el.querySelector('a')?.href||'',el.dataset.translation]));
    const years=new Set();
    const articles=rows.sort((a,b)=>b.date.localeCompare(a.date)).map(row=>{
      const card=make('article'),meta=make('div','','meta'),body=make('div'),title=make('h2');
      const [year,month,day]=row.date.split('-');
      const date=month?new Intl.DateTimeFormat(en?'en-GB':'ru-RU',{
        day:day?'numeric':undefined,month:'long',year:'numeric',timeZone:'UTC'
      }).format(Date.UTC(+year,+month-1,+(day||1))).replace(/ г\.$/,''):year;
      const time=make('time',date);
      time.dateTime=row.date;
      meta.append(time,make('span',row.kind));
      const headline=link(row,row.title);
      title.append(headline);
      body.append(make('p',row.outlet,'outlet'),title,make('p',row.summary));
      card.dataset.translation=translations.get(headline.href||'')||'';
      card.dataset.year=year;card.dataset.kind=row.kind;
      window.linkPeople?.(body.lastElementChild);
      card.append(meta,body);
      years.add(year);
      return card;
    });
    const select=one('#year'),selected=select.value;
    select.replaceChildren(select.options[0],...[...years].map(y=>new Option(y,y)));
    if(years.has(selected))select.value=selected;
    list.replaceChildren(...articles);
    document.dispatchEvent(new Event('press:updated'));
  }

    function show(r) {
      const el=make('article');
      el.append(make('p',r.date,'date dateline'),make('h3',r.title),make('p',r.summary));
      window.linkPeople?.(el.lastElementChild);
      if(r.url)el.append(link(r,r.label||(en?'Details':'Подробнее')));
      return el;
    }
 applyEditionText(data);
 if(list){
  updatePress(data.press);
  const root=one('form.tools')||one('.tools'),inputs=root.cloneNode(true);
  root.replaceWith(inputs);
  const q=one('#q'),kind=one('#kind'),year=one('#year');
  const apply=()=>{
   const words=q.value.toLowerCase().trim().split(/\s+/);let n=0;
   for(const card of list.children){
    card.hidden=!!((kind.value&&card.dataset.kind!==kind.value)||(year.value&&card.dataset.year!==year.value)||!words.every(w=>card.textContent.toLowerCase().includes(w)));
    if(!card.hidden)n++;
   }
   one('#matches').textContent=(en?'Found · ':'Найдено · ')+n;one('#empty').hidden=!!n;
  };
  inputs.onsubmit=e=>e.preventDefault();inputs.oninput=apply;inputs.onreset=()=>setTimeout(apply);apply();
 }
 if(!historyList)return;
 historyList.replaceChildren(...data.events.filter(r=>!r.upcoming).map(show));
 const future=data.events.filter(r=>r.upcoming);
 if(future.length){const section=make('section',null,'content');section.append(make('h2',en?'Upcoming performances':'Ближайшие показы'),...future.map(show));one('#playbill').before(section)}
 const pictures=data.photos.filter(p=>/^\/media\/(en\/)?[0-9a-f-]+\.(png|webp|jpg)$/.test(p.src));
 if(pictures.length){
  const gallery=make('section',null,'content');gallery.id='photos';
  for(const r of pictures){const fig=make('figure'),img=make('img');img.loading='lazy';img.src=editor+(en?'/en':'')+r.src;img.alt=r.alt;img.style.width='100%';fig.append(img,make('figcaption',r.caption));gallery.append(fig)}
  one('#playbill').before(gallery)
 }
})().catch(()=>{});

// Pinta la página con lo guardado. Todo lo que viene de fuera entra como texto, nunca como HTML.
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
function h(n,p={},...k){const e=document.createElement(n);for(const a in p){if(a.startsWith('on'))e[a]=p[a];else if(a==='style')e.style.cssText=p[a];else if(p[a]!=null&&p[a]!==false)e.setAttribute(a,p[a]===true?'':p[a])}for(const x of k.flat())if(x!=null&&x!==false)e.append(x);return e}
const copia=x=>JSON.parse(JSON.stringify(x));
const HORNEADO=(()=>{try{return JSON.parse($('#base').textContent)}catch{return null}})();
const completa=x=>{const s={...copia(FABRICA),...(x||{})};s.tema={...FABRICA.tema,...s.tema};s.monos={...FABRICA.monos,...s.monos};s.musica={...FABRICA.musica,...s.musica};s.vivo={...FABRICA.vivo,...s.vivo};FABRICA.sec.forEach(([id],i)=>{if(s.sec.some(q=>q[0]===id))return;const an=i?s.sec.findIndex(q=>q[0]===FABRICA.sec[i-1][0]):-1;s.sec.splice(an+1,0,[id,1])});return s};
let Ev=(HORNEADO&&HORNEADO.Ev)||EVENTOS,S=completa(HORNEADO&&HORNEADO.S),N=(HORNEADO&&HORNEADO.N)||NOVEDADES,editando=false;
const TXT={};$$('[data-t]').forEach(e=>TXT[e.dataset.t]=e.textContent);
const buena=u=>typeof u==='string'&&(/^(https:\/\/|\/_blob\/|med\/|blob:)/.test(u))?u:'';
const color=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'';
const LETRAS={'Bungee':'Bungee','Lilita One':'Lilita One','Titan One':'Titan One','Permanent Marker':'Permanent Marker','VT323':'VT323','Figtree':'Figtree'};

$('#pps').innerHTML=['#e2382f','#ffc931','#2fae6b','#e83e8c','#2f8fe8','#f07a2c'].map((c,i)=>`<g transform="translate(${8+i*70} ${11+(i%3===1?6:i%3===2?3:0)})"><path fill="${c}" fill-rule="evenodd" d="M0 0H56V44L49 52 42 44 35 52 28 44 21 52 14 44 7 52 0 44ZM28 9 33 17 28 25 23 17ZM10 12a4 4 0 108 0 4 4 0 10-8 0ZM38 12a4 4 0 108 0 4 4 0 10-8 0ZM8 30H48V33H8Z"/></g>`).join('');
GUIA.forEach(g=>{TXT['g_'+g.id+'_t']=g.t;TXT['g_'+g.id+'_d']=g.dice;TXT['g_'+g.id+'_c']=g.tip;g.pasos.forEach((x,i)=>TXT['g_'+g.id+'_'+i]=x)});CONTROLES.forEach(c=>{TXT['c_'+c[0]+'_v']=c[2];TXT['c_'+c[0]+'_c']=c[3]});
const textoDe=k=>S.t[k]??TXT[k]??'';
$('#masc').append(...MASC.map(([k,n,d,c])=>h('button',{style:'--c:'+c,class:'mudo',onclick:()=>window.Monitos&&Monitos.suelta(k),'aria-label':'Soltar a '+n+' en la página'},h('img',{src:'med/m-'+k+'.webp',width:256,height:256,alt:'',loading:'lazy'}),n,h('small',{},d))));

// ---- reproductor propio: el video se baja a la memoria y no hay botón, menú ni enlace para guardarlo
const IC={play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3.6v16.8a1 1 0 0 0 1.5.86l14-8.4a1 1 0 0 0 0-1.72l-14-8.4A1 1 0 0 0 6 3.6Z"/></svg>',pausa:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg>',son:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5Z" fill="currentColor"/><path d="M16 9a4.5 4.5 0 0 1 0 6M18.6 6.4a8 8 0 0 1 0 11.2"/></svg>',mudo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5Z" fill="currentColor"/><path d="m16.5 9.5 5 5m0-5-5 5"/></svg>',llena:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'};
const ic=(k,t,f,c)=>{const b=h('button',{type:'button','aria-label':t,class:c||'mudo',onclick:f});b.innerHTML=IC[k];return b},reloj=s=>{s=Math.max(0,s|0);return(s/60|0)+':'+String(s%60).padStart(2,'0')};
function cine(){
  const v=h('video',{playsinline:true,preload:'none',disablepictureinpicture:true,disableremoteplayback:true,controlslist:'nodownload noremoteplayback noplaybackrate',draggable:'false'}),bar=h('i'),car=h('div',{class:'carga',hidden:true},bar),ba=h('input',{type:'range',min:0,max:1000,value:0,'aria-label':'Avance del video'}),ti=h('span',{},'0:00'),c=h('div',{class:'cin'});let url='',de='',baja=null,tt=0;
  const toco=()=>{c.classList.add('toco');clearTimeout(tt);tt=setTimeout(()=>c.classList.remove('toco'),2400)};
  async function trae(){const s=v.dataset.s;if(de===s&&url)return;if(baja)return baja;car.hidden=false;gr.disabled=true;baja=(async()=>{try{const r=await fetch(buena(s));if(!r.ok)throw 0;const n=+r.headers.get('content-length')||13e6,l=r.body.getReader(),p=[];let k=0;for(;;){const{done,value}=await l.read();if(done)break;p.push(value);k+=value.length;bar.style.width=Math.min(98,k/n*100)+'%'}if(/\.bin/.test(s)){const K='FlixZ-SIGNAL-2026';let n=0;for(const x of p)for(let i=0;i<x.length;i++)x[i]^=K.charCodeAt(n++%K.length)}if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(p,{type:/\.webm/.test(s)?'video/webm':'video/mp4'}))}catch{url=buena(s)}de=s;v.src=url;car.hidden=true;gr.disabled=false;baja=null})();return baja}
  async function ve(){if(!v.dataset.s)return;await trae();try{await v.play()}catch(e){console.warn(e)}}
  const pp=()=>v.paused?ve():v.pause(),gr=ic('play','Ver el video',ve,'gr mudo'),b1=ic('pausa','Pausar',pp),b2=ic('son','Quitar sonido',()=>{v.muted=!v.muted;b2.innerHTML=IC[v.muted?'mudo':'son']}),b3=ic('llena','Pantalla completa',()=>{if(document.fullscreenElement)document.exitFullscreen();else if(c.requestFullscreen)c.requestFullscreen().catch(()=>c.classList.toggle('llena'));else c.classList.toggle('llena')});
  v.onclick=()=>{if(matchMedia('(pointer:coarse)').matches&&c.classList.contains('va')&&!c.classList.contains('toco'))return toco();pp()};c.onpointermove=toco;
  v.onplay=()=>{c.classList.add('va');c.classList.remove('pausa');b1.innerHTML=IC.pausa;$$('.cin video').forEach(o=>o!==v&&o.pause());window.Sonido&&Sonido.calla(true);window.Vida&&Vida.calla(true)};v.onpause=()=>{window.Vida&&Vida.calla(false);c.classList.add('pausa');b1.innerHTML=IC.play;window.Sonido&&Sonido.calla(false)};v.onended=()=>{c.classList.remove('va','llena');v.currentTime=0};v.ontimeupdate=()=>{if(v.duration){ba.value=v.currentTime/v.duration*1000;ti.textContent=reloj(v.currentTime)+' / '+reloj(v.duration)}};ba.oninput=()=>{if(v.duration)v.currentTime=ba.value/1000*v.duration};
  c.oncontextmenu=e=>e.preventDefault();c.ondragstart=e=>e.preventDefault();c.append(v,gr,h('div',{class:'mando'},b1,ba,ti,b2,b3),car);c.suelta=()=>{v.pause();v.removeAttribute('src');url='';de='';c.classList.remove('va')};return c}
function pintaVideos(){
  const c=$('#videos'),hay=new Map([...c.children].map(e=>[e.dataset.id,e]));
  S.vids.forEach((v,i)=>{let e=hay.get(v.id);hay.delete(v.id);
    if(!e)e=h('figure',{class:'tele','data-id':v.id,'data-piso':true},h('div',{class:'caja'},cine(),h('figcaption',{class:'pie'},h('h3'),h('i'),h('u'),h('u',{style:'--g:130deg'}))));
    e.style.setProperty('--t',v.tam||60);const vid=e.querySelector('video');if(vid.dataset.s!==v.src){e.querySelector('.cin').suelta();vid.dataset.s=v.src}if(vid.dataset.p!==(v.poster||'')){vid.dataset.p=v.poster||'';vid.poster=buena(v.poster)}
    const t=e.querySelector('h3');if(t.textContent!==v.tit)t.textContent=v.tit;vid.setAttribute('aria-label',v.tit);if(c.children[i]!==e)c.insertBefore(e,c.children[i]||null)});
  hay.forEach(e=>e.remove())}
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const dia=f=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(f||'');return m?`${+m[3]} ${MES[m[2]-1]} ${m[1]}`:''};
function pintaNov(){const l=[...N].sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')||String(a.id).localeCompare(String(b.id)));$('#lista').replaceChildren(...l.map((n,i)=>h('article',{class:'nov'+(i?'':' uno'),'data-piso':i===0},h('time',{datetime:n.fecha},dia(n.fecha)),h('div',{},h('h3',{},n.tit||''),h('p',{},n.txt||''),buena(n.img)?h('img',{src:buena(n.img),alt:'',loading:'lazy'}):null),n.tipo?h('span',{},n.tipo):null)))}
const fg=x=>`<svg viewBox="0 0 100 100" fill="currentColor">${x}</svg>`,FIGURAS={circulo:['Círculo',fg('<circle cx="50" cy="50" r="48"/>')],cuadro:['Cuadro',fg('<rect x="2" y="2" width="96" height="96" rx="14"/>')],estrella:['Estrella',fg('<path d="m50 3 14.500 31 33.500 4-24.700 23.300L80 95 50 78 20 95l6.700-33.700L2 38l33.500-4Z"/>')],corazon:['Corazón',fg('<path d="M50 92C-28 42 20-14 50 22 80-14 128 42 50 92Z"/>')],flecha:['Flecha',fg('<path d="M4 38h48V14l44 36-44 36V62H4Z"/>')],globo:['Globo',fg('<path d="M14 6h72a12 12 0 0 1 12 12v44a12 12 0 0 1-12 12H48L24 96V74H14A12 12 0 0 1 2 62V18A12 12 0 0 1 14 6Z"/>')],rayo:['Rayo',fg('<path d="M60 2 14 56h28L34 98l50-58H54Z"/>')]};
function pintaPega(){
  $$('.pega').forEach(e=>e.remove());
  for(const p of S.pega){const s=$(`[data-sec="${CSS.escape(p.sec)}"]`);if(!s)continue;let d;
    if(p.tipo==='texto')d=h('div',{class:'txt'},p.txt);else if(p.tipo==='boton')d=h('a',{class:'boton',href:/^https:\/\//.test(p.url||'')?p.url:null,target:'_blank',rel:'noopener'},p.txt);else if(p.tipo==='fig'){d=h('div',{class:'fig'});d.innerHTML=FIGURAS[p.fig]?.[1]||'';d.style.color=color(p.col)||'#ffc931'}else d=h('img',{src:buena(p.src),alt:p.txt||'',draggable:'false'});
    if(p.tipo==='texto'||p.tipo==='boton'){d.style.fontSize=`clamp(13px,${(p.let/12.4).toFixed(2)}vw,${p.let}px)`;d.style.fontFamily=(LETRAS[p.fam]||'Bungee')+',sans-serif';if(p.tipo==='texto')d.style.color=color(p.col)||'#ffffff';else d.style.background=color(p.col)||'#ffc931'}
    s.append(h('div',{class:'pega','data-id':p.id,style:`left:${+p.x}%;top:${+p.y}%;width:${+p.w}%;rotate:${+p.r||0}deg`},d))}
}
function pinta(){
  const r=document.documentElement.style;for(const k of['azul','noche','sol','rojo'])if(color(S.tema[k]))r.setProperty('--'+k,S.tema[k]);r.setProperty('--letra',`"${LETRAS[S.tema.letra]||'Bungee'}"`);
  const m=$('main');S.sec.forEach(([id,v])=>{const s=$(`[data-sec="${CSS.escape(id)}"]`);if(!s)return;const st=s.previousElementSibling&&s.previousElementSibling.tagName==='STYLE'?s.previousElementSibling:s._st;if(st){s._st=st;m.append(st)}m.append(s);s.hidden=!v&&!editando;s.classList.toggle('oculta',!v);s.style.background=color(S.fondos[id])||''});
  $$('[data-t]').forEach(e=>{if(e.dataset.esc)return;const v=textoDe(e.dataset.t);if(document.activeElement!==e&&e.textContent!==v)e.textContent=v});
  pintaVideos();pintaPega();pintaNov();window.Monitos&&Monitos.ajusta(S.monos);window.Vida&&Vida.pinta()}
document.head.append(h('style',{},'.pega{position:absolute;z-index:5}.pega img{width:100%}.pega .txt{line-height:1.1;white-space:pre-wrap}.pega .boton{width:100%;font-weight:400;min-height:48px;padding:8px 14px}'));
pinta();

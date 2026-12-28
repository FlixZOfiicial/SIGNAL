// Sonidos del juego. El navegador solo deja sonar después del primer toque o clic.
{let ctx=null,vol=null,buf={},on=true,pide=null,silencio=0;try{on=localStorage.getItem('signal_sonido')!=='0'}catch{}
const bin=s=>{const a=atob(s),b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);return b.buffer};
const guion=()=>new Promise((r,x)=>{if(window.DATOS&&DATOS.sonidos)return r();const s=document.createElement('script');s.src='med/sonidos.js';s.onload=r;s.onerror=x;document.head.append(s)});
async function abre(){if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=new C();vol=ctx.createGain();vol.gain.value=on?.8:0;vol.connect(ctx.destination)}if(ctx.state!=='running')ctx.resume().catch(()=>{});if(!pide){pide=guion().catch(()=>{pide=null})}await pide}
const saca=async(k,b64)=>{if(!buf[k])buf[k]=new Promise((r,x)=>ctx.decodeAudioData(bin(b64),r,x));return buf[k]};
const S=window.Sonido={get on(){return on},get listo(){return!!ctx&&ctx.state==='running'},abre,
 pon(v){on=v;try{localStorage.setItem('signal_sonido',v?'1':'0')}catch{}if(vol)vol.gain.setTargetAtTime(v?.8:0,ctx.currentTime,.05);boton()},
 calla(v){silencio=v},
 async toca(k,v=1,rate=1){if(!ctx||!on||silencio||ctx.state!=='running')return;await pide;const d=window.DATOS&&DATOS.sonidos&&DATOS.sonidos[k];if(!d)return;try{const b=await saca(k,d),n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=b;n.playbackRate.value=rate;g.gain.value=v;n.connect(g).connect(vol);n.start();return n}catch{}},
 // música de un emote: regresa {para, reloj} para que el baile siga a la canción
 async musica(k,b64,rep){if(!ctx)await abre();if(!ctx||!on)return null;try{const b=await saca('e_'+k,b64),n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=b;n.loop=!!rep;g.gain.value=.75;n.connect(g).connect(vol);n.start();const t0=ctx.currentTime;return{para(){try{g.gain.setTargetAtTime(0,ctx.currentTime,.06);n.stop(ctx.currentTime+.3)}catch{}},reloj:()=>ctx.currentTime-t0,dura:b.duration}}catch{return null}},
 // la voz de los monos grandes: tarareos graves, uno por palabra
 voz(tono=1){const k='mascota_hm_'+(1+Math.random()*3|0);S.toca(k,.55,(.52+Math.random()*.12)*tono)}};
const bo=document.getElementById('verSonido');function boton(){bo.setAttribute('aria-pressed',on);bo.innerHTML='Sonido<span>: '+(on?'sí':'no')+'</span>'}bo.onclick=()=>{S.pon(!on);abre().then(()=>on&&S.toca('ui_si',.6))};boton();
for(const n of['pointerdown','keydown'])addEventListener(n,()=>abre(),{capture:true,passive:true});
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,a');if(b&&!b.matches('.mudo'))S.toca('px_clic',.35)});
document.addEventListener('visibilitychange',()=>{if(ctx)document.hidden?ctx.suspend():ctx.resume()});}

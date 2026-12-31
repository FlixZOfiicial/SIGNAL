// Los monitos bebé del juego, en 3D, caminando por la página. Es el mismo modelo y la misma forma de andar que en SIGNAL.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const TIPOS={miniyo:['18967A','D6A888','6E401E',null],lila:['B298CE','F0CCB0','7E54C4','Acc_Flor'],canela:['C47A42','F4CEA0','78461E','Acc_Bufanda'],navidad:['EEC478','F8D8B0','3C8246','Acc_Gorro'],menta:['84D0AC','EEDEBA','1E786E','Acc_Hoja'],rosita:['F6A0BE','FCD6C8','BE3C78','Acc_Mono'],nieve:['F0F2FA','F6CEBE','3C82DC','Acc_Orejeras'],noche:['464C8C','CED4F4','F0BE46',null],rey:['ECB43C','F6CE96','963C28','Acc_Corona']};
const ORDEN=['canela','lila','navidad','menta','nieve','rey','rosita','noche','miniyo'],HUESOS=['Cuerpo','Cabeza','Bra1L','Bra2L','ManL','Bra1R','Bra2R','ManR','OjoL','OjoR','ParL','ParR'];
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,dedo=matchMedia('(pointer:coarse)').matches;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),lim=(x,a,b)=>Math.min(b,Math.max(a,x)),azar=(a,b)=>a+Math.random()*(b-a),sua=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),euler=(x,y,z)=>Q().setFromEuler(new T.Euler(x,y,z,'YXZ')),G=Math.PI/180;
const lienzo=document.createElement('canvas');lienzo.setAttribute('aria-hidden','true');lienzo.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40';
let ren;try{ren=new T.WebGLRenderer({canvas:lienzo,alpha:true,antialias:true,powerPreference:'low-power'})}catch{}
let W=1,H=1,ALTO=110,cuantos=5,prendido=true,base=null,cont=0;const monos=[],esc=new T.Scene(),cam=new T.OrthographicCamera(0,1,1,0,-2000,2000);
esc.add(new T.HemisphereLight(0xffffff,0x8a7fb0,2.1));const sol=new T.DirectionalLight(0xfff1dc,2.3);sol.position.set(-.6,1.2,1.4);esc.add(sol);
const som=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0x0a0418,transparent:true,opacity:.26,depthWrite:false}));
const globos=document.createElement('div');globos.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:41;overflow:hidden';const est=document.createElement('style');est.textContent='.globito{position:absolute;left:0;top:0;background:#fff;color:#1a1133;font:700 15px/1.2 Figtree,sans-serif;padding:6px 12px;border-radius:14px;white-space:nowrap;box-shadow:0 4px 12px #0004}.globito::after{content:"";position:absolute;left:50%;bottom:-6px;width:12px;height:12px;background:#fff;transform:translateX(-50%) rotate(45deg);border-radius:2px}';
const cur={x:-1e4,y:-1e4,vx:0,vy:0,t:0,dentro:false,baja:false};
const DICE={hola:['¡Hola!','¿Jugamos?','¡Aquí ando!','¿Y mi peluche?'],canta:['hmm hm hmmm','la la hmm','mmm hm hm'],cuelga:['¡Súbeme!','¡Wiii!','¡Agárrame!'],resbala:['¡No tan alto!','¡Me resbalo!'],cae:['¡Aaaah!','¡Nooo!'],piso:['Uy, mi pompi','Otra vez, otra vez','Estoy bien']};
// sonidos: solo si el monito se ve en la pantalla y sin amontonarse
let ultSon=0;const suena=(m,k,v=.5,r=1,ya)=>{const t=performance.now();if(!window.Sonido||!ya&&t-ultSon<900||m.x<0||m.x>W||m.y<0||m.y>H+40)return;ultSon=t;Sonido.toca(k,v,r*m.tono)},num=(k,n)=>k+(1+Math.random()*n|0);
const una=l=>l[Math.random()*l.length|0];

// Los codos del monito: brazo y antebrazo se doblan sobre una sola curva (antes se asomaban dos bolitas).
const DOB=`attribute vec4 aBra;attribute vec3 aBraN;uniform vec3 dC[2],d1[2],d2[2],u1[2],u2[2];uniform vec2 dE;uniform mat4 dI;vec3 dN;vec3 dobla(){int i=aBra.w>1.5?1:0;float s=aBra.z*dE.x,r=dE.y,k=clamp((s+r)/(2.*r),0.,1.);vec3 c=s<-r?dC[i]+d1[i]*s:s>r?dC[i]+d2[i]*s:dC[i]-d1[i]*r*(1.-k)*(1.-k)+d2[i]*r*k*k,t=normalize(mix(d1[i],d2[i],k)+u1[i]*.002),u=mix(u1[i],u2[i],k),x=normalize(cross(u,t)),y=cross(t,x);dN=mat3(dI)*(mat3(x,y,t)*aBraN);return(dI*vec4(c+x*aBra.x+y*aBra.y,1.)).xyz;}\n`;
const marco=(d,u)=>{const x=u.clone().cross(d).normalize();return[x,d.clone().cross(x)]},FR=V(0,0,1);let hayCodos=false;
function codos(b){
  b.updateMatrixWorld(true);const hu=n=>b.worldToLocal(b.getObjectByName(n).getWorldPosition(V())),inv=b.matrixWorld.clone().invert();
  b.traverse(o=>{if(!o.isSkinnedMesh)return;const g=o.geometry,n=g.attributes.position.count,A=new Float32Array(n*4),N=new Float32Array(n*3),M=inv.clone().multiply(o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(M),SI=g.attributes.skinIndex,SW=g.attributes.skinWeight,p=V(),q=V();
    const L=['L','R'].map(l=>{const a=hu('Bra1'+l),c=hu('Bra2'+l),m=hu('Man'+l),d1=c.clone().sub(a).normalize(),d2=m.clone().sub(c).normalize();return{c,d:[d1,d2],f:[marco(d1,FR),marco(d2,FR)]}});
    for(let i=0;i<n;i++){let k=-1,w=.4;for(let j=0;j<4;j++){const x=SW.getComponent(i,j);if(x>w){w=x;k=SI.getComponent(i,j)}}const z=k>=0&&o.skeleton.bones[k]?.name.match(/^Bra([12])([LR])$/);if(!z)continue;const l=z[2]==='L'?0:1,e=z[1]-1,B=L[l],d=B.d[e],[x,y]=B.f[e];o.getVertexPosition(i,p);p.applyMatrix4(M).sub(B.c);const s=p.dot(d),af=e?-s:s,R=Math.hypot(p.dot(x),p.dot(y)),tubo=af>-.022&&af<.0085&&R>1e-4,fl=tubo?Math.max(1,(af<.002?.0172:.0162)/R):1-.2*lim((af+.004)/.012,0,1);A.set([p.dot(x)*fl,p.dot(y)*fl,s,l+1],i*4);q.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(nm).normalize();N.set(tubo?[p.dot(x)/R,p.dot(y)/R,0]:[q.dot(x),q.dot(y),q.dot(d)],i*3)}
    g.setAttribute('aBra',new T.BufferAttribute(A,4));g.setAttribute('aBraN',new T.BufferAttribute(N,3));o.userData.dI=M.invert().toArray();hayCodos=true})}

class Mono{
  constructor(k,x,y,cae){
    this.k=k;this.tono=.9+ORDEN.indexOf(k)*.028;const[a,b,c,acc]=TIPOS[k],m=this.m=clone(base);this.g=new T.Group();this.g.add(m);esc.add(this.g);const mats=new Map(),U=this.u={dE:{value:new T.Vector2(1,.02)},dI:{value:new T.Matrix4()}};for(const k of['dC','d1','d2','u1','u2'])U[k]={value:[V(),V()]};
    m.traverse(o=>{if(o.name.startsWith('Acc_'))o.visible=o.name===acc;if(o.isMesh){o.frustumCulled=false;const f=q=>{if(!mats.has(q)){const n=q.clone();const col=/^Pelo/.test(q.name)?a:q.name==='Claro'?b:q.name==='Iris'?c:0;if(col)n.color.set('#'+col);if(hayCodos&&o.isSkinnedMesh){U.dI.value.fromArray(o.userData.dI);n.onBeforeCompile=h=>{Object.assign(h.uniforms,U);h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\n'+DOB).replace('#include <skinnormal_vertex>','#include <skinnormal_vertex>\nif(aBra.w>.5){dobla();objectNormal=normalize(dN);}').replace('#include <skinning_vertex>','#include <skinning_vertex>\nif(aBra.w>.5)transformed=dobla();')};n.customProgramCacheKey=()=>'codoB'}mats.set(q,n)}return mats.get(q)};o.material=Array.isArray(o.material)?o.material.map(f):f(o.material)}});this.mats=mats;
    m.updateMatrixWorld(true);this.h={};for(const n of HUESOS){const o=m.getObjectByName(n);if(o)this.h[n]={o}}for(const n in this.h){m.attach(this.h[n].o)}for(const n in this.h){const q=this.h[n];q.p=q.o.position.clone();q.r=q.o.quaternion.clone();q.e=q.o.scale.clone()}
    const A=acc&&m.getObjectByName(acc);if(A){m.attach(A);this.acc={o:A,p:A.position.clone(),r:A.quaternion.clone(),de:acc==='Acc_Bufanda'?'Cuerpo':'Cabeza'}}
    this.s=som.clone();esc.add(this.s);Object.assign(this,{x,y,vx:0,vy:0,st:cae?'cae':'anda',piso:null,dir:Math.random()<.5?1:-1,yaw:0,t:azar(0,9),fin:0,ciclo:azar(0,1),vel:0,man:[null,null],aire:[0,0],parp:0,sigP:azar(1,4),cabX:0,cabY:0,th:0,thv:0,libre:0,fase:azar(0,6),rap:azar(.8,1.25),z:cont++*60%600,giro:0,brinco:0});this.fin=azar(2,6)
  }
  di(s,seg=1.7){if(!this.gl){this.gl=document.createElement('div');this.gl.className='globito';globos.append(this.gl)}this.gl.textContent=s;this.glF=this.t+seg}
  haz(st,seg){this.st=st;this.fin=this.t+seg}
  quita(){esc.remove(this.g,this.s);this.gl&&this.gl.remove();this.mats.forEach(m=>m.dispose())}
  altura(){if(!this.piso)return H-4;const r=this.piso.getBoundingClientRect();return r.top+2}
  piensa(){const r=Math.random();if(r<.52){if(Math.random()<.35)this.dir*=-1;this.haz('anda',azar(3,8))}else if(r<.66){this.haz('saluda',2.2);if(Math.random()<.5){this.di(una(DICE.hola));suena(this,num('mascota_',3),.4)}}else if(r<.78)this.haz('baila',azar(2.5,4.5));else if(r<.88){this.haz('canta',8.6);if(!monos.some(m=>m!==this&&m.st==='canta'))suena(this,num('mascota_canta_',4),.34);this.di(una(DICE.canta),3.2)}else this.haz('quieto',azar(1.2,3))}
  agarra(){this.st='cuelga';this.piso=null;this.subio=cur.y;this.hang=this.t;this.th=lim((this.x-cur.x)/ALTO,-1,1);this.thv=0;this.lado=monos.filter(m=>m!==this&&m.st==='cuelga').length?-1:1;suena(this,'mascota_salto',.6,1,1);suena(this,num('mascota_mimo_',3),.55,1,1);if(Math.random()<.6)this.di(una(DICE.cuelga),1.2);this.av=0}
  suelta(){this.st='cae';this.vx=lim(cur.vx*.25,-420,420)+this.thv*30;this.vy=Math.max(-160,Math.min(0,cur.vy*.15));this.libre=this.t+3.2;this.y=cur.y+ALTO*.98;this.x+=Math.sin(this.th)*ALTO*.5;this.di(una(DICE.cae),1.1);suena(this,'resbalon',.4,1,1);suena(this,'mascota_2',.55,1.2,1)}
  paso(dt){
    this.t+=dt;const t=this.t,S=ALTO;let vq=0,yq=0;
    if(this.st==='cuelga'){
      if(!cur.dentro)return this.suelta();this.subio=Math.max(this.subio,cur.y);this.subio=sua(this.subio,cur.y,.25,dt);const tope=lim(H*.34,150,300),r=(this.subio-cur.y)/tope;this.res=lim((r-.45)/.55,0,1);if(this.res>.05&&!this.av){this.av=1;this.di(una(DICE.resbala),1.3);suena(this,'mascota_3',.5,1.15,1)}if(this.res<=0)this.av=0;if(r>=1||cur.vy<-2600&&t-this.hang>.25)return this.suelta();
      const ax=(cur.vx-(this.cvx||0))/Math.max(dt,.008);this.cvx=cur.vx;this.thv+=(-this.th*46-this.thv*2.6-lim(ax,-9000,9000)*.006)*dt;this.th=lim(this.th+this.thv*dt,-1.5,1.5);this.x=cur.x+(monos.filter(m=>m.st==='cuelga').length>1?this.lado*S*.2:0);this.y=cur.y+S*(1.17+this.res*.05);this.yaw=sua(this.yaw,this.th*-.5,6,dt)
    }else if(this.st==='cae'){
      const y0=this.y;this.vy=Math.min(this.vy+2300*dt,1700);this.y+=this.vy*dt;this.x+=this.vx*dt;this.vx*=Math.exp(-.7*dt);if(this.x<S*.3||this.x>W-S*.3){this.x=lim(this.x,S*.3,W-S*.3);this.vx*=-.4}this.giro=Math.sin(t*11)*.35;
      let sue=H-4,p=null;if(this.vy>0)for(const e of pisos){const r=e.getBoundingClientRect();if(r.top>70&&r.top<sue&&y0<=r.top+6&&this.y>=r.top&&this.x>r.left+S*.2&&this.x<r.right-S*.2){sue=r.top;p=e}}
      if(this.y>=sue){this.y=sue;this.piso=p;this.apl=lim(this.vy/1700,0,1);if(this.vy>650){this.haz('sienta',1.7);suena(this,'toque_pasto',.6,.9,1);if(Math.random()<.6)setTimeout(()=>suena(this,'mascota_risa',.45,1,1),500);if(Math.random()<.7)this.di(una(DICE.piso),1.6)}else this.haz('saluda',1);this.vy=this.vx=0}
    }else{
      const e=this.piso;let iz=S*.35,de=W-S*.35;if(e){const r=e.getBoundingClientRect();if(!e.isConnected||!r.width){this.piso=null;this.st='cae';this.vy=0;return}iz=Math.max(iz,r.left+S*.3);de=Math.min(de,r.right-S*.3);if(r.top<-S*.2||r.top>H+S*1.4){this.piso=null;this.x=Math.random()<.5?-S*.6:W+S*.6;this.dir=this.x<0?1:-1;this.haz('anda',6)}}
      const sy=this.altura();if(!this.piso&&this.y<sy-3){this.st='cae';return}this.y=sy;
      if(t>this.fin)this.piensa();if(e&&this.st!=='anda'&&this.st!=='baila'){const v=e.querySelector&&e.querySelector('video');if(v&&!v.paused&&!v.ended)this.haz('baila',2)}
      if(this.st==='anda'){vq=this.dir*S*.62*this.rap;if(this.x>de&&this.dir>0||this.x<iz&&this.dir<0){const salta=this.piso&&(this.dir>0?de<W-S*.5:iz>S*.5)&&Math.random()<.4;if(salta){this.st='cae';this.vx=this.dir*150;this.vy=-330;this.x+=this.dir*S*.35;return}this.dir*=-1}yq=this.dir*1.12}
      else yq=lim((cur.dentro?cur.x-this.x:0)/420,-.6,.6);
      if(cur.dentro&&t>this.libre&&(!dedo||cur.baja)&&monos.filter(m=>m.st==='cuelga').length<(dedo?1:2)&&Math.hypot(cur.x-this.x,cur.y-(this.y-S*.55))<S*(dedo?.75:.5))return this.agarra();
    }
    if(this.st!=='cuelga')this.yaw=sua(this.yaw,yq,7,dt);if(this.st!=='cae')this.giro=sua(this.giro,0,10,dt);this.vel=sua(this.vel,vq,9,dt);this.x+=this.vel*dt;this.apl=sua(this.apl||0,0,7,dt)
  }
  pose(dt){
    const h=this.h,t=this.t,S=ALTO,st=this.st,v=Math.abs(this.vel)/S*.278,anda=lim(v/.10,0,1);this.ciclo+=dt*Math.min(1.1+v*4.2*1.6,3.4);const w=this.ciclo*Math.PI*2,sw=Math.sin(w);let alto=.013*anda+Math.abs(Math.cos(w))*.006*anda+Math.sin(t*2.6+this.fase)*.0012,roll=sw*7*anda,incX=6*anda,gira=0;
    if(st==='baila'){const q=t*7.5;roll+=Math.sin(q)*15;gira=Math.sin(q*.5)*.5;alto+=Math.abs(Math.sin(q))*.03}if(st==='canta'){roll+=Math.sin(t*5.2)*9;alto+=Math.abs(Math.sin(t*5.2))*.01}if(st==='saluda')roll+=Math.sin(t*6.5)*4;if(st==='cuelga'){const r=this.res||0;roll+=Math.sin(t*(5+r*16))*(4+r*9)}if(st==='cae')incX+=Math.sin(t*9)*10;if(st==='sienta')roll+=Math.sin(t*3)*6*(this.fin-t);
    // para dónde ve: te sigue con la mirada
    let hy,hx;if(st==='anda'){hy=Math.sin(t*.9+this.fase)*24-this.yaw/G*.35;hx=Math.sin(t*.7)*6}else if(st==='canta'){hx=-14+Math.sin(t*2.6)*8;hy=Math.sin(t*1.3)*22}else if(st==='sienta'){hx=8;hy=Math.sin(t*5)*26}else if(st==='cuelga'){hx=-24;hy=0}else{const dx=cur.dentro?cur.x-this.x:0,dy=cur.dentro?cur.y-(this.y-S*.7):0;hy=lim(dx/7,-55,55)-this.yaw/G;hx=lim(dy/9,-32,22)}
    this.cabX=sua(this.cabX,hx,7,dt);this.cabY=sua(this.cabY,hy,7,dt);const cu=h.Cuerpo,cg=euler(incX*G,0,roll*G),cw=cu.p.clone().add(V(0,alto,0)),pon=(b,g,p)=>{b.o.quaternion.copy(g).multiply(b.r);b.o.position.copy(p);b.g=g;b.w=p};pon(cu,cg,cw);
    const ca=h.Cabeza;pon(ca,cg.clone().multiply(euler((this.cabX-incX*.85)*G,this.cabY*G,(Math.sin(t*.8)*4-roll*.6)*G)),cw.clone().add(ca.p.clone().sub(cu.p).applyQuaternion(cg)));
    if(t>this.sigP+.13)this.sigP=t+azar(1.6,5);const cierra=t>this.sigP||st==='sienta'&&this.fin-t>1?1:0;this.parp=sua(this.parp,cierra,40,dt);for(const l of'LR'){for(const n of['Ojo','Par']){const b=h[n+l];pon(b,ca.g,ca.w.clone().add(b.p.clone().sub(ca.p).applyQuaternion(ca.g)))}h['Par'+l].o.scale.copy(h['Par'+l].e).multiplyScalar(this.parp<.03?.001:.6+.4*this.parp);h['Ojo'+l].o.scale.copy(h['Ojo'+l].e).multiplyScalar(1-.2*this.parp)}
    if(this.acc){const b=h[this.acc.de];this.acc.o.position.copy(this.acc.p).sub(b.p).applyQuaternion(b.g).add(b.w);this.acc.o.quaternion.copy(b.g).multiply(this.acc.r)}
    for(let k=0;k<2;k++){
      const l=k?'R':'L',a=h['Bra1'+l],b=h['Bra2'+l],m=h['Man'+l],s=Math.sign(a.p.x),ho=cw.clone().add(a.p.clone().sub(cu.p).applyQuaternion(cg));let f=m.p.clone(),alza=0,arr=0;const H_=(x,y,z)=>ho.clone().add(V(x,y,z));
      if(anda>.01){const c=(this.ciclo+k*.5)%1,ap=.6,la=.055;let z;if(c<ap)z=la*(.5-c/ap);else{const u=(c-ap)/(1-ap),e=u*u*(3-2*u);z=la*(e-.5);alza=Math.sin(u*Math.PI)}f.add(V(-s*.012,alza*.03,z+.01).multiplyScalar(anda))}
      if(st==='cuelga'){const r=this.res||0;f=k===(this.lado>0?0:1)&&r>.35?H_(s*(.13+.03*Math.sin(t*22)),.06+.07*Math.sin(t*19),.03):V(s*.016,.335,.035);arr=1}else if(st==='cae'){f=H_(s*(.06+.02*Math.sin(t*17+k)),.07+.03*Math.sin(t*21+k*2),.02);arr=1}else if(st==='baila'){f=H_(s*.062,.045+Math.sin(t*7.5+k*Math.PI)*.04,.03);arr=1}else if(st==='canta'){f=k?H_(s*(.06+Math.sin(t*2.6)*.014),.03+Math.sin(t*5.2)*.018,.034):H_(-s*.03,.012,.07);arr=1}else if(st==='saluda'&&k){f=H_(s*(.052+Math.sin(t*12)*.02),.08,.022);arr=1}else if(st==='sienta'){f=V(s*.05,.19+.004*Math.sin(t*8),.055);arr=1}
      const mn=this.man[k]||(this.man[k]=f.clone());mn.lerp(f,1-Math.exp(-(st==='cuelga'?30:18)*dt));this.aire[k]=sua(this.aire[k],arr||alza*.5,14,dt);
      this.larg=sua(this.larg||1,st==='cuelga'?2.55:1,14,dt);const l1=b.p.distanceTo(a.p)*this.larg,l2=m.p.distanceTo(b.p)*this.larg,d=mn.clone().sub(ho),D=lim(d.length(),Math.abs(l1-l2)+.003,(l1+l2)*.997),dn=d.normalize(),po=V(s,.1,st==='cuelga'?-.12:-.55);po.addScaledVector(dn,-po.dot(dn)).normalize();const A=Math.acos(lim((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1)),co=ho.clone().addScaledVector(dn,Math.cos(A)*l1).addScaledVector(po,Math.sin(A)*l1),mu=ho.clone().addScaledVector(dn,D),de=(x,y)=>Q().setFromUnitVectors(x.clone().normalize(),y.clone().normalize());
      pon(a,de(b.p.clone().sub(a.p),co.clone().sub(ho)),ho);pon(b,de(m.p.clone().sub(b.p),mu.clone().sub(co)),co);pon(m,Q().slerp(b.g,this.aire[k]),mu);{const U=this.u,e1=co.clone().sub(ho).normalize(),e2=mu.clone().sub(co).normalize();U.dC.value[k].copy(co);U.d1.value[k].copy(e1);U.d2.value[k].copy(e2);U.u1.value[k].copy(FR).applyQuaternion(a.g);U.u2.value[k].copy(FR).applyQuaternion(b.g);U.dE.value.set(this.larg,.021*this.larg**.9)}for(const q of[a,b]){q.o.scale.copy(q.e);q.o.scale.y*=this.larg}m.o.scale.copy(m.e).multiplyScalar(1+(this.larg-1)*.12)
    }
    const e=S/.278,ap=this.apl||0;this.m.scale.set(e*(1+ap*.22),e*(1-ap*.3),e*(1+ap*.22));this.m.rotation.set(.10,this.yaw+gira,0,'XYZ');
    if(st==='cuelga'){this.m.position.set(0,-S*1.17,0);this.g.position.set(this.x,H-(this.y-S*1.17),this.z);this.g.rotation.z=this.th}else{this.m.position.set(0,-S*.5,0);this.g.position.set(this.x,H-this.y+S*.5,this.z);this.g.rotation.z=this.giro}
    const cerca=st!=='cuelga'&&st!=='cae';this.s.visible=cerca;if(cerca){this.s.position.set(this.x,H-this.y+1,this.z-200);this.s.scale.set(S*.36,S*.055,1)}
    if(this.gl){const vis=t<this.glF;this.gl.style.display=vis?'':'none';if(vis){const an=this.gl.offsetWidth;this.gl.style.transform=`translate(${lim(this.x-an/2,6,W-an-6)}px,${Math.max(66,this.y-S*(st==='cuelga'?.35:1.12)-44)}px)`}}
  }
}
let pisos=[],sigPisos=0,antes=0,corre=false;
function mide(){W=innerWidth;H=innerHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,dedo?1.6:2));ren.setSize(W,H,false);cam.right=W;cam.top=H;cam.updateProjectionMatrix();tamaño()}
let pedido={n:5,tam:110};function tamaño(){ALTO=lim(pedido.tam*(W<760?.74:1),40,240)}
function cuadro(ms){if(!corre)return;requestAnimationFrame(cuadro);const dt=lim((ms-antes)/1000,.001,.045);antes=ms;avanza(dt)}
function avanza(dt){
  if(!sigPisos||performance.now()>sigPisos){sigPisos=performance.now()+700;pisos=[...document.querySelectorAll('[data-piso]')].filter(e=>e.offsetParent)}
  if(performance.now()-cur.t>70){cur.vx*=.7;cur.vy*=.7}for(const m of monos){m.paso(quieto?0:dt);m.pose(quieto?.5:dt)}ren.render(esc,cam)}
function anda(){const q=prendido&&base&&!document.hidden;if(q&&!corre){corre=true;antes=performance.now();requestAnimationFrame(cuadro)}else if(!q)corre=false;lienzo.style.display=globos.style.display=prendido?'':'none'}
function llena(){if(!base)return;while(monos.length>cuantos)monos.pop().quita();while(monos.length<cuantos){const i=monos.length,k=ORDEN.find(k=>!monos.some(m=>m.k===k))||una(ORDEN),x=W*(i+.6)/(cuantos+.4);monos.push(new Mono(k,x,quieto?H-4:-ALTO*(1+i*.8),!quieto));if(quieto)monos[i].haz('saluda',1e9)}}
window.Monitos={ajusta(o){pedido=o;cuantos=lim(Math.round((o.n??5)*(innerWidth<760?.4:1)),0,9);tamaño();if(o.on===0)prendido=false;llena();anda()},
  suelta(k){prendido=true;boton();if(!base)return;let m=monos.find(m=>m.k===k);if(m){monos.splice(monos.indexOf(m),1);m.quita()}else if(monos.length>=9)monos.shift().quita();m=new Mono(k,lim(cur.dentro?cur.x:W/2,60,W-60),-20,true);m.libre=1.5+m.t;monos.push(m);suena({...m,x:W/2,y:H/2,tono:m.tono},num('mascota_mimo_',3),.55,1,1);anda()},
  _:{monos,cur,avanza}};
const bot=document.getElementById('verMonos');function boton(){bot.setAttribute('aria-pressed',prendido);bot.innerHTML='Monitos<span>: '+(prendido?'sí':'no')+'</span>'}bot.onclick=()=>{prendido=!prendido;boton();anda()};
function mueve(x,y){const n=performance.now(),d=Math.max(n-cur.t,4)/1000;if(cur.dentro&&d<.25){cur.vx=cur.vx*.5+(x-cur.x)/d*.5;cur.vy=cur.vy*.5+(y-cur.y)/d*.5}else cur.vx=cur.vy=0;cur.x=x;cur.y=y;cur.t=n;cur.dentro=true}
addEventListener('pointermove',e=>{if(e.pointerType!=='touch')mueve(e.clientX,e.clientY)},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>cur.dentro=false);addEventListener('blur',()=>cur.dentro=false);addEventListener('keydown',e=>{if(e.key==='Escape')monos.forEach(m=>m.st==='cuelga'&&m.suelta())});
addEventListener('touchstart',e=>{const q=e.touches[0];if(e.touches.length>1||!prendido||document.body.classList.contains('edi')||e.target.closest&&e.target.closest('button,a,input,summary,.mando'))return;if(monos.some(m=>Math.hypot(q.clientX-m.x,q.clientY-(m.y-ALTO*.5))<ALTO*.55)){e.preventDefault();cur.dentro=false;mueve(q.clientX,q.clientY);cur.baja=true;monos.forEach(m=>m.libre=Math.min(m.libre,m.t))}},{passive:false});
addEventListener('touchmove',e=>{if(!cur.baja)return;e.preventDefault();mueve(e.touches[0].clientX,e.touches[0].clientY)},{passive:false});for(const n of['touchend','touchcancel'])addEventListener(n,()=>{if(cur.baja)cur.baja=cur.dentro=false});
addEventListener('resize',()=>ren&&mide());document.addEventListener('visibilitychange',anda);
if(ren&&window.MONITO){document.body.append(est,lienzo,globos);mide();const s=atob(window.MONITO),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);window.MONITO=null;new GLTFLoader().parse(b.buffer,'',g=>{base=g.scene;try{codos(base)}catch(e){console.warn(e)}Monitos.ajusta(S.monos);boton()},e=>console.warn(e))}else bot.hidden=true;

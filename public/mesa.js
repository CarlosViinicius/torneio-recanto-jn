/* Mesa de baralho em 3D */
(()=>{
  const T=window.THREE;if(!T)return;let R;try{R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch{return}
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,S=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,80),el=R.domElement;
  R.outputColorSpace=T.SRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;el.style.cssText='display:block;width:100%;height:100%;opacity:0;transition:opacity .5s';el.setAttribute('aria-hidden','true');
  const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t},mat=(c,r=.8,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,...o});
  S.add(new T.HemisphereLight(0xfff6e6,0x8a6a4a,1.5));const sol=new T.DirectionalLight(0xffe9c4,2.5);sol.position.set(-4,9,3);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);Object.assign(sol.shadow.camera,{left:-6,right:6,top:6,bottom:-6});sol.shadow.radius=5;sol.shadow.bias=-.0006;S.add(sol);
  // piso de madeira
  const piso=cv(1024,1024,(x,w,h)=>{for(let i=0;i<8;i++){const a=['#c99a63','#c2925b','#d1a46d','#bd8b55'][i*3%4];x.fillStyle=a;x.fillRect(i*128,0,128,h);x.fillStyle='#8a5f34';x.fillRect(i*128,0,3,h);x.fillRect(i*128,(i*389)%h,128,3);x.globalAlpha=.1;x.strokeStyle='#5b3a1c';for(let k=0;k<9;k++){x.beginPath();const u=i*128+8+k*14;x.moveTo(u,0);x.bezierCurveTo(u+7,h*.3,u-7,h*.6,u+3,h);x.stroke()}x.globalAlpha=1}});piso.wrapS=piso.wrapT=T.RepeatWrapping;piso.repeat.set(5,5);
  const ch=new T.Mesh(new T.PlaneGeometry(44,44),new T.MeshStandardMaterial({map:piso,roughness:.75}));ch.rotation.x=-Math.PI/2;ch.position.y=-2.1;ch.receiveShadow=true;S.add(ch);
  // mesa
  const fel=cv(1024,1024,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,40,w/2,w/2,w/2);g.addColorStop(0,'#1f7a55');g.addColorStop(1,'#0d4a33');x.fillStyle=g;x.fillRect(0,0,w,w);x.globalAlpha=.05;for(let i=0;i<9000;i++){x.fillStyle=i%2?'#fff':'#000';x.fillRect(Math.random()*w,Math.random()*w,2,2)}x.globalAlpha=1;x.strokeStyle='#e8c877';x.lineWidth=5;x.beginPath();x.arc(w/2,w/2,w*.325,0,7);x.stroke();x.lineWidth=2;x.beginPath();x.arc(w/2,w/2,w*.34,0,7);x.stroke()});
  const tampo=new T.Mesh(new T.CylinderGeometry(3,3,.1,80),[mat(0x0d4a33),new T.MeshStandardMaterial({map:fel,roughness:1}),mat(0x0d4a33)]);tampo.rotation.y=Math.PI/2;tampo.position.y=-.05;tampo.receiveShadow=true;S.add(tampo);
  const aro=new T.Mesh(new T.TorusGeometry(3.14,.22,20,100),mat(0x6b3a1e,.35));aro.rotation.x=Math.PI/2;aro.scale.z=.8;aro.position.y=-.02;aro.castShadow=true;S.add(aro);const pe=new T.Mesh(new T.CylinderGeometry(.5,.9,2,32),mat(0x4f2a15,.5));pe.position.y=-1.1;S.add(pe);
  // cartas
  const np={e:(x)=>{x.beginPath();x.moveTo(0,-50);x.bezierCurveTo(10,-22,48,-6,46,20);x.bezierCurveTo(44,42,14,42,6,24);x.quadraticCurveTo(8,44,20,52);x.lineTo(-20,52);x.quadraticCurveTo(-8,44,-6,24);x.bezierCurveTo(-14,42,-44,42,-46,20);x.bezierCurveTo(-48,-6,-10,-22,0,-50);x.fill()},c:(x)=>{x.beginPath();x.moveTo(0,50);x.bezierCurveTo(-12,26,-50,6,-48,-20);x.bezierCurveTo(-46,-48,-8,-50,0,-22);x.bezierCurveTo(8,-50,46,-48,48,-20);x.bezierCurveTo(50,6,12,26,0,50);x.fill()},o:(x)=>{x.beginPath();x.moveTo(0,-52);x.quadraticCurveTo(14,-18,38,0);x.quadraticCurveTo(14,18,0,52);x.quadraticCurveTo(-14,18,-38,0);x.quadraticCurveTo(-14,-18,0,-52);x.fill()},p:(x)=>{for(const[a,b]of[[0,-26],[-24,10],[24,10]]){x.beginPath();x.arc(a,b,22,0,7);x.fill()}x.beginPath();x.moveTo(-5,0);x.quadraticCurveTo(-6,40,-20,52);x.lineTo(20,52);x.quadraticCurveTo(6,40,5,0);x.fill()}};
  const fundo=(x,w,h)=>{x.clearRect(0,0,w,h);x.beginPath();x.roundRect(2,2,w-4,h-4,22);x.fillStyle='#fffdf8';x.fill();x.strokeStyle='#cfc8ba';x.lineWidth=2;x.stroke()};
  const faces={},face=k=>faces[k]??=new T.MeshStandardMaterial({transparent:true,roughness:.55,map:cv(256,368,(x,w,h)=>{fundo(x,w,h);const n=k[1],v=k[0]==='0'?'10':k[0];x.fillStyle=/[co]/.test(n)?'#c8202f':'#16191d';const q=()=>{x.textAlign='center';x.font='800 64px Montserrat,Georgia,serif';x.fillText(v,42,68);x.save();x.translate(42,104);x.scale(.44,.44);np[n](x);x.restore()};q();x.save();x.translate(w,h);x.rotate(Math.PI);q();x.restore();x.save();x.translate(w/2,h/2);x.scale(1.35,1.35);np[n](x);x.restore()})});
  const verso=new T.MeshStandardMaterial({transparent:true,roughness:.55});const pinta=c=>{verso.map?.dispose();verso.map=cv(256,368,(x,w,h)=>{fundo(x,w,h);x.beginPath();x.roundRect(14,14,w-28,h-28,14);x.fillStyle=c;x.fill();x.save();x.clip();x.strokeStyle='#ffffff38';x.lineWidth=5;for(let i=-h;i<w+h;i+=26){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.moveTo(i+h,0);x.lineTo(i,h);x.stroke()}x.restore();x.fillStyle='#fff';x.beginPath();x.arc(w/2,h/2,42,0,7);x.fill();x.fillStyle=c;x.font='800 40px Montserrat,sans-serif';x.textAlign='center';x.fillText('JN',w/2,h/2+15)});verso.needsUpdate=true};pinta('#8c1c2b');
  const cg=new T.PlaneGeometry(.62,.89),L=['Ae','3p','Kc','7o','Qe','2c','Jp','4p','Ac','Ko','7c','3e','Qo','2p','Je','5c','0o','6e'];
  function carta(k){const g=new T.Group(),a=new T.Mesh(cg,face(k)),b=new T.Mesh(cg,verso);a.rotation.x=-Math.PI/2;b.rotation.x=Math.PI/2;a.position.y=.002;a.castShadow=b.castShadow=true;g.rotation.order='YXZ';g.add(a,b);return g}
  const baralho=new T.Group(),bd=new T.Mesh(new T.BoxGeometry(.6,.22,.87),mat(0xf3eee2,.8)),bt=carta('Ae');bd.position.y=.11;bd.castShadow=true;bt.rotation.z=Math.PI;bt.position.y=.226;baralho.add(bd,bt);S.add(baralho);
  // fichas
  for(const[x,z,c,n]of[[-1.55,-.35,0xd3261b,4],[-1.3,.05,0xf0ede4,6],[1.5,-.3,0x1b4fc4,5],[1.32,.12,0xe0a200,3]])for(let i=0;i<n;i++){const f=new T.Mesh(new T.CylinderGeometry(.15,.15,.045,28),mat(c,.45));f.position.set(x+Math.sin(i*9)*.012,.025+i*.047,z+Math.cos(i*7)*.012);f.castShadow=f.receiveShadow=true;S.add(f)}
  // cadeiras e lugares
  const cad=new T.Group();S.add(cad);let lug=[];
  const tag=()=>{const c=document.createElement('canvas');c.width=512;c.height=128;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false}));m.scale.set(2,.5,1);m.renderOrder=9;S.add(m);return{m,c,t,n:null}},tags=Array.from({length:6},tag);
  function escreve(q,n,ouro){if(q.n===n+ouro)return;q.n=n+ouro;q.m.visible=!!n;if(!n)return;const x=q.c.getContext('2d');x.clearRect(0,0,512,128);let z=58;do{x.font='800 '+z+'px Montserrat,sans-serif';z-=3}while(x.measureText(n).width>440&&z>22);const w=Math.min(500,x.measureText(n).width+56);x.fillStyle=ouro?'#f2c230':'#fff';x.beginPath();x.roundRect(256-w/2,16,w,96,30);x.fill();x.fillStyle='#14181d';x.textAlign='center';x.textBaseline='middle';x.fillText(n,256,67);q.t.needsUpdate=true}
  let maos=[],soltas=[],cfg='',tipo='',jogo='',N=4,passo=0,prox=0,nomes=[],ouro=-1;
  const P=(c,o)=>{c.userData.a=o;if(calm){c.position.set(o.x,o.y,o.z);c.rotation.set(0,o.r,o.f?Math.PI:0);c.visible=!o.o}return c};
  function monta(){
    for(const c of[...maos.flat(),...soltas])S.remove(c);maos=[];soltas=[];passo=0;prox=0;cad.clear();
    lug=Array.from({length:N},(_,i)=>i/N*Math.PI*2);
    for(const a of lug){const g=new T.Group(),as=new T.Mesh(new T.CylinderGeometry(.72,.68,.16,36),mat(0xe9dcc4,.8)),en=new T.Mesh(new T.TorusGeometry(.7,.09,12,30,Math.PI*.95),mat(0x6b3a1e,.45));as.position.y=-.95;en.rotation.set(-Math.PI/2,0,Math.PI*.025+Math.PI);en.position.y=-.25;en.scale.set(1,1,1);as.castShadow=en.castShadow=true;g.add(as,en);g.position.set(Math.sin(a)*4.05,0,Math.cos(a)*4.05);g.rotation.y=a;cad.add(g)}
    const k=jogo==='cacheta'?9:3;let z=0;
    if(tipo==='fim'){['Ae','Ac','Ao','Ap'].forEach((n,i)=>{const c=carta(n);S.add(P(c,{x:(i-1.5)*.5,y:.03+i*.008,z:.15+Math.abs(i-1.5)*.1,r:-(i-1.5)*.2,f:0}));c.position.set(0,1.5,0);soltas.push(c)})}
    else if(tipo==='espera'){for(let i=0;i<14;i++){const c=carta(L[i]);c.position.set(0,.02+i*.012,.2);S.add(P(c,{x:0,y:.02+i*.012,z:.2,r:0,f:1}));c.rotation.z=Math.PI;soltas.push(c)}}
    else{maos=lug.map((a,s)=>Array.from({length:k},(_,i)=>{const c=carta(L[z++%L.length]);S.add(c);c.position.set(.9,.3,-.2);c.rotation.z=Math.PI;return P(c,mao(s,i,k))}));const v=carta('4o');S.add(P(v,{x:.42,y:.01,z:-.75,r:Math.PI/2,f:0}));v.position.set(0,.3,-.75);soltas.push(v)}
    baralho.visible=tipo!=='espera';baralho.position.set(tipo==='fim'?0:-.1,0,-.75);
  }
  const mao=(s,i,k)=>{const a=lug[s],j=i-(k-1)/2,ab=k>3?.1:.24,r=2.28-Math.abs(j)*(k>3?.012:.05),lx=j*(k>3?.17:.36);return{x:Math.sin(a)*r+Math.cos(a)*lx,y:.012+i*.007,z:Math.cos(a)*r-Math.sin(a)*lx,r:a-j*ab,f:1}};
  function anda(t){ // de tempos em tempos alguém joga uma carta
    if(tipo==='espera'){const f=t%4.2,ab=f<1?f:f<2.6?1:f<3.4?1-(f-2.6)/.8:0;soltas.forEach((c,i)=>{const l=i%2?1:-1;c.userData.a={x:l*ab*.75,y:.02+(ab>.02&&ab<.98?Math.sin(ab*Math.PI)*.25:0)+i*.012,z:.2,r:l*ab*.35,f:1}});return}
    if(tipo!=='jogo'||t<prox)return;prox=t+1.5;const k=maos[0].length,s=passo%N,i=Math.floor(passo/N);
    if(i>=Math.min(3,k)){maos.forEach((m,s)=>m.forEach((c,i)=>{c.userData.a=mao(s,i,m.length)}));passo=0;prox=t+2;return}
    const c=maos[s][k-1-i],a=lug[s];c.userData.a={x:Math.sin(a)*.78,y:.03+passo*.01,z:.28+Math.cos(a)*.68,r:a+(passo%3-1)*.14,f:0};passo++;
  }
  let W=0,H=0,host=null,lift=0,t0=0,clock=0,raf=0,vis=true,ult=0,lento=0,dpr=Math.min(devicePixelRatio||1,1.75);
  function tam(){if(!host)return;const r=host.getBoundingClientRect();if(!r.width||!r.height)return;if(r.width!==W||r.height!==H){W=r.width;H=r.height;R.setPixelRatio(dpr);R.setSize(W,H,false);}
    const asp=W/H,f=Math.tan(cam.fov*Math.PI/360),d=Math.max(4.55/(f*asp),5.1/(f*1.16)*(1-lift*.2));cam.aspect=asp;cam.userData.d=Math.min(d,26);cam.setViewOffset(W,H,0,H*lift,W,H);cam.updateProjectionMatrix()}
  function quadro(now){raf=0;if(!host?.isConnected)return;const d=Math.min(.05,Math.max(0,(now-t0)/1e3||0));if(!calm&&now-ult<30&&t0){raf=requestAnimationFrame(quadro);return}ult=t0=now;clock+=d;tam();
    if(!calm)anda(clock);const e=1-Math.exp(-d*6);for(const c of[...maos.flat(),...soltas]){const a=c.userData.a,o=c.position,lg=Math.hypot(a.x-o.x,a.z-o.z);o.x+=(a.x-o.x)*e;o.z+=(a.z-o.z)*e;o.y+=(a.y+Math.min(.5,lg*.45)-o.y)*Math.min(1,e*1.5);c.rotation.y+=(a.r-c.rotation.y)*e;c.rotation.z+=((a.f?Math.PI:0)-c.rotation.z)*e}
    const g=calm?0:Math.sin(clock*.16)*.13,D=cam.userData.d,al=.98;cam.position.set(Math.sin(g)*D*Math.cos(al),D*Math.sin(al),Math.cos(g)*D*Math.cos(al));cam.lookAt(0,-.2,.1);
    tags.forEach((q,i)=>{const a=lug[i];if(a==null)return q.m.visible=false;q.m.visible=!!nomes[i];q.m.position.set(Math.sin(a)*3.25,.35,Math.cos(a)*3.25)});
    R.render(S,cam);if(el.style.opacity!=='1')el.style.opacity='1';lento=d>.045?lento+1:Math.max(0,lento-1);if(lento>40&&dpr>1){dpr=Math.max(1,dpr-.35);W=0;lento=0}
    if(!calm&&vis&&!document.hidden)raf=requestAnimationFrame(quadro)}
  const vai=()=>{if(!raf&&host){t0=0;raf=requestAnimationFrame(quadro)}};const ob=new IntersectionObserver(v=>{vis=v[0].isIntersecting;if(vis)vai()});addEventListener('resize',vai);document.addEventListener('visibilitychange',()=>{if(!document.hidden)vai()});
  window.mesa={mount(h,l){lift=l;if(h!==host){ob.disconnect();host=h;h.append(el);ob.observe(h)}vai()},cor(c){if(c!==mesa.c){mesa.c=c;pinta(c);vai()}},
    cena(t,j,ns,o=-1){const n=Math.max(2,Math.min(6,ns.length||4)),k=[t,j,n].join();nomes=ns;ouro=o;if(k!==cfg){cfg=k;tipo=t;jogo=j;N=n;monta()}tags.forEach((q,i)=>escreve(q,ns[i]||'',i===o));vai()},joga(){prox=0;vai()}};
  document.fonts?.ready.then(()=>{tags.forEach(q=>q.n=null);tags.forEach((q,i)=>escreve(q,nomes[i]||'',i===ouro));for(const k in faces){faces[k].map.dispose();delete faces[k]}cfg&&monta();vai()});
  dispatchEvent(new Event('mesa'));
})();

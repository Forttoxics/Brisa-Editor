const $=i=>document.getElementById(i),v=$('v'),out=$('out'),x=out.getContext('2d'),src=document.createElement('canvas'),gc=document.createElement('canvas'),gl=gc.getContext('webgl');
const S=[['br','Brillo',-50,50],['ct','Contraste',-50,50],['sa','Saturación',-100,100],['wa','Calidez',-50,50],['fa','Desvanecido',0,50],['vi','Viñeta',0,100],['vol','Volumen',0,100]];
const F={Original:{},Cálido:{wa:25,sa:10},Frío:{wa:-25,ct:8},Vintage:{wa:20,sa:-30,fa:25,vi:45},Cine:{ct:22,sa:-12,vi:55},Vivo:{sa:45,ct:12},Suave:{br:8,ct:-15,fa:18},'B y N':{sa:-100,ct:15}};
let val={vol:100},rot=0,mir=false,exporting=false,rec,blob,ac,gain,dest;
$('sl').innerHTML=S.map(([k,n,a,b])=>`<label class="s">${n}<input type="range" id="${k}" min="${a}" max="${b}"></label>`).join('');
function setF(o){S.forEach(([k])=>{if(k!='vol')val[k]=o[k]||0;$(k).value=val[k]})}
S.forEach(([k])=>$(k).oninput=e=>{val[k]=+e.target.value;if(gain)gain.gain.value=val.vol/100;else v.volume=val.vol/100});
for(const n in F){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{setF(F[n]);[...$('filters').children].forEach(c=>c.setAttribute('aria-pressed',c==b))};$('filters').append(b)}
setF({});
if(gl){const p=gl.createProgram();[[gl.VERTEX_SHADER,'attribute vec2 p;uniform vec2 c;uniform float r,m;varying vec2 u,o;void main(){gl_Position=vec4(p,0,1);o=p*.5;vec2 q=vec2(o.x,-o.y)*c;q.x*=m;float s=sin(r),k=cos(r);u=vec2(k*q.x+s*q.y,-s*q.x+k*q.y)+.5;}'],
[gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D t;uniform float br,ct,sa,wa,fa,vi,fx,tm,fd;varying vec2 u,o;bool is(float k){return abs(fx-k)<.5;}float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec2 p=u;float d=0.;if(is(1.)){p.x+=step(.8,rnd(vec2(floor(p.y*20.),floor(tm*8.))))*.05;d=.012;}if(is(2.)){p.x+=sin(p.y*90.+tm*8.)*.002;d=.006;}if(is(3.))p=(floor(p*90.)+.5)/90.;if(is(4.))p=(p-.5)/(1.+.1*abs(sin(tm*4.)))+.5;if(is(5.))p=(p-.5)*.95+.5+.012*vec2(sin(tm*37.),cos(tm*29.));vec3 c=texture2D(t,p).rgb;c.r=texture2D(t,p+vec2(d,0)).r;c.b=texture2D(t,p-vec2(d,0)).b;if(is(6.)){c=vec3(0);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(t,p+vec2(i,j)*.007).rgb/9.;}if(is(2.))c*=.9+.1*sin(o.y*900.);if(is(2.)||is(7.))c+=(rnd(o+fract(tm))-.5)*.15;c=(c-.5)*(1.+ct)+.5+br*.6;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.+sa);c+=vec3(wa,wa*.2,-wa)*.3;c=c*(1.-fa*.5)+fa*.3;c*=1.-vi*smoothstep(.25,.75,length(o));gl_FragColor=vec4(c*fd,1);}']].forEach(([t,s])=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h)});
gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
var U=n=>gl.getUniformLocation(p,n)}else $('msg').textContent='Este navegador no permite los filtros. Prueba con otro.';
const even=n=>Math.max(2,Math.round(n/2)*2);
function draw(){
 if(!gl||!v.videoWidth||v.readyState<2)return;
 const max=exporting?+$('q').value:960,k=Math.min(1,max/Math.max(v.videoWidth,v.videoHeight)),w=even(v.videoWidth*k),h=even(v.videoHeight*k);
 if(src.width!=w||src.height!=h){src.width=w;src.height=h}
 src.getContext('2d').drawImage(v,0,0,w,h);
 const c0=clips[0]||{w,h},k0=Math.min(1,max/Math.max(c0.w,c0.h)),bw=rot%2?c0.h*k0:c0.w*k0,bh=rot%2?c0.w*k0:c0.h*k0,A=+$('asp').value||bw/bh,W=even(Math.min(bw,A*bh)),H=even(Math.min(bh,bw/A)),rw=rot%2?h:w,rh=rot%2?w:h,cx=Math.min(1,A*rh/rw),cy=Math.min(1,rw/(A*rh));
 if(out.width!=W||out.height!=H){out.width=gc.width=W;out.height=gc.height=H}
 gl.viewport(0,0,W,H);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
 gl.uniform2f(U('c'),cx,cy);gl.uniform1f(U('r'),rot*Math.PI/2);gl.uniform1f(U('m'),mir?-1:1);
 ['br','ct','sa','wa','fa','vi'].forEach(n=>gl.uniform1f(U(n),val[n]/100));
 const sp=+$('spd').value,t=now()/sp,end=total()/sp;
 gl.uniform1f(U('fx'),+$('fx').value);gl.uniform1f(U('tm'),v.currentTime%60);gl.uniform1f(U('fd'),$('fx').value=='8'&&(exporting||!v.paused)?Math.max(0,Math.min(1,t/.8,(end-t)/.8)):1);
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);x.drawImage(gc,0,0);
 if($('txt').value){x.font=`700 ${W*.075}px 'Bricolage Grotesque',sans-serif`;x.textAlign='center';x.shadowColor='#0009';x.shadowBlur=W*.015;x.fillStyle=$('col').value;x.fillText($('txt').value,W/2,H*$('ty').value/100,W*.92);x.shadowBlur=0}
}
const M=[['mv','Volumen',0,150,80],['off','Empezar canción en (s)',0,300,0],['de','Entra en el segundo',0,60,0],['fi','Aparecer (s)',0,10,1],['fo','Desvanecer (s)',0,10,2],['lo','Graves',-12,12,0],['mi','Medios',-12,12,0],['hi','Agudos',-12,12,0],['ec','Eco',0,70,0],['ms','Velocidad',50,150,100]];
$('au').innerHTML=M.map(([k,n,a,b,d])=>`<label class="s">${n}<input type="range" id="${k}" min="${a}" max="${b}" value="${d}"></label>`).join('');
const mu=new Audio();let mg,eq,eg,loopM=false;
const n=k=>+$(k).value;
$('mf').onchange=e=>{const f=e.target.files[0];if(!f)return;URL.revokeObjectURL(mu.src);mu.src=URL.createObjectURL(f);$('mn').textContent=f.name};
$('mdel').onclick=()=>{mu.pause();mu.removeAttribute('src');mu.load();$('mf').value='';$('mn').textContent='Sin música'};
mu.onloadedmetadata=()=>$('off').max=Math.floor(mu.duration);
$('loop').onclick=()=>$('loop').setAttribute('aria-pressed',loopM=!loopM);
const unlock=()=>{if(mu.src&&mu.paused){mu.play().catch(()=>{});mu.pause()}};
function music(){
 if(!mu.src||!mu.duration)return;
 const sp=+$('spd').value,t=now()/sp,end=total()/sp,rate=n('ms')/100;
 let pos=n('off')+(t-n('de'))*rate;if(loopM)pos=n('off')+(pos-n('off'))%Math.max(.1,mu.duration-n('off'));
 const g=n('mv')/100*Math.max(0,Math.min(1,(t-n('de'))/(n('fi')||.01),(end-t)/(n('fo')||.01)));
 if(mg){mg.gain.value=g;eq.forEach((q,i)=>q.gain.value=n(['lo','mi','hi'][i]));eg.gain.value=n('ec')/100}else mu.volume=Math.min(1,g);
 if(sw||v.paused||v.seeking||t<n('de')||pos>=mu.duration){mu.pause();return}
 mu.playbackRate=rate;if(mu.paused||Math.abs(mu.currentTime-pos)>.35)mu.currentTime=pos;if(mu.paused)mu.play().catch(()=>{});
}

let clips=[],cur=0,sw=false;
const len=c=>c.b-c.a,total=()=>clips.reduce((t,c)=>t+len(c),0),now=()=>clips[cur]?clips.slice(0,cur).reduce((t,c)=>t+len(c),0)+v.currentTime-clips[cur].a:0;
const ev=(el,n)=>new Promise(r=>{el.addEventListener(n,r,{once:true});setTimeout(r,4000)});
function strip(){$('clips').replaceChildren(...clips.map((c,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'. '+c.name;b.setAttribute('aria-pressed',i==cur);b.onclick=()=>{v.pause();load(i)};return b}));$('exp').disabled=!gl||!clips.length}
async function load(i){
 sw=true;cur=i;const c=clips[i],m=ev(v,'loadedmetadata');v.src=c.url;v.load();await m;
 ['a','b','seek'].forEach(k=>$(k).max=c.dur);$('a').value=c.a;$('b').value=c.b;
 const k=ev(v,'seeked');v.currentTime=c.a+.01;await k;v.playbackRate=+$('spd').value;sw=false;strip()
}
function probe(f){return new Promise(res=>{const t=document.createElement('video'),url=URL.createObjectURL(f);t.preload='metadata';t.muted=true;t.playsInline=true;
 t.onloadedmetadata=()=>res({url,name:f.name,dur:t.duration,a:0,b:t.duration,w:t.videoWidth,h:t.videoHeight});t.onerror=()=>res(null);t.src=url;t.load()})}
$('f').onchange=async e=>{const files=[...e.target.files];e.target.value='';if(!files.length)return;$('msg').textContent='Cargando…';
 const first=!clips.length;let bad=0;for(const f of files){const c=await probe(f);c?clips.push(c):bad++}
 if(clips.length&&first){await load(0);try{v.muted=true;await v.play();v.pause()}catch{}v.muted=false}
 strip();$('msg').textContent=bad?bad+' video(s) no se pudieron abrir. Prueba con MP4.':clips.length+' clip(s) listos.'};
function move(d){const j=cur+d;if(!clips[cur]||!clips[j])return;[clips[cur],clips[j]]=[clips[j],clips[cur]];cur=j;strip()}
$('left').onclick=()=>move(-1);$('right').onclick=()=>move(1);
$('del').onclick=()=>{if(!clips.length)return;v.pause();clips.splice(cur,1);if(clips.length)load(Math.min(cur,clips.length-1));else{cur=0;v.removeAttribute('src');v.load();x.clearRect(0,0,out.width,out.height);strip()}};
async function next(){
 if(cur>=clips.length-1){v.pause();if(exporting&&rec.state!='inactive')rec.stop();return}
 v.pause();if(exporting)rec.pause();const was=exporting;await load(cur+1);if(was){if(!exporting)return;draw();rec.resume()}v.play()
}
document.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-b]').forEach(o=>o.setAttribute('aria-pressed',o==b));document.querySelectorAll('[data-t]').forEach(d=>d.hidden=d.dataset.t!=b.dataset.b)});
(function loop(){
 draw();music();
 if(v.duration&&!sw&&clips[cur]){const b=clips[cur].b,end=v.ended||v.currentTime>=b;
  if(exporting&&rec?.state=='recording'){$('pg').value=now()/total();$('ot').textContent='Exportando '+Math.min(100,Math.round($('pg').value*100))+' %. No cambies de pestaña.';if(end)next()}
  else if(!exporting&&end&&(!v.paused||v.ended&&cur<clips.length-1))next();
 $('seek').value=v.currentTime;$('time').textContent=v.currentTime.toFixed(1)+' s';$('play').textContent=v.paused?'Reproducir':'Pausar'}
 requestAnimationFrame(loop)})();
function audio(){if(ac){ac.resume();return}try{ac=new AudioContext();const s=ac.createMediaElementSource(v);gain=ac.createGain();gain.gain.value=val.vol/100;v.volume=1;dest=ac.createMediaStreamDestination();s.connect(gain);gain.connect(ac.destination);gain.connect(dest);
eq=[['lowshelf',200],['peaking',1000],['highshelf',4000]].map(([t,f])=>{const q=ac.createBiquadFilter();q.type=t;q.frequency.value=f;return q});
mg=ac.createGain();const d=ac.createDelay();d.delayTime.value=.25;eg=ac.createGain();eg.gain.value=0;
ac.createMediaElementSource(mu).connect(eq[0]).connect(eq[1]).connect(eq[2]).connect(mg);mg.connect(d).connect(eg).connect(d);
[mg,eg].forEach(o=>{o.connect(ac.destination);o.connect(dest)})}catch{}}
$('play').onclick=async()=>{if(!clips.length||sw)return;audio();unlock();if(!v.paused)return v.pause();if(v.currentTime>=clips[cur].b-.05||v.ended){await load(cur==clips.length-1?0:cur)}v.playbackRate=+$('spd').value;v.play()};
$('spd').onchange=()=>v.playbackRate=+$('spd').value;
$('seek').oninput=e=>v.currentTime=+e.target.value;
$('a').oninput=$('b').oninput=e=>{const a=$('a'),b=$('b');if(+b.value-+a.value<.2){if(e.target==a)a.value=b.value-.2;else b.value=+a.value+.2}v.currentTime=+e.target.value;const c=clips[cur];if(c){c.a=+a.value;c.b=+b.value}};
$('rot').onclick=()=>rot=(rot+1)%4;
$('mir').onclick=()=>$('mir').setAttribute('aria-pressed',mir=!mir);
function stop(m){exporting=false;v.pause();if(rec?.state=='recording'){rec.onstop=null;rec.stop()}$('over').hidden=true;$('res').pause();if(m)$('msg').textContent=m}
if(matchMedia('(pointer:fine)').matches){$('q').insertAdjacentHTML('beforeend','<option value="2560">1440p</option><option value="3840">4K</option><option value="4096">Máxima (la del original)</option>');$('fps').insertAdjacentHTML('beforeend','<option>60</option>')}
const full=on=>{$('view').classList.toggle('full',on);if(on)$('view').requestFullscreen?.().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen()};
$('fs').onclick=()=>full(true);$('x').onclick=()=>full(false);document.onfullscreenchange=()=>{if(!document.fullscreenElement)full(false)};
$('close').onclick=()=>stop();
document.onvisibilitychange=()=>{if(document.hidden&&exporting&&rec?.state!='inactive')stop('Exportación cancelada porque saliste de la pantalla.')};
$('exp').onclick=async()=>{
 if(!window.MediaRecorder||!out.captureStream){$('msg').textContent='Este navegador no puede exportar. Prueba con Chrome o Safari actualizados.';return}
 audio();unlock();v.pause();exporting=true;$('over').hidden=false;$('res').hidden=$('save').hidden=true;$('pg').hidden=false;$('pg').value=0;$('ot').textContent='Preparando…';$('close').textContent='Cancelar';
 try{
  await load(0);if(!exporting)return;draw();
  const type=['video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)),st=out.captureStream(+$('fps').value);
  dest?.stream.getAudioTracks().forEach(t=>st.addTrack(t));
  const parts=[];rec=new MediaRecorder(st,{mimeType:type,videoBitsPerSecond:Math.max(5e6,Math.min(8e7,out.width*out.height*+$('fps').value*.18))});
  rec.onerror=()=>stop('Tu equipo no aguantó esa calidad. Prueba una menor.');
  rec.ondataavailable=e=>parts.push(e.data);
  rec.onstop=()=>{exporting=false;blob=new Blob(parts,{type});$('res').src=URL.createObjectURL(blob);$('res').hidden=$('save').hidden=false;$('pg').hidden=true;$('ot').textContent='Tu video está listo';$('close').textContent='Volver'};
  v.playbackRate=+$('spd').value;rec.start(1000);await v.play();
 }catch{stop('No se pudo exportar. Prueba en 720p.')}
};
$('save').onclick=async()=>{const name='brisa.'+(blob.type.includes('mp4')?'mp4':'webm');
 try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()}
 catch{$('ot').textContent='No se pudo guardar aquí. Abre la página en el navegador.'}};

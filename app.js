const $=s=>document.querySelector(s),val=n=>$(`input[name=${n}]:checked`).value,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cars=2;const DW={1:96,2:164,3:232};
// Where each place sits on the 700 by 600 drawing: x, y, width, height
const SHAPE={patio:()=>[122,56,196,116],deck:()=>[362,66,196,106],drive:()=>[442-DW[cars]/2,402,DW[cars],124],walk:()=>[176,402,82,124],side:()=>[0,530,700,70]};
const on=Object.fromEntries(Object.keys(SURF).map(k=>[k,!!SURF[k][3]])),feet=k=>k==='drive'?CARS[cars]:SURF[k][1],price=k=>Math.round(feet(k)*SURF[k][2]/ROUND)*ROUND;
const picked=()=>Object.keys(SURF).filter(k=>on[k]),raw=()=>picked().reduce((a,k)=>a+price(k),0),bill=()=>picked().length?Math.max(MINIMUM,raw()):0;
// Clean surfaces, drawn under the dirt
function ground(){const r=(k,f,extra)=>{const[x,y,w,h]=SHAPE[k]();return`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>${extra(x,y,w,h)}</g>`},
 line=(d,c,s=2)=>`<path d="${d}" stroke="${c}" stroke-width="${s}"/>`;
 $('#ground').innerHTML=
 r('patio','#f0b08c',(x,y,w,h)=>{let s='';for(let j=0;j*29<h;j++){if(j)s+=line(`M${x} ${y+j*29}h${w}`,'#d98d67');for(let i=0;i<6;i++){const X=x+i*39+(j%2?20:0);if(X>x&&X<x+w)s+=line(`M${X} ${y+j*29}v${Math.min(29,h-j*29)}`,'#d98d67')}}return s})+
 r('deck','#e2a45c',(x,y,w,h)=>{let s='';for(let i=15;i<h;i+=15)s+=line(`M${x} ${y+i}h${w}`,'#bd7d38');return s})+
 r('walk','#f3efe2',(x,y,w,h)=>line(`M${x} ${y+41}h${w}M${x} ${y+82}h${w}`,'#d3cdb9'))+
 r('drive','#f3efe2',(x,y,w,h)=>line(`M${x} ${y+62}h${w}`+(cars>1?`M${x+w/cars} ${y}v${h}`:'')+(cars>2?`M${x+2*w/cars} ${y}v${h}`:''),'#d3cdb9'))+
 r('side','#f3efe2',(x,y,w,h)=>{let s='';for(let i=70;i<w;i+=70)s+=line(`M${i} ${y}v${h}`,'#d3cdb9');return s})}
// Dirt: one canvas per place, two dots per drawing unit
const S=2,cx={},wet={};
function soil(k,clean){const c=cx[k].canvas,x=cx[k];let n=k.length*97+c.width;const R=()=>(n=(n*16807+11)%2147483647)/2147483647;x.globalCompositeOperation='source-over';x.clearRect(0,0,c.width,c.height);wet[k]=new Set();if(clean)return;
 x.fillStyle=k==='deck'?'#7d705c':'#8a8468';x.fillRect(0,0,c.width,c.height);const m=c.width*c.height/2600;for(let i=0;i<m;i++){x.fillStyle=['#6f6a4f55','#5d684855','#a39c7c44','#4f4a3a40'][i%4];x.beginPath();x.ellipse(R()*c.width,R()*c.height,14+R()*44,10+R()*28,R()*3,0,7);x.fill()}}
function scrub(k,X,Y,r){const x=cx[k];x.globalCompositeOperation='destination-out';x.beginPath();x.arc(X*S,Y*S,r*S,0,7);x.fill()}
function build(){$('#spots').innerHTML=Object.keys(SURF).map(k=>{const[x,y,w,h]=SHAPE[k]();return`<button type="button" class="spot" data-k="${k}" style="left:${x/7}%;top:${y/6}%;width:${w/7}%;height:${h/6}%"><canvas width="${w*S}" height="${h*S}"></canvas></button>`}).join('');
 document.querySelectorAll('.spot').forEach(b=>{const k=b.dataset.k;cx[k]=b.firstChild.getContext('2d');soil(k,on[k])});ground();draw()}
function finish(k,X,Y){on[k]=true;draw();const[,,w,h]=SHAPE[k](),far=Math.hypot(w,h)+30,cv=cx[k];if(calm){soil(k,true);return}const t0=performance.now();
 (function grow(t){if(!on[k]||cx[k]!==cv)return;const p=Math.min(1,Math.max(0,t-t0)/420);if(p===1){soil(k,true);return}scrub(k,X,Y,24+far*p*p);requestAnimationFrame(grow)})(t0);setTimeout(()=>on[k]&&cx[k]===cv&&soil(k,true),650)}
function draw(){const n=picked().length,r=raw(),t=bill();document.querySelectorAll('.spot').forEach(b=>{const k=b.dataset.k;b.setAttribute('aria-pressed',on[k]);b.setAttribute('aria-label',`${SURF[k][0]}, $${price(k)}`)});
 const names=picked().map(k=>SURF[k][0].toLowerCase()),say=names.length>1?names.slice(0,-1).join(', ')+' and '+names.at(-1):names[0]||'';
 document.body.classList.toggle('from',FROM&&t>0);$('#total').textContent='$'+t;$('#count').textContent=!n?'Wash something to start':r<MINIMUM?`Minimum visit. Add $${MINIMUM-r} of washing free.`:n>1?`${n} places washed`:SURF[picked()[0]][0]+' washed';
 $('#sum').textContent=n?`${say[0].toUpperCase()+say.slice(1)}, about ${picked().reduce((a,k)=>a+feet(k),0)} square feet. ${FROM?'From ':''}$${t}.`:'Nothing picked yet. Go back up and wash something.';
 $('#rates').innerHTML=Object.keys(SURF).map(k=>`<tr><th scope="row">${SURF[k][0]}</th><td>${feet(k)}</td><td>$${price(k)}</td></tr>`).join('');$('#ask').disabled=!n;$('#done').textContent=''}
// Dragging. A place counts once enough of it is washed, or when you let go after a real swipe.
let drag=null;const map=$('#map');
const spot=e=>{const b=map.getBoundingClientRect();return[(e.clientX-b.left)/b.width*700,(e.clientY-b.top)/b.height*600]};
function wash(x,y){for(const k in SURF){if(on[k])continue;const[a,b,w,h]=SHAPE[k](),X=x-a,Y=y-b;if(X<-26||Y<-26||X>w+26||Y>h+26)continue;scrub(k,X,Y,26);let all=0;for(let i=6;i<w;i+=12)for(let j=6;j<h;j+=12){all++;if(Math.hypot(i-X,j-Y)<26)wet[k].add(i*1000+j)}drag.hit[k]=[X,Y,wet[k].size/all];if(wet[k].size/all>.5)finish(k,X,Y)}}
function wand(p){map.classList.toggle('live',!!p);if(p)$('#wand').setAttribute('transform',`translate(${p[0]} ${p[1]})`)}
map.addEventListener('pointerdown',e=>{const b=e.target.closest('.spot');if(!b||e.button)return;const p=spot(e);drag={k:b.dataset.k,from:p,last:p,far:0,hit:{},id:e.pointerId};try{map.setPointerCapture(e.pointerId)}catch{}wand(p)});
map.addEventListener('pointermove',e=>{const p=spot(e);if(!drag){if(e.pointerType==='mouse')wand(e.target.closest('.spot')?p:null);return}if(e.pointerId!==drag.id)return;wand(p);const d=Math.hypot(p[0]-drag.last[0],p[1]-drag.last[1]);drag.far+=d;if(drag.far<8)return;for(let i=0,n=Math.ceil(d/10)||1;i<=n;i++)wash(drag.last[0]+(p[0]-drag.last[0])*i/n,drag.last[1]+(p[1]-drag.last[1])*i/n);drag.last=p});
let skip=false;function end(e){if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(e.pointerType!=='mouse')wand(null);if(d.far<8){if(e.type==='pointerup')toggle(d.k,d.from)}else for(const k in d.hit)if(!on[k])d.hit[k][2]>.15?finish(k,d.hit[k][0],d.hit[k][1]):soil(k,false);skip=true;setTimeout(()=>skip=false,60)}
map.addEventListener('pointerup',end);map.addEventListener('pointercancel',end);map.addEventListener('pointerleave',()=>drag||wand(null));
function toggle(k,p){if(on[k]){on[k]=false;soil(k,false);draw()}else{const[a,b,w,h]=SHAPE[k]();finish(k,p?p[0]-a:w/2,p?p[1]-b:h/2)}}
map.addEventListener('click',e=>{const b=e.target.closest('.spot');if(b&&!skip)toggle(b.dataset.k)}); // keyboard and screen readers
$('#cars').innerHTML=Object.keys(CARS).map(n=>`<label><input type="radio" name="cars" value="${n}" ${+n===cars?'checked':''}><span>${n}</span></label>`).join('');
$('#cars').addEventListener('change',()=>{cars=+val('cars');build()});
$('#rule').textContent=`Concrete is $${SURF.drive[2].toFixed(2)} a square foot and wood is $${SURF.deck[2].toFixed(2)}, to the nearest $${ROUND}. The smallest visit is $${MINIMUM}.`;
const now=new Date(),days=[];for(let d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);days.length<10;d.setDate(d.getDate()+1))if(!CLOSED.includes(d.getDay())&&!HOLIDAYS.includes(`${d.getMonth()+1}-${d.getDate()}`))days.push(new Date(d));
const f=(d,o)=>d.toLocaleDateString('en-US',o);
$('#days').innerHTML=days.map((d,i)=>`<label><input type="radio" name="day" value="${f(d,{weekday:'long',month:'long',day:'numeric'})}" ${i?'':'checked'}><span>${f(d,{weekday:'short'})}<em>${d.getDate()}</em>${f(d,{month:'short'})}</span></label>`).join('');
$('#book').addEventListener('change',()=>$('#done').textContent='');
$('#book').addEventListener('submit',e=>{e.preventDefault();const when=`${val('day')}, ${val('time')}`,out=$('#done');
 if(!EMAIL&&!PHONE){out.textContent=`${when}. This is a sample, so nothing was booked. A real site would ask for your name and address here.`;return}
 const text=`Hi, I'd like some pressure washing on ${when}.\n${$('#sum').textContent}\n\nName:\nAddress:\nPhone:`,mail=`mailto:${EMAIL}?subject=${encodeURIComponent('Pressure washing, '+when)}&body=${encodeURIComponent(text)}`;
 const sms=`sms:${PHONE}?&body=${encodeURIComponent(text)}`,first=EMAIL?mail:sms;
 out.textContent=`Your ${EMAIL?'email':'texting'} app should open with ${when} filled in. Add your name and address, then press send. We book it when we reply. `;
 const add=(t,u)=>{const l=document.createElement('a');l.href=u;l.textContent=t;out.append(l,' ')};
 add(EMAIL?'Open the email again':'Open the text again',first);if(EMAIL&&PHONE)add('Text it instead',sms);
 (window.openMail||(u=>location.href=u))(first)});
build();

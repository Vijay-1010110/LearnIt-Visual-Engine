import"./modulepreload-polyfill-B5Qt9EMX.js";import{c as va,d as ha,W as xa,L,P as Hn,C as st,R as ht,A as Ae,e as Jn,a as ya,E as xt,f as Ea}from"./VisualScene-CQBUNvPk.js";import{C as wa}from"./WebComponents-CpNiDOJh.js";import{C as $a,O as Ia}from"./OrbitControls-9gtxVnzj.js";const Dn=document.getElementById("stage"),Qn=document.getElementById("tab-integral"),Kn=document.getElementById("tab-complex"),ea=document.getElementById("tab-surface"),ta=document.getElementById("tab-fourier"),na=document.getElementById("tab-rectangle"),aa=document.getElementById("tab-vectors"),sa=document.getElementById("tab-matrices"),Tt=document.getElementById("btn-canvas"),_t=document.getElementById("btn-webgl"),Vt=document.getElementById("hud-backend"),On=document.getElementById("hud-fps"),Sa=document.getElementById("hud-frame-time"),Q=document.getElementById("hud-module"),Fe=document.getElementById("hud-extra"),et=document.getElementById("controls-panel");let ot="integral";const n=va(Dn,{width:1280,height:720,backgroundColor:"#03060f"});let pn=0,mn=performance.now();function bn(e){return 2+1.2*Math.sin(e)+.25*e}function Pa(e,t){const a=r=>2*r-1.2*Math.cos(r)+.125*r*r;return a(t)-a(e)}let Ze=16,fn=1,it=7,je="midpoint";const vn=80,Ot=[];let gn=[];function La(){n.scene.root.children.length=0,n.text("Definite Integral as Limit of Riemann Sums",{fontSize:20,fontWeight:"700",color:"#38bdf8"}).at(640,48),n.text("∫ₐᵇ f(x) dx = lim (N→∞) ∑ f(xᵢ*) Δx",{fontSize:14,fontWeight:"600",color:"#94a3b8"}).at(640,76),n.line({start:[160,540],end:[1120,540],color:"#475569",width:2}),n.line({start:[200,570],end:[200,140],color:"#475569",width:2}),n.text("x",{fontSize:14,color:"#94a3b8"}).at(1135,540),n.text("y",{fontSize:14,color:"#94a3b8"}).at(200,125),Ot.length=0;for(let e=0;e<vn;e++){const t=new L({start:[0,0],end:[0,0],color:"#f59e0b",width:3,cap:"round"});Ot.push(t),n.scene.createEntity(`CurveSeg_${e}`).addPrimitive(t)}Gt()}function Dt(e){return 200+e*110}function qn(e){return 540-e*65}function Gt(){const a=7.3/vn;for(let l=0;l<vn;l++){const s=.5+l*a,d=s+a,f=bn(s),g=bn(d);Ot[l].start.set(Dt(s),qn(f)),Ot[l].end.set(Dt(d),qn(g))}for(const l of gn){const s=n.scene.root.children.find(d=>d.primitives.includes(l));s&&n.scene.root.removeChild(s)}gn=[];const r=(it-fn)/Ze;let o=0;for(let l=0;l<Ze;l++){const s=fn+l*r,d=s+r;let f=s;je==="right"?f=d:je==="midpoint"&&(f=(s+d)*.5);const g=bn(f);o+=g*r;const v=Dt(s),F=Dt(d)-v,k=g*65,J=540-k*.5,G=v+F*.5,A=new ht({width:F-1,height:k,fill:"rgba(56, 189, 248, 0.38)",stroke:"#38bdf8",strokeWidth:1.5,anchor:[.5,.5]}),se=n.scene.createEntity(`Rect_${l}`);se.transform.setPosition(G,J),se.addPrimitive(A),gn.push(A)}const i=Pa(fn,it),c=Math.abs(o-i);Fe.innerHTML=`
    <div>Subdivisions: <span class="val">${Ze}</span> | Method: <span class="val">${je.toUpperCase()}</span></div>
    <div>Approx Area S_N: <span class="val" style="color: #38bdf8;">${o.toFixed(4)}</span></div>
    <div>Exact Integral: <span class="val" style="color: #4ade80;">${i.toFixed(4)}</span></div>
    <div>Error |Δ|: <span class="val" style="color: ${c<.05?"#4ade80":"#f59e0b"};">${c.toFixed(4)}</span></div>
  `}function Fa(){et.innerHTML=`
    <div style="font-size: 0.85rem; font-weight: 700; color: #38bdf8; margin-bottom: 12px;">Riemann Integration Controls</div>
    
    <div class="param-group">
      <div class="param-label">
        <span>Subdivisions (N)</span>
        <span id="label-n" style="color: #38bdf8;">${Ze}</span>
      </div>
      <input type="range" id="slider-n" class="param-slider" min="4" max="64" step="2" value="${Ze}" />
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Interval Boundary (b)</span>
        <span id="label-b" style="color: #38bdf8;">${it.toFixed(1)}</span>
      </div>
      <input type="range" id="slider-b" class="param-slider" min="3.0" max="7.5" step="0.2" value="${it}" />
    </div>

    <div class="param-group">
      <div class="param-label"><span>Riemann Rule</span></div>
      <select id="select-method">
        <option value="left" ${je==="left"?"selected":""}>Left Riemann Sum</option>
        <option value="right" ${je==="right"?"selected":""}>Right Riemann Sum</option>
        <option value="midpoint" ${je==="midpoint"?"selected":""}>Midpoint Rule (Recommended)</option>
      </select>
    </div>

    <div style="font-size: 0.72rem; color: #94a3b8; line-height: 1.4; margin-top: 14px; background: rgba(30, 41, 59, 0.6); padding: 8px; border-radius: 6px;">
      💡 As <b>N → ∞</b>, the discrete rectangle sum converges directly to the continuous definite integral with zero error.
    </div>
  `,document.getElementById("slider-n").addEventListener("input",e=>{Ze=parseInt(e.target.value),document.getElementById("label-n").textContent=Ze.toString(),Gt()}),document.getElementById("slider-b").addEventListener("input",e=>{it=parseFloat(e.target.value),document.getElementById("label-b").textContent=it.toFixed(1),Gt()}),document.getElementById("select-method").addEventListener("change",e=>{je=e.target.value,Gt()})}let U=3.5,N=1.8,Z=-1.2,j=3;const V=55,C={x:640,y:400};let hn,xn,yn,qt,Ut,oa,ia,ra;function Ca(){n.scene.root.children.length=0,n.text("Vector Addition & Parallelogram Law",{fontSize:20,fontWeight:"700",color:"#38bdf8"}).at(640,48),n.text("w⃗ = u⃗ + v⃗ (Head-to-Tail Triangle & Parallelogram Rule)",{fontSize:14,color:"#94a3b8"}).at(640,76);for(let i=-8;i<=8;i++)n.line({start:[C.x+i*V,120],end:[C.x+i*V,680],color:i===0?"#64748b":"rgba(51, 65, 85, 0.4)",width:i===0?2:1});for(let i=-5;i<=5;i++)n.line({start:[200,C.y+i*V],end:[1080,C.y+i*V],color:i===0?"#64748b":"rgba(51, 65, 85, 0.4)",width:i===0?2:1});qt=new Ae({start:[0,0],end:[0,0],color:"rgba(52, 211, 153, 0.4)",width:2,headLength:10}),n.scene.createEntity("GhostV").addPrimitive(qt),Ut=new Ae({start:[0,0],end:[0,0],color:"rgba(56, 189, 248, 0.4)",width:2,headLength:10}),n.scene.createEntity("GhostU").addPrimitive(Ut),hn=new Ae({start:[C.x,C.y],end:[C.x+U*V,C.y-N*V],color:"#38bdf8",width:3.5,headLength:14}),n.scene.createEntity("VecU").addPrimitive(hn),xn=new Ae({start:[C.x,C.y],end:[C.x+Z*V,C.y-j*V],color:"#34d399",width:3.5,headLength:14}),n.scene.createEntity("VecV").addPrimitive(xn),yn=new Ae({start:[C.x,C.y],end:[C.x+(U+Z)*V,C.y-(N+j)*V],color:"#f59e0b",width:4,headLength:16}),n.scene.createEntity("VecW").addPrimitive(yn),oa=n.text("u⃗",{fontSize:14,color:"#38bdf8",fontWeight:"700"}),ia=n.text("v⃗",{fontSize:14,color:"#34d399",fontWeight:"700"}),ra=n.text("w⃗ = u⃗ + v⃗",{fontSize:14,color:"#fef3c7",background:"rgba(245, 158, 11, 0.35)",padding:4,fontWeight:"700"}),ye()}function ye(){const e=C.x+U*V,t=C.y-N*V,a=C.x+Z*V,r=C.y-j*V,o=C.x+(U+Z)*V,i=C.y-(N+j)*V;hn.end.set(e,t),xn.end.set(a,r),yn.end.set(o,i),qt.start.set(e,t),qt.end.set(o,i),Ut.start.set(a,r),Ut.end.set(o,i),oa.at(e+10,t-10),ia.at(a+10,r-10),ra.at(o+12,i-12);const c=Math.hypot(U,N),l=Math.hypot(Z,j),s=Math.hypot(U+Z,N+j),d=U*Z+N*j,f=Math.max(-1,Math.min(1,d/(c*l||1))),g=Math.acos(f)*180/Math.PI;Fe.innerHTML=`
    <div>|u⃗| = <span class="val" style="color: #38bdf8;">${c.toFixed(2)}</span> | |v⃗| = <span class="val" style="color: #34d399;">${l.toFixed(2)}</span></div>
    <div>|w⃗| = |u⃗+v⃗| = <span class="val" style="color: #f59e0b;">${s.toFixed(2)}</span></div>
    <div>Dot Product u⃗·v⃗: <span class="val">${d.toFixed(2)}</span></div>
    <div>Angle θ: <span class="val">${g.toFixed(1)}°</span></div>
  `}function yt(){et.innerHTML=`
    <div style="font-size: 0.85rem; font-weight: 700; color: #38bdf8; margin-bottom: 12px;">Vector Components</div>

    <div class="param-group">
      <div class="param-label"><span>u⃗ = [ <b id="lbl-ux">${U.toFixed(1)}</b>, <b id="lbl-uy">${N.toFixed(1)}</b> ]</span></div>
      <input type="range" id="slider-ux" class="param-slider" min="-5" max="5" step="0.2" value="${U}" />
      <input type="range" id="slider-uy" class="param-slider" min="-5" max="5" step="0.2" value="${N}" style="margin-top: 4px;" />
    </div>

    <div class="param-group">
      <div class="param-label"><span>v⃗ = [ <b id="lbl-vx">${Z.toFixed(1)}</b>, <b id="lbl-vy">${j.toFixed(1)}</b> ]</span></div>
      <input type="range" id="slider-vx" class="param-slider" min="-5" max="5" step="0.2" value="${Z}" style="accent-color: #34d399;" />
      <input type="range" id="slider-vy" class="param-slider" min="-5" max="5" step="0.2" value="${j}" style="margin-top: 4px; accent-color: #34d399;" />
    </div>

    <div class="param-group">
      <div class="param-label"><span>Presets</span></div>
      <div class="presets-grid">
        <button class="btn-preset" id="p-ortho">Perpendicular (90°)</button>
        <button class="btn-preset" id="p-opp">Opposite (-u⃗)</button>
        <button class="btn-preset" id="p-equal">Symmetric</button>
        <button class="btn-preset" id="p-reset">Reset</button>
      </div>
    </div>
  `,document.getElementById("slider-ux").addEventListener("input",e=>{U=parseFloat(e.target.value),document.getElementById("lbl-ux").textContent=U.toFixed(1),ye()}),document.getElementById("slider-uy").addEventListener("input",e=>{N=parseFloat(e.target.value),document.getElementById("lbl-uy").textContent=N.toFixed(1),ye()}),document.getElementById("slider-vx").addEventListener("input",e=>{Z=parseFloat(e.target.value),document.getElementById("lbl-vx").textContent=Z.toFixed(1),ye()}),document.getElementById("slider-vy").addEventListener("input",e=>{j=parseFloat(e.target.value),document.getElementById("lbl-vy").textContent=j.toFixed(1),ye()}),document.getElementById("p-ortho").addEventListener("click",()=>{U=3,N=0,Z=0,j=3,yt(),ye()}),document.getElementById("p-opp").addEventListener("click",()=>{U=3,N=2,Z=-3,j=-2,yt(),ye()}),document.getElementById("p-equal").addEventListener("click",()=>{U=2.5,N=2.5,Z=-2.5,j=2.5,yt(),ye()}),document.getElementById("p-reset").addEventListener("click",()=>{U=3.5,N=1.8,Z=-1.2,j=3,yt(),ye()})}let le=1,ce=0,de=0,ue=1;const Be=5,Un=50,rt={x:640,y:400},Ie=[];let En,wn,la,ca,me=[];function ka(){n.scene.root.children.length=0,n.text("2D Linear Matrix Transformation & Determinant",{fontSize:20,fontWeight:"700",color:"#38bdf8"}).at(640,48),n.text("M = [ a  c ] : transforms basis vectors î and ĵ, deforming all 2D space",{fontSize:14,color:"#94a3b8"}).at(640,76),Ie.length=0;for(let a=-Be;a<=Be;a++){const r=new L({start:[0,0],end:[0,0],color:"rgba(71, 85, 105, 0.4)",width:a===0?2:1});Ie.push(r),n.scene.createEntity(`MatVLine_${a}`).addPrimitive(r);const i=new L({start:[0,0],end:[0,0],color:"rgba(71, 85, 105, 0.4)",width:a===0?2:1});Ie.push(i),n.scene.createEntity(`MatHLine_${a}`).addPrimitive(i)}me.length=0;for(let a=0;a<4;a++){const r=new L({start:[0,0],end:[0,0],color:"#f59e0b",width:2.5});me.push(r),n.scene.createEntity(`SquareEdge_${a}`).addPrimitive(r)}En=new Ae({start:[rt.x,rt.y],end:[0,0],color:"#ef4444",width:4,headLength:14}),n.scene.createEntity("BasisI").addPrimitive(En),wn=new Ae({start:[rt.x,rt.y],end:[0,0],color:"#10b981",width:4,headLength:14}),n.scene.createEntity("BasisJ").addPrimitive(wn),la=n.text("î' = [a, b]",{fontSize:13,color:"#ef4444",fontWeight:"700"}),ca=n.text("ĵ' = [c, d]",{fontSize:13,color:"#10b981",fontWeight:"700"}),lt()}function ke(e,t){const a=le*e+de*t,r=ce*e+ue*t;return[rt.x+a*Un,rt.y-r*Un]}function lt(){let e=0;for(let s=-Be;s<=Be;s++){const d=ke(s,-Be),f=ke(s,Be);Ie[e].start.set(d[0],d[1]),Ie[e].end.set(f[0],f[1]),Ie[e].stroke.color=s===0?"#94a3b8":"rgba(71, 85, 105, 0.45)",e++;const g=ke(-Be,s),v=ke(Be,s);Ie[e].start.set(g[0],g[1]),Ie[e].end.set(v[0],v[1]),Ie[e].stroke.color=s===0?"#94a3b8":"rgba(71, 85, 105, 0.45)",e++}const t=ke(0,0),a=ke(1,0),r=ke(1,1),o=ke(0,1);me[0].start.set(t[0],t[1]),me[0].end.set(a[0],a[1]),me[1].start.set(a[0],a[1]),me[1].end.set(r[0],r[1]),me[2].start.set(r[0],r[1]),me[2].end.set(o[0],o[1]),me[3].start.set(o[0],o[1]),me[3].end.set(t[0],t[1]),En.end.set(a[0],a[1]),wn.end.set(o[0],o[1]),la.at(a[0]+15,a[1]),ca.at(o[0],o[1]-15);const i=le*ue-ce*de,c=Math.abs(i)<.001,l=i<0;Fe.innerHTML=`
    <div>Matrix: <b>[ [${le.toFixed(2)}, ${de.toFixed(2)}], [${ce.toFixed(2)}, ${ue.toFixed(2)}] ]</b></div>
    <div>Determinant det(M): <span class="val" style="color: ${c?"#ef4444":l?"#f59e0b":"#4ade80"};">${i.toFixed(2)}</span></div>
    <div>Area Scale: <span class="val">${Math.abs(i).toFixed(2)}x</span></div>
    ${c?'<div style="color: #ef4444; font-weight: 700;">⚠️ Singular: Space collapsed to a line!</div>':""}
    ${l?'<div style="color: #f59e0b;">⚠️ Orientation reversed (Space flipped)!</div>':""}
  `}function xe(e,t,a,r){const o=le,i=ce,c=de,l=ue;n.play(n.animate(s=>{le=o+(e-o)*s,ce=i+(t-i)*s,de=c+(a-c)*s,ue=l+(r-l)*s,lt(),da()},{duration:1,easing:"easeInOutCubic"}))}function da(){et.innerHTML=`
    <div style="font-size: 0.85rem; font-weight: 700; color: #38bdf8; margin-bottom: 12px;">Matrix Components</div>

    <div style="background: rgba(15, 23, 42, 0.7); padding: 8px; border-radius: 6px; margin-bottom: 12px; font-family: monospace; font-size: 0.85rem; text-align: center;">
      [ <span style="color: #ef4444;">${le.toFixed(2)}</span> , <span style="color: #10b981;">${de.toFixed(2)}</span> ]<br/>
      [ <span style="color: #ef4444;">${ce.toFixed(2)}</span> , <span style="color: #10b981;">${ue.toFixed(2)}</span> ]
    </div>

    <div class="param-group">
      <div class="param-label"><span>î' (Col 1): a = ${le.toFixed(2)}, b = ${ce.toFixed(2)}</span></div>
      <input type="range" id="sl-a" class="param-slider" min="-2.5" max="2.5" step="0.1" value="${le}" style="accent-color: #ef4444;" />
      <input type="range" id="sl-b" class="param-slider" min="-2.5" max="2.5" step="0.1" value="${ce}" style="margin-top: 4px; accent-color: #ef4444;" />
    </div>

    <div class="param-group">
      <div class="param-label"><span>ĵ' (Col 2): c = ${de.toFixed(2)}, d = ${ue.toFixed(2)}</span></div>
      <input type="range" id="sl-c" class="param-slider" min="-2.5" max="2.5" step="0.1" value="${de}" style="accent-color: #10b981;" />
      <input type="range" id="sl-d" class="param-slider" min="-2.5" max="2.5" step="0.1" value="${ue}" style="margin-top: 4px; accent-color: #10b981;" />
    </div>

    <div class="param-group">
      <div class="param-label"><span>Transform Presets</span></div>
      <div class="presets-grid">
        <button class="btn-preset" id="pm-ident">Identity</button>
        <button class="btn-preset" id="pm-rot45">Rotate 45°</button>
        <button class="btn-preset" id="pm-rot90">Rotate 90°</button>
        <button class="btn-preset" id="pm-shearx">Shear X</button>
        <button class="btn-preset" id="pm-sheary">Shear Y</button>
        <button class="btn-preset" id="pm-scale">Non-Uniform Scale</button>
        <button class="btn-preset" id="pm-reflect">Reflection</button>
        <button class="btn-preset" id="pm-collapse">Singular (det=0)</button>
      </div>
    </div>

    <button class="btn-action" id="btn-animate-matrix">✨ Animate from Identity</button>
  `,document.getElementById("sl-a").addEventListener("input",e=>{le=parseFloat(e.target.value),lt()}),document.getElementById("sl-b").addEventListener("input",e=>{ce=parseFloat(e.target.value),lt()}),document.getElementById("sl-c").addEventListener("input",e=>{de=parseFloat(e.target.value),lt()}),document.getElementById("sl-d").addEventListener("input",e=>{ue=parseFloat(e.target.value),lt()}),document.getElementById("pm-ident").addEventListener("click",()=>xe(1,0,0,1)),document.getElementById("pm-rot45").addEventListener("click",()=>xe(Math.cos(Math.PI/4),Math.sin(Math.PI/4),-Math.sin(Math.PI/4),Math.cos(Math.PI/4))),document.getElementById("pm-rot90").addEventListener("click",()=>xe(0,1,-1,0)),document.getElementById("pm-shearx").addEventListener("click",()=>xe(1,0,1.2,1)),document.getElementById("pm-sheary").addEventListener("click",()=>xe(1,1.2,0,1)),document.getElementById("pm-scale").addEventListener("click",()=>xe(1.8,0,0,.6)),document.getElementById("pm-reflect").addEventListener("click",()=>xe(-1,0,0,1)),document.getElementById("pm-collapse").addEventListener("click",()=>xe(1.2,.6,1.2,.6)),document.getElementById("btn-animate-matrix").addEventListener("click",()=>{const e=le,t=ce,a=de,r=ue;le=1,ce=0,de=0,ue=1,xe(e,t,a,r)})}let Je="square",Qe=5,Et=1.4,Nt=!0,wt=!0,Zt=0;const ve=[],Xn=240,$n=[];let ct=null;const jt=[];function ua(e){if(Je==="square"){const t=2*e-1,a=4/(Math.PI*t);return{k:t,amp:a}}else if(Je==="sawtooth"){const t=e,a=2*Math.pow(-1,e+1)/(Math.PI*t);return{k:t,amp:a}}else{const t=2*e-1,a=8*Math.pow(-1,(t-1)/2)/(Math.PI*Math.PI*t*t);return{k:t,amp:a}}}function Ma(){n.scene.root.children.length=0,ve.length=0,Zt=0,n.text("Fourier Series: Harmonic Wave Synthesis",{fontSize:20,fontWeight:"700",color:"#c084fc"}).at(640,48),n.text("f(t) = ∑ bn · sin(n·ωt) : Multiple harmonic sine waves combining into complex waveforms",{fontSize:14,color:"#94a3b8"}).at(640,76),n.rectangle({width:420,height:520,fill:"rgba(15, 23, 42, 0.4)",stroke:"#1e293b",strokeWidth:1.5,cornerRadius:10}).at(260,390),n.text("ROTATING PHASORS (EPICYCLES)",{fontSize:12,fontWeight:"700",color:"#38bdf8"}).at(80,155),n.rectangle({width:700,height:520,fill:"rgba(15, 23, 42, 0.4)",stroke:"#1e293b",strokeWidth:1.5,cornerRadius:10}).at(880,390),n.text("SYNTHESIZED TIME-DOMAIN WAVEFORM",{fontSize:12,fontWeight:"700",color:"#f43f5e"}).at(560,155),n.line({start:[70,390],end:[450,390],color:"rgba(71, 85, 105, 0.35)",width:1}),n.line({start:[260,200],end:[260,580],color:"rgba(71, 85, 105, 0.35)",width:1}),n.line({start:[550,390],end:[1210,390],color:"rgba(71, 85, 105, 0.5)",width:1.5}),n.line({start:[550,280],end:[1210,280],color:"rgba(51, 65, 85, 0.35)",width:1,dash:[4,4]}),n.line({start:[550,500],end:[1210,500],color:"rgba(51, 65, 85, 0.35)",width:1,dash:[4,4]}),n.text("+1.0",{fontSize:10,color:"#64748b"}).at(530,284),n.text("-1.0",{fontSize:10,color:"#64748b"}).at(530,504),n.text("0.0",{fontSize:10,color:"#64748b"}).at(534,394),$n.length=0;const e=["#38bdf8","#34d399","#f59e0b","#ec4899","#a855f7","#60a5fa","#f97316"];for(let a=0;a<15;a++){const r=e[a%e.length],o=new st({radius:10,fill:null,stroke:r,strokeWidth:1.2}),i=new L({start:[0,0],end:[0,0],color:r,width:2}),c=n.scene.createEntity(`F_EpiCirc_${a}`);c.addPrimitive(o),n.scene.createEntity(`F_EpiLine_${a}`).addPrimitive(i),$n.push({circleEntity:c,circle:o,line:i})}ct=new L({start:[260,390],end:[550,390],color:"rgba(244, 63, 94, 0.65)",width:1.5,dash:[4,4]}),n.scene.createEntity("F_Laser").addPrimitive(ct),jt.length=0;for(let a=0;a<Xn-1;a++){const r=new L({start:[550,390],end:[550,390],color:"#f43f5e",width:2.6});jt.push(r),n.scene.createEntity(`F_WaveSeg_${a}`).addPrimitive(r)}Ft()}function Ba(e){Zt+=e*Et*2;let t=0;for(let a=1;a<=Qe;a++){const{k:r,amp:o}=ua(a);t+=o*Math.sin(r*Zt)}ve.unshift(t),ve.length>Xn&&ve.pop(),Ft()}function Ft(){let r=260,o=390;for(let l=0;l<15;l++){const s=$n[l];if(l<Qe&&Nt){const d=l+1,{k:f,amp:g}=ua(d),v=Math.abs(g)*110,S=f*Zt;s.circle.radius=v,s.circle.visible=!0,s.circleEntity.transform.setPosition(r,o);const F=r+v*Math.cos(S),k=o-v*Math.sin(S);s.line.start.set(r,o),s.line.end.set(F,k),s.line.visible=!0,r=F,o=k}else s.circle.visible=!1,s.line.visible=!1}ct&&(ct.start.set(r,o),ct.end.set(550,o),ct.visible=Nt);const i=550,c=650/(Xn-1);for(let l=0;l<jt.length;l++){const s=jt[l];if(l<ve.length-1){const d=i+l*c,f=390-ve[l]*110,g=i+(l+1)*c,v=390-ve[l+1]*110;s.start.set(d,f),s.end.set(g,v),s.visible=!0}else s.visible=!1}Fe.innerHTML=`
    Waveform: <span class="val" style="color: #c084fc;">${Je.toUpperCase()}</span> |
    Harmonics: <span class="val">${Qe}</span> |
    Instantaneous y(t): <span class="val">${(ve[0]??0).toFixed(3)}</span>
  `}function Ra(){et.innerHTML=`
    <div class="panel-section-title">Harmonic Waveform</div>
    <select id="sel-fourier-wave" style="margin-bottom: 12px;">
      <option value="square" ${Je==="square"?"selected":""}>Square Wave (Odd Harmonics)</option>
      <option value="sawtooth" ${Je==="sawtooth"?"selected":""}>Sawtooth Wave (All Harmonics)</option>
      <option value="triangle" ${Je==="triangle"?"selected":""}>Triangle Wave (1/n² Falloff)</option>
    </select>

    <div class="param-group">
      <div class="param-label">
        <span>Harmonics (N):</span>
        <span class="val" id="val-fourier-n">${Qe}</span>
      </div>
      <input type="range" id="sl-fourier-n" class="param-slider" min="1" max="15" step="1" value="${Qe}" />
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Wave Frequency / Speed:</span>
        <span class="val" id="val-fourier-speed">${Et.toFixed(1)}x</span>
      </div>
      <input type="range" id="sl-fourier-speed" class="param-slider" min="0.5" max="3.0" step="0.1" value="${Et}" />
    </div>

    <div style="margin-top: 10px; display: flex; flex-direction: column; gap: 8px;">
      <label style="display: flex; align-items: center; gap: 8px; font-size: 0.76rem; color: #cbd5e1; cursor: pointer;">
        <input type="checkbox" id="chk-fourier-epi" ${Nt?"checked":""} style="accent-color: #c084fc;" />
        <span>Show Rotating Phasors (Epicycles)</span>
      </label>
    </div>

    <button class="btn-action" id="btn-fourier-play" style="margin-top: 14px; background: #9333ea; border-color: #c084fc;">
      ${wt?"Pause Animation":"Resume Animation"}
    </button>
  `,document.getElementById("sel-fourier-wave").addEventListener("change",t=>{Je=t.target.value,ve.length=0,Ft()}),document.getElementById("sl-fourier-n").addEventListener("input",t=>{Qe=parseInt(t.target.value,10),document.getElementById("val-fourier-n").textContent=`${Qe}`,ve.length=0,Ft()}),document.getElementById("sl-fourier-speed").addEventListener("input",t=>{Et=parseFloat(t.target.value),document.getElementById("val-fourier-speed").textContent=`${Et.toFixed(1)}x`}),document.getElementById("chk-fourier-epi").addEventListener("change",t=>{Nt=t.target.checked,Ft()});const e=document.getElementById("btn-fourier-play");e.addEventListener("click",()=>{wt=!wt,e.textContent=wt?"Pause Animation":"Resume Animation"})}let ie=8,ae=42,Se=30,K=1,Pe=0,Le=0,Xe="orbit",In=!0,dt=!1,$t=!1,Nn=0,P="gradient_surface",We="wave",Ee="spectrum",Ge="y",_e=0;const oe=new $a({yaw:42,pitch:30,scale:54,zoom:1,center:[580,410]});function za(){oe.yaw=ae,oe.pitch=Se,oe.panX=Pe,oe.panY=Le,oe.zoom=K}function Aa(){ae=oe.yaw,Se=oe.pitch,Pe=oe.panX,Le=oe.panY,K=oe.zoom}function q(e,t){switch(We){case"wave":return Math.max(.08,1.35+.75*Math.sin(e)*Math.cos(t)+.3*Math.cos(1.2*e));case"paraboloid":return Math.max(.08,2.6-.28*(e*e+t*t));case"saddle":return Math.max(.08,1.45+.32*(e*e-t*t));case"gaussian":return Math.max(.08,2.4*Math.exp(-(e*e+t*t)/2.6))}}function Wa(){switch(We){case"wave":return 34.35;case"paraboloid":return 37.12;case"saddle":return 36.25;case"gaussian":return 19.82}}function Ta(){switch(We){case"wave":return[.3,2.4];case"paraboloid":return[.1,2.6];case"saddle":return[.1,2.8];case"gaussian":return[.08,2.4]}}function Zn(e,t,a=.88){const r=Math.max(0,Math.min(1,e));let o=wa.sampleRgb(Ee,r);if(In&&t){const f=t[0]*.42+t[1]*-.56+t[2]*.71,g=Math.max(.42,Math.min(1.22,.75+.38*f));o=[Math.min(255,Math.round(o[0]*g)),Math.min(255,Math.round(o[1]*g)),Math.min(255,Math.round(o[2]*g))]}const i=`rgba(${o[0]}, ${o[1]}, ${o[2]}, ${a.toFixed(2)})`,c=`rgba(${Math.min(255,o[0]+30)}, ${Math.min(255,o[1]+30)}, ${Math.min(255,o[2]+30)}, ${(a*.9).toFixed(2)})`;return{fill:i,stroke:c}}const ut=16,Ct=[],Jt=[],It=11,St=16,Re=[];let Qt,Kt,en,Sn,Pn,Ln;const be=[];let Oe;const kt=[];let we;function x(e,t,a){return za(),oe.project(e,t,a)}function tt(){n.scene.root.children.length=0,n.text("Multivariable Calculus: Area & Volume Under Surface",{fontSize:20,fontWeight:"700",color:"#38bdf8"}).at(640,48),n.text("∬_R f(x, y) dA : Gradient Colored Surface  •  Fubini Iterated Slicing: ∬ f dA = ∫ A(y) dy",{fontSize:14,fontWeight:"600",color:"#94a3b8"}).at(640,76),be.length=0;for(let s=0;s<4;s++){const d=new L({start:[0,0],end:[0,0],color:"rgba(71, 85, 105, 0.45)",width:1.5});be.push(d),n.scene.createEntity(`SurfGround_${s}`).addPrimitive(d)}Qt=new L({start:[0,0],end:[0,0],color:"#f43f5e",width:2.2}),n.scene.createEntity("SurfAxX").addPrimitive(Qt),Sn=n.text("+X",{fontSize:13,fontWeight:"700",color:"#f43f5e"}),Kt=new L({start:[0,0],end:[0,0],color:"#10b981",width:2.2}),n.scene.createEntity("SurfAxY").addPrimitive(Kt),Pn=n.text("+Y",{fontSize:13,fontWeight:"700",color:"#10b981"}),en=new L({start:[0,0],end:[0,0],color:"#38bdf8",width:2.5}),n.scene.createEntity("SurfAxZ").addPrimitive(en),Ln=n.text("+Z = f(x, y)",{fontSize:13,fontWeight:"700",color:"#38bdf8",align:"center"}),Ct.length=0;const r=ut*ut;for(let s=0;s<r;s++){const d=new Hn({points:[[0,0],[0,0],[0,0],[0,0]],fill:"rgba(56, 189, 248, 0.8)",stroke:"rgba(255, 255, 255, 0.2)",strokeWidth:.8});Ct.push(d),n.scene.createEntity(`SurfQuad_${s}`).addPrimitive(d)}Oe=new Hn({points:[],fill:"rgba(245, 158, 11, 0.48)",stroke:"#fbbf24",strokeWidth:1.5}),n.scene.createEntity("FubiniSlicePoly").addPrimitive(Oe),we=new L({start:[0,0],end:[0,0],color:"#f59e0b",width:2.5}),n.scene.createEntity("FubiniBaseLine").addPrimitive(we),kt.length=0;for(let s=0;s<20;s++){const d=new L({start:[0,0],end:[0,0],color:"#fde047",width:3.2,cap:"round"});kt.push(d),n.scene.createEntity(`FubInterSeg_${s}`).addPrimitive(d)}Jt.length=0;const c=196;for(let s=0;s<c;s++){const d=[];for(let g=0;g<4;g++){const v=new L({start:[0,0],end:[0,0],color:"#38bdf8",width:1.5});d.push(v),n.scene.createEntity(`CubTop_${s}_${g}`).addPrimitive(v)}const f=[];for(let g=0;g<3;g++){const v=new L({start:[0,0],end:[0,0],color:"rgba(56, 189, 248, 0.4)",width:1});f.push(v),n.scene.createEntity(`CubPil_${s}_${g}`).addPrimitive(v)}Jt.push({topLines:d,pillarLines:f})}Re.length=0;const l=2*It*St;for(let s=0;s<l;s++){const d=new L({start:[0,0],end:[0,0],color:"rgba(56, 189, 248, 0.65)",width:1.2});Re.push(d),n.scene.createEntity(`SurfWire_${s}`).addPrimitive(d)}_()}function _a(e){if(dt){ae=(ae+e*24)%360;const t=document.getElementById("val-surf-yaw");t&&(t.textContent=`${ae.toFixed(0)}°`);const a=document.getElementById("sl-surf-yaw");a&&(a.value=`${ae.toFixed(0)}`)}if($t){Nn+=e*1.6,_e=2.3*Math.sin(Nn);const t=document.getElementById("val-surf-slice");t&&(t.textContent=_e.toFixed(2));const a=document.getElementById("sl-surf-slice");a&&(a.value=`${_e.toFixed(2)}`)}_()}function _(){const e=x(-2.5,-2.5,0),t=x(2.5,-2.5,0),a=x(2.5,2.5,0),r=x(-2.5,2.5,0);be[0].start.set(e[0],e[1]),be[0].end.set(t[0],t[1]),be[1].start.set(t[0],t[1]),be[1].end.set(a[0],a[1]),be[2].start.set(a[0],a[1]),be[2].end.set(r[0],r[1]),be[3].start.set(r[0],r[1]),be[3].end.set(e[0],e[1]);const o=x(0,0,0),i=x(3.1,0,0),c=x(0,3.1,0),l=x(0,0,3);Qt.start.set(o[0],o[1]),Qt.end.set(i[0],i[1]),Sn&&Sn.at(i[0]+10,i[1]+8),Kt.start.set(o[0],o[1]),Kt.end.set(c[0],c[1]),Pn&&Pn.at(c[0]-12,c[1]+8),en.start.set(o[0],o[1]),en.end.set(l[0],l[1]),Ln&&Ln.at(l[0],l[1]-16);const s=P==="fubini_surface"||P==="gradient_surface"||P==="gradient_mesh",d=P==="fubini_surface",f=P==="gradient_surface",g=d?.65:f?.96:.88,[v,S]=Ta();if(s){const E=5/ut,u=5/ut,h=[];for(let b=0;b<ut;b++){const m=-2.5+b*E,p=m+E;for(let w=0;w<ut;w++){const $=-2.5+w*u,M=$+u,B=q(m,$),z=q(p,$),Ce=q(p,M),H=q(m,M),De=(B+z+Ce+H)*.25,he=z-B,O=H-B;let gt=-he*u,vt=-E*O,on=E*u;const rn=Math.hypot(gt,vt,on)||1;gt/=rn,vt/=rn,on/=rn;const ln=x(m,$,B),cn=x(p,$,z),dn=x(p,M,Ce),un=x(m,M,H),ba=(ln[2]+cn[2]+dn[2]+un[2])*.25,fa=(De-v)/Math.max(.01,S-v),ga=Zn(fa,[gt,vt,on],g);h.push({depth:ba,pts:[[ln[0],ln[1]],[cn[0],cn[1]],[dn[0],dn[1]],[un[0],un[1]]],color:ga})}}h.sort((b,m)=>b.depth-m.depth);for(let b=0;b<Ct.length;b++){const m=Ct[b];if(b<h.length){const p=h[b];m.setPoints(p.pts),m.fill&&(m.fill.color=p.color.fill),m.stroke&&(f?(m.stroke.color="rgba(255, 255, 255, 0.12)",m.stroke.width=.35):(m.stroke.color=p.color.stroke,m.stroke.width=d?.45:.8)),m.visible=!0}else m.visible=!1}}else Ct.forEach(E=>E.visible=!1);if(d){const E=Ge==="y",u=_e,h=20,b=5/h,m=[];if(E){const p=x(-2.5,u,0),w=x(2.5,u,0);m.push([w[0],w[1]]),m.push([p[0],p[1]]);let $=0;for(let B=0;B<=h;B++){const z=-2.5+B*b,Ce=q(z,u),H=x(z,u,Ce);if(m.push([H[0],H[1]]),B<h){const De=z+b*.5;$+=q(De,u)*b;const he=x(z+b,u,q(z+b,u)),O=kt[B];O.start.set(H[0],H[1]),O.end.set(he[0],he[1]),O.stroke.color="#fde047",O.stroke.width=3.4,O.visible=!0}}we.start.set(p[0],p[1]),we.end.set(w[0],w[1]),we.visible=!0,Oe.setPoints(m),Oe.visible=!0;const M=document.getElementById("val-surf-slice-area");M&&(M.textContent=$.toFixed(3))}else{const p=x(u,-2.5,0),w=x(u,2.5,0);m.push([w[0],w[1]]),m.push([p[0],p[1]]);let $=0;for(let B=0;B<=h;B++){const z=-2.5+B*b,Ce=q(u,z),H=x(u,z,Ce);if(m.push([H[0],H[1]]),B<h){const De=z+b*.5;$+=q(u,De)*b;const he=x(u,z+b,q(u,z+b)),O=kt[B];O.start.set(H[0],H[1]),O.end.set(he[0],he[1]),O.stroke.color="#fde047",O.stroke.width=3.4,O.visible=!0}}we.start.set(p[0],p[1]),we.end.set(w[0],w[1]),we.visible=!0,Oe.setPoints(m),Oe.visible=!0;const M=document.getElementById("val-surf-slice-area");M&&(M.textContent=$.toFixed(3))}}else Oe.visible=!1,we.visible=!1,kt.forEach(E=>E.visible=!1);const F=ie,k=5/F,J=5/F,G=[];let A=0;for(let E=0;E<F;E++){const u=-2.5+E*k,h=u+k,b=u+k*.5;for(let m=0;m<F;m++){const p=-2.5+m*J,w=p+J,$=p+J*.5,M=q(b,$);A+=M*k*J;const B=x(u,p,M),z=x(h,p,M),Ce=x(h,w,M),H=x(u,w,M),De=x(u,p,0),he=x(h,p,0),O=x(h,w,0),gt=x(u,w,0),vt=x(b,$,M);G.push({z:M,depth:vt[2],corners:[B,z,Ce,H],baseCorners:[De,he,O,gt]})}}G.sort((E,u)=>E.depth-u.depth);const se=P==="both"||P==="cuboids";for(let E=0;E<Jt.length;E++){const u=Jt[E];if(E<G.length&&se){const h=G[E],b=(h.z-v)/Math.max(.01,S-v),m=Zn(b,void 0,.9);for(let p=0;p<4;p++){const w=h.corners[p],$=h.corners[(p+1)%4];u.topLines[p].start.set(w[0],w[1]),u.topLines[p].end.set($[0],$[1]),u.topLines[p].stroke.color=m.stroke,u.topLines[p].visible=!0}for(let p=0;p<3;p++){const w=h.corners[p],$=h.baseCorners[p];u.pillarLines[p].start.set(w[0],w[1]),u.pillarLines[p].end.set($[0],$[1]),u.pillarLines[p].stroke.color=m.fill,u.pillarLines[p].visible=!0}}else u.topLines.forEach(h=>h.visible=!1),u.pillarLines.forEach(h=>h.visible=!1)}const R=P==="gradient_mesh"||P==="both"||P==="wireframe";let y=0;const W=5/St,Y=5/(It-1);for(let E=0;E<It;E++){const u=-2.5+E*Y;for(let h=0;h<St;h++){const b=-2.5+h*W,m=b+W,p=x(b,u,q(b,u)),w=x(m,u,q(m,u));if(y<Re.length){const $=Re[y++];$.start.set(p[0],p[1]),$.end.set(w[0],w[1]),$.stroke.color="rgba(56, 189, 248, 0.7)",$.visible=R}}}const I=5/St,pe=5/(It-1);for(let E=0;E<It;E++){const u=-2.5+E*pe;for(let h=0;h<St;h++){const b=-2.5+h*I,m=b+I,p=x(u,b,q(u,b)),w=x(u,m,q(u,m));if(y<Re.length){const $=Re[y++];$.start.set(p[0],p[1]),$.end.set(w[0],w[1]),$.stroke.color="rgba(52, 211, 153, 0.6)",$.visible=R}}}for(;y<Re.length;)Re[y++].visible=!1;const Gn=Wa(),Yn=Math.abs(A-Gn);Fe.innerHTML=`
    Approx Volume (V_N): <span class="val">${A.toFixed(3)}</span> |
    Exact Volume: <span class="val val-good">${Gn.toFixed(3)}</span> |
    Error: <span class="val" style="color: ${Yn<1?"#4ade80":"#f87171"};">${Yn.toFixed(3)}</span> |
    Grid: <span class="val">${F*F}</span> columns
  `}function Yt(){const e=document.getElementById("sl-surf-yaw");e&&(e.value=`${ae.toFixed(0)}`);const t=document.getElementById("val-surf-yaw");t&&(t.textContent=`${ae.toFixed(0)}°`);const a=document.getElementById("sl-surf-pitch");a&&(a.value=`${Se.toFixed(0)}`);const r=document.getElementById("val-surf-pitch");r&&(r.textContent=`${Se.toFixed(0)}°`);const o=document.getElementById("sl-surf-panx");o&&(o.value=`${Pe.toFixed(0)}`);const i=document.getElementById("val-surf-panx");i&&(i.textContent=`${Pe.toFixed(0)} px`);const c=document.getElementById("sl-surf-pany");c&&(c.value=`${Le.toFixed(0)}`);const l=document.getElementById("val-surf-pany");l&&(l.textContent=`${Le.toFixed(0)} px`);const s=document.getElementById("sl-surf-zoom");s&&(s.value=`${K.toFixed(2)}`);const d=document.getElementById("val-surf-zoom");d&&(d.textContent=`${K.toFixed(2)}x`)}function Me(){const e={spectrum:"linear-gradient(to right, #0e7490, #06b6d4, #10b981, #f59e0b, #f43f5e)",viridis:"linear-gradient(to right, #440154, #31688e, #35b779, #fde725)",plasma:"linear-gradient(to right, #0d0887, #9c179e, #ed7953, #f0f921)",ocean:"linear-gradient(to right, #0c4a6e, #2563eb, #06b6d4, #e0f2fe)",sunset:"linear-gradient(to right, #881337, #e11d48, #f59e0b, #fef08a)"};et.innerHTML=`
    <div class="panel-section-title">Surface & Volume Controls</div>

    <!-- Quick Mode Jump Buttons -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 12px;">
      <button id="btn-surf-quick-gradient" class="btn-preset" style="${P==="gradient_surface"?"background: #7c3aed; border-color: #a78bfa; color: white; font-weight: 700;":"background: #1e293b; color: #cbd5e1;"}">
        🌈 Gradient Surface
      </button>
      <button id="btn-surf-quick-fubini" class="btn-preset" style="${P==="fubini_surface"?"background: #d97706; border-color: #fbbf24; color: white; font-weight: 700;":"background: #1e293b; color: #cbd5e1;"}">
        ✨ Slicing Plane
      </button>
    </div>

    <!-- Interaction Mode (Rotate vs Pan) -->
    <div class="param-group">
      <div class="param-label">
        <span>Mouse Drag Mode:</span>
        <span class="val" id="val-surf-drag-mode">${Xe==="orbit"?"🔄 3D Orbit":"🖐️ Free Pan / Move"}</span>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
        <button id="btn-mode-orbit" class="btn-preset" style="${Xe==="orbit"?"background: #0284c7; border-color: #38bdf8; font-weight:700;":""}">🔄 Orbit / Rotate</button>
        <button id="btn-mode-pan" class="btn-preset" style="${Xe==="pan"?"background: #0284c7; border-color: #38bdf8; font-weight:700;":""}">🖐️ Free Move / Pan</button>
      </div>
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Surface Function z = f(x, y):</span>
      </div>
      <select id="sel-surf-func">
        <option value="wave" ${We==="wave"?"selected":""}>🌊 Wave / Ripples</option>
        <option value="paraboloid" ${We==="paraboloid"?"selected":""}>🔵 Paraboloid Dome</option>
        <option value="saddle" ${We==="saddle"?"selected":""}>🐎 Saddle (Hyperbolic Paraboloid)</option>
        <option value="gaussian" ${We==="gaussian"?"selected":""}>🏔️ Gaussian Mountain</option>
      </select>
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Colormap Palette:</span>
      </div>
      <select id="sel-surf-cmap">
        <option value="spectrum" ${Ee==="spectrum"?"selected":""}>🌈 Spectral Sunset (Cyan → Emerald → Amber → Rose)</option>
        <option value="viridis" ${Ee==="viridis"?"selected":""}>🌿 Viridis (Purple → Teal → Mint → Yellow)</option>
        <option value="plasma" ${Ee==="plasma"?"selected":""}>🔥 Plasma (Indigo → Magenta → Orange → Gold)</option>
        <option value="ocean" ${Ee==="ocean"?"selected":""}>🌊 Ocean Depth (Navy → Royal Blue → Cyan → Ice)</option>
        <option value="sunset" ${Ee==="sunset"?"selected":""}>🌅 Sunset Heat (Maroon → Crimson → Amber → Yellow)</option>
      </select>
      <div id="surf-cmap-bar" style="height: 10px; border-radius: 4px; margin-top: 6px; border: 1px solid rgba(255,255,255,0.15); background: ${e[Ee]};"></div>
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Display Mode:</span>
      </div>
      <select id="sel-surf-mode">
        <option value="gradient_surface" ${P==="gradient_surface"?"selected":""}>🌈 Gradient Colored Surface (Smooth 3D)</option>
        <option value="fubini_surface" ${P==="fubini_surface"?"selected":""}>✨ Full Surface + Fubini Slicing Plane</option>
        <option value="gradient_mesh" ${P==="gradient_mesh"?"selected":""}>📐 Gradient Surface + Wireframe Grid</option>
        <option value="both" ${P==="both"?"selected":""}>🧱 3D Riemann Cuboids + Surface Mesh</option>
        <option value="cuboids" ${P==="cuboids"?"selected":""}>📊 3D Riemann Cuboids (Volume Elements)</option>
        <option value="wireframe" ${P==="wireframe"?"selected":""}>🕸️ Continuous Wireframe Lattice Only</option>
      </select>
    </div>

    <div class="param-group">
      <label style="display: flex; align-items: center; gap: 8px; font-size: 0.76rem; color: #cbd5e1; cursor: pointer;">
        <input type="checkbox" id="chk-surf-lighting" ${In?"checked":""} style="accent-color: #38bdf8;" />
        <span>💡 3D Hillshade Lighting & Volumetric Depth</span>
      </label>
    </div>

    <div class="param-group" id="group-surf-slice" style="display: ${P==="fubini_surface"?"block":"none"};">
      <div class="param-label">
        <span>Slicing Axis:</span>
        <div style="display: flex; gap: 4px;">
          <button id="btn-slice-axis-y" class="btn-preset" style="padding: 2px 8px; ${Ge==="y"?"background: #0284c7; border-color: #38bdf8;":""}">Slice along Y</button>
          <button id="btn-slice-axis-x" class="btn-preset" style="padding: 2px 8px; ${Ge==="x"?"background: #0284c7; border-color: #38bdf8;":""}">Slice along X</button>
        </div>
      </div>

      <div class="param-label" style="margin-top: 8px;">
        <span>Slice Position (${Ge}):</span>
        <span class="val" id="val-surf-slice">${_e.toFixed(2)}</span>
      </div>
      <input type="range" id="sl-surf-slice" class="param-slider" min="-2.4" max="2.4" step="0.05" value="${_e}" />

      <div style="font-size: 0.76rem; color: #fbbf24; margin-top: 6px; font-family: ui-monospace, monospace; background: rgba(15, 23, 42, 0.7); padding: 4px 8px; border-radius: 4px; border: 1px solid rgba(245, 158, 11, 0.3);">
        Slice Area A(${Ge}): <span id="val-surf-slice-area" style="font-weight: 700; color: #fde047;">0.000</span>
      </div>

      <button class="btn-action" id="btn-surf-sweep" style="margin-top: 8px; background: #d97706; border-color: #fbbf24;">
        ${$t?"⏸ Pause Slicing Sweep":"▶ Animate Slicing Sweep"}
      </button>
    </div>

    <!-- Free Move / Pan Sliders -->
    <div class="param-group" style="margin-top: 10px;">
      <div class="param-label">
        <span>Pan Offset X:</span>
        <span class="val" id="val-surf-panx">${Pe.toFixed(0)} px</span>
      </div>
      <input type="range" id="sl-surf-panx" class="param-slider" min="-300" max="300" step="5" value="${Pe}" />
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Pan Offset Y:</span>
        <span class="val" id="val-surf-pany">${Le.toFixed(0)} px</span>
      </div>
      <input type="range" id="sl-surf-pany" class="param-slider" min="-250" max="250" step="5" value="${Le}" />
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Camera Zoom:</span>
        <span class="val" id="val-surf-zoom">${K.toFixed(2)}x</span>
      </div>
      <div style="display: flex; gap: 6px; align-items: center;">
        <input type="range" id="sl-surf-zoom" class="param-slider" min="0.5" max="2.2" step="0.05" value="${K}" style="flex: 1;" />
        <button id="btn-zoom-in" class="btn-preset" style="padding: 2px 8px;" title="Zoom In">➕</button>
        <button id="btn-zoom-out" class="btn-preset" style="padding: 2px 8px;" title="Zoom Out">➖</button>
      </div>
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Camera Yaw (Azimuth):</span>
        <span class="val" id="val-surf-yaw">${ae.toFixed(0)}°</span>
      </div>
      <input type="range" id="sl-surf-yaw" class="param-slider" min="0" max="360" step="2" value="${ae}" />
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Camera Pitch (Elevation):</span>
        <span class="val" id="val-surf-pitch">${Se.toFixed(0)}°</span>
      </div>
      <input type="range" id="sl-surf-pitch" class="param-slider" min="12" max="84" step="1" value="${Se}" />
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Riemann Sum Grid:</span>
        <span class="val" id="val-surf-res">${ie} × ${ie} (${ie*ie} cols)</span>
      </div>
      <input type="range" id="sl-surf-res" class="param-slider" min="4" max="14" step="1" value="${ie}" />
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 10px;">
      <button class="btn-preset" id="btn-surf-reset-cam" style="background: #334155; border-color: #64748b; color: white;">
        🎯 Reset View
      </button>
      <button class="btn-preset" id="btn-surf-orbit" style="background: #0284c7; border-color: #38bdf8; color: white;">
        ${dt?"⏹ Stop Orbit":"🔄 Auto-Orbit"}
      </button>
    </div>

    <div style="font-size: 0.72rem; color: #94a3b8; margin-top: 10px; line-height: 1.5; background: rgba(15, 23, 42, 0.6); padding: 8px; border-radius: 6px; border: 1px solid #1e293b;">
      💡 <b>Left Drag:</b> ${Xe==="orbit"?"Rotate 3D":"Free Pan / Move Around"}<br/>
      🖐️ <b>Right-Click / Shift+Drag:</b> Free Pan<br/>
      🔍 <b>Scroll Wheel / Pinch:</b> Zoom In & Out
    </div>
  `,document.getElementById("btn-surf-quick-gradient").addEventListener("click",()=>{P="gradient_surface",tt(),Me()}),document.getElementById("btn-surf-quick-fubini").addEventListener("click",()=>{P="fubini_surface",tt(),Me()}),document.getElementById("btn-mode-orbit").addEventListener("click",()=>{Xe="orbit",Te.setDragMode("orbit"),Me()}),document.getElementById("btn-mode-pan").addEventListener("click",()=>{Xe="pan",Te.setDragMode("pan"),Me()}),document.getElementById("sel-surf-func").addEventListener("change",c=>{We=c.target.value,tt()}),document.getElementById("sel-surf-cmap").addEventListener("change",c=>{Ee=c.target.value;const l=document.getElementById("surf-cmap-bar");l&&(l.style.background=e[Ee]),_()}),document.getElementById("sel-surf-mode").addEventListener("change",c=>{P=c.target.value;const l=document.getElementById("group-surf-slice");l&&(l.style.display=P==="fubini_surface"?"block":"none"),tt(),Me()}),document.getElementById("chk-surf-lighting").addEventListener("change",c=>{In=c.target.checked,_()});const t=document.getElementById("btn-slice-axis-y"),a=document.getElementById("btn-slice-axis-x");t&&a&&(t.addEventListener("click",()=>{Ge="y",Me(),_()}),a.addEventListener("click",()=>{Ge="x",Me(),_()}));const r=document.getElementById("sl-surf-slice");r&&r.addEventListener("input",c=>{_e=parseFloat(c.target.value);const l=document.getElementById("val-surf-slice");l&&(l.textContent=_e.toFixed(2)),_()});const o=document.getElementById("btn-surf-sweep");o&&o.addEventListener("click",()=>{$t=!$t,o.textContent=$t?"⏸ Pause Slicing Sweep":"▶ Animate Slicing Sweep"}),document.getElementById("sl-surf-panx").addEventListener("input",c=>{Pe=parseFloat(c.target.value),document.getElementById("val-surf-panx").textContent=`${Pe.toFixed(0)} px`,_()}),document.getElementById("sl-surf-pany").addEventListener("input",c=>{Le=parseFloat(c.target.value),document.getElementById("val-surf-pany").textContent=`${Le.toFixed(0)} px`,_()}),document.getElementById("sl-surf-zoom").addEventListener("input",c=>{K=parseFloat(c.target.value),document.getElementById("val-surf-zoom").textContent=`${K.toFixed(2)}x`,_()}),document.getElementById("btn-zoom-in").addEventListener("click",()=>{K=Math.min(2.5,K+.15),Yt(),_()}),document.getElementById("btn-zoom-out").addEventListener("click",()=>{K=Math.max(.4,K-.15),Yt(),_()}),document.getElementById("btn-surf-reset-cam").addEventListener("click",()=>{ae=42,Se=30,Pe=0,Le=0,K=1,Yt(),_()}),document.getElementById("sl-surf-res").addEventListener("input",c=>{ie=parseInt(c.target.value,10),document.getElementById("val-surf-res").textContent=`${ie} × ${ie} (${ie*ie} cols)`,tt()}),document.getElementById("sl-surf-yaw").addEventListener("input",c=>{ae=parseFloat(c.target.value),document.getElementById("val-surf-yaw").textContent=`${ae.toFixed(0)}°`,_()}),document.getElementById("sl-surf-pitch").addEventListener("input",c=>{Se=parseFloat(c.target.value),document.getElementById("val-surf-pitch").textContent=`${Se.toFixed(0)}°`,_()});const i=document.getElementById("btn-surf-orbit");i.addEventListener("click",()=>{dt=!dt,i.textContent=dt?"⏹ Stop Orbit":"🔄 Auto-Orbit"})}let qe="product_rule",D=280,X=180,te=70,ne=55,pt=140,Pt=!1,Xt=0,mt=null,tn=null,nn=null,an=null,Mt=null,Bt=null,Rt=null,zt=null,Ht=null,Fn=null,Cn=null,kn=null;const $e=[];let bt=null,At=null;function pa(){n.scene.root.children.length=0,n.text("Calculus & Geometry: Growing Rectangle Area",{fontSize:20,fontWeight:"700",color:"#4ade80"}).at(640,48),n.text("d(u · v) = u · dv + v · du : Geometric decomposition of the product rule via expanding boundary strips",{fontSize:14,color:"#94a3b8"}).at(640,76),mt=new ht({width:D,height:X,fill:"rgba(2, 132, 199, 0.35)",stroke:"#0284c7",strokeWidth:2,anchor:[0,0]}),Mt=n.scene.createEntity("RectBase"),Mt.addPrimitive(mt),tn=new ht({width:te,height:X,fill:"rgba(16, 185, 129, 0.35)",stroke:"#10b981",strokeWidth:2,anchor:[0,0]}),Bt=n.scene.createEntity("RectStripRight"),Bt.addPrimitive(tn),nn=new ht({width:D,height:ne,fill:"rgba(245, 158, 11, 0.35)",stroke:"#f59e0b",strokeWidth:2,anchor:[0,0]}),Rt=n.scene.createEntity("RectStripTop"),Rt.addPrimitive(nn),an=new ht({width:te,height:ne,fill:"rgba(244, 63, 94, 0.45)",stroke:"#f43f5e",strokeWidth:2,anchor:[0,0]}),zt=n.scene.createEntity("RectCorner"),zt.addPrimitive(an),Ht=n.text("u · v",{fontSize:16,fontWeight:"700",color:"#38bdf8"}),Fn=n.text("v · Δu",{fontSize:13,fontWeight:"700",color:"#34d399"}),Cn=n.text("u · Δv",{fontSize:13,fontWeight:"700",color:"#fbbf24"}),kn=n.text("Δu·Δv",{fontSize:11,fontWeight:"700",color:"#f43f5e"}),$e.length=0;for(let e=0;e<40;e++){const t=new L({start:[0,0],end:[0,0],color:"#38bdf8",width:2.2});$e.push(t),n.scene.createEntity(`ParaLine_${e}`).addPrimitive(t)}bt=new st({radius:6,fill:"#f59e0b",stroke:"#ffffff",strokeWidth:2}),At=n.scene.createEntity("ParaDot"),At.addPrimitive(bt),Ue()}function Va(e){Xt+=e*2,qe==="product_rule"?(te=45+35*Math.sin(Xt),ne=35+25*Math.cos(Xt*1.3)):pt=175+110*Math.sin(Xt),Ue()}function Ue(){if(qe==="product_rule"){Mt.visible=!0,Bt.visible=!0,Rt.visible=!0,zt.visible=!0,$e.forEach(c=>c.visible=!1),bt&&(bt.visible=!1);const e=100,t=200;mt.width=D,mt.height=X,Mt.transform.setPosition(e,t),tn.width=te,tn.height=X,Bt.transform.setPosition(e+D,t),nn.width=D,nn.height=ne,Rt.transform.setPosition(e,t+X),an.width=te,an.height=ne,zt.transform.setPosition(e+D,t+X),Ht.at(e+D*.5,t+X*.5),Fn.at(e+D+te*.5,t+X*.5),Cn.at(e+D*.5,t+X+ne*.5),kn.at(e+D+te*.5,t+X+ne*.5);const a=D*X,r=X*te,o=D*ne,i=te*ne;Fe.innerHTML=`
      Original Area (u·v): <span class="val">${a.toFixed(0)}</span> |
      Right (v·Δu): <span class="val" style="color: #34d399;">${r.toFixed(0)}</span> |
      Top (u·Δv): <span class="val" style="color: #fbbf24;">${o.toFixed(0)}</span> |
      Corner (Δu·Δv): <span class="val" style="color: #f43f5e;">${i.toFixed(0)}</span>
    `}else{const e=pt,t=350-e,a=100,r=220;mt.width=e,mt.height=t,Mt.transform.setPosition(a,r),Bt.visible=!1,Rt.visible=!1,zt.visible=!1,Fn.entity.visible=!1,Cn.entity.visible=!1,kn.entity.visible=!1,Ht.entity.visible=!0,Ht.at(a+e*.5,r+t*.5),$e.forEach(S=>S.visible=!0),bt&&(bt.visible=!0);const o=720,i=540,c=480,l=320,s=30625;for(let S=0;S<$e.length;S++){const F=S/$e.length*350,k=(S+1)/$e.length*350,J=F*(350-F),G=k*(350-k),A=o+F/350*c,se=i-J/s*l,R=o+k/350*c,y=i-G/s*l;$e[S].start.set(A,se),$e[S].end.set(R,y)}const d=e*t,f=o+e/350*c,g=i-d/s*l;At==null||At.transform.setPosition(f,g);const v=Math.abs(e-175)<3;Fe.innerHTML=`
      Width w: <span class="val">${e.toFixed(0)}</span> |
      Height h: <span class="val">${t.toFixed(0)}</span> |
      Area A: <span class="val" style="color: ${v?"#4ade80":"#38bdf8"}; font-weight:700;">${d.toFixed(0)} px²</span>
      ${v?'<span style="color: #4ade80; font-weight:700;"> (MAX AREA: SQUARE!)</span>':""}
    `}}function ma(){et.innerHTML=`
    <div class="panel-section-title">Calculus & Geometry Mode</div>
    <select id="sel-rect-mode" style="margin-bottom: 12px;">
      <option value="product_rule" ${qe==="product_rule"?"selected":""}>Calculus: Product Rule Proof</option>
      <option value="optimization" ${qe==="optimization"?"selected":""}>Optimization: Max Area (Square)</option>
    </select>

    ${qe==="product_rule"?`
      <div class="param-group">
        <div class="param-label">
          <span>Width (u):</span>
          <span class="val" id="val-rect-u">${D} px</span>
        </div>
        <input type="range" id="sl-rect-u" class="param-slider" min="140" max="380" step="5" value="${D}" />
      </div>

      <div class="param-group">
        <div class="param-label">
          <span>Height (v):</span>
          <span class="val" id="val-rect-v">${X} px</span>
        </div>
        <input type="range" id="sl-rect-v" class="param-slider" min="100" max="260" step="5" value="${X}" />
      </div>

      <div class="param-group">
        <div class="param-label">
          <span>Growth Δu:</span>
          <span class="val" id="val-rect-du">${te.toFixed(0)} px</span>
        </div>
        <input type="range" id="sl-rect-du" class="param-slider" min="10" max="100" step="2" value="${te}" />
      </div>

      <div class="param-group">
        <div class="param-label">
          <span>Growth Δv:</span>
          <span class="val" id="val-rect-dv">${ne.toFixed(0)} px</span>
        </div>
        <input type="range" id="sl-rect-dv" class="param-slider" min="10" max="90" step="2" value="${ne}" />
      </div>
    `:`
      <div class="param-group">
        <div class="param-label">
          <span>Width (w):</span>
          <span class="val" id="val-rect-optw">${pt.toFixed(0)} px</span>
        </div>
        <input type="range" id="sl-rect-optw" class="param-slider" min="50" max="300" step="5" value="${pt}" />
      </div>
      <div style="font-size: 0.74rem; color: #94a3b8; line-height: 1.4; margin-top: 6px;">
        Fixed Perimeter: P = 700 px.<br/>
        Height h = 350 - w.<br/>
        Area A(w) = w · (350 - w).<br/>
        Peak occurs at w = 175 px (Square!).
      </div>
    `}

    <button class="btn-action" id="btn-rect-anim" style="margin-top: 14px; background: #059669; border-color: #10b981;">
      ${Pt?"Stop Animation":"✨ Animate Growth Pulse"}
    </button>
  `,document.getElementById("sel-rect-mode").addEventListener("change",t=>{qe=t.target.value,pa(),ma()}),qe==="product_rule"?(document.getElementById("sl-rect-u").addEventListener("input",t=>{D=parseFloat(t.target.value),document.getElementById("val-rect-u").textContent=`${D} px`,Ue()}),document.getElementById("sl-rect-v").addEventListener("input",t=>{X=parseFloat(t.target.value),document.getElementById("val-rect-v").textContent=`${X} px`,Ue()}),document.getElementById("sl-rect-du").addEventListener("input",t=>{te=parseFloat(t.target.value),document.getElementById("val-rect-du").textContent=`${te.toFixed(0)} px`,Ue()}),document.getElementById("sl-rect-dv").addEventListener("input",t=>{ne=parseFloat(t.target.value),document.getElementById("val-rect-dv").textContent=`${ne.toFixed(0)} px`,Ue()})):document.getElementById("sl-rect-optw").addEventListener("input",t=>{pt=parseFloat(t.target.value),document.getElementById("val-rect-optw").textContent=`${pt.toFixed(0)} px`,Ue()});const e=document.getElementById("btn-rect-anim");e.addEventListener("click",()=>{Pt=!Pt,e.textContent=Pt?"Stop Animation":"✨ Animate Growth Pulse"})}let fe="euler",nt=2.4,at=1.8,sn=!0,Mn=!0,re=!1,ge=5,ze=null,Bn=null,Rn=null,ee=.85,Lt=.8,Ye=!0,ft=!0,Wt=!0,zn=!0,jn=null,Ke=null,T=null,An=null,Wn=null;function Tn(){n.scene.root.children.length=0,n.latexOverlay.clear(),fe==="euler"?Da():Ga()}function Da(){n.latex("\\mathbf{e^{i\\theta} = \\cos\\theta + i\\sin\\theta} \\quad \\text{Euler's Formula: Complex Plane and Wave Perspective}",{fontSize:17,color:"#38bdf8",background:"rgba(15, 23, 42, 0.92)",border:"1px solid rgba(56, 189, 248, 0.35)",padding:7,borderRadius:8}).at(560,36),n.latex("\\mathbb{C} \\text{ Argand Unit Circle } (|z| = 1)",{fontSize:13,color:"#94a3b8",background:"rgba(15, 23, 42, 0.7)",padding:4,borderRadius:4}).at(200,200),n.latex("\\text{2D Harmonic Waves: } \\theta \\mapsto (\\cos\\theta, \\sin\\theta)",{fontSize:13,color:"#94a3b8",background:"rgba(15, 23, 42, 0.7)",padding:4,borderRadius:4}).at(620,200),jn=new Jn({origin:[200,390],unitSize:100,xRange:[-1.6,1.6],yRange:[-1.5,1.5],xStep:1,yStep:1,showPolarGrid:!0,polarRays:12,polarColor:"rgba(56, 189, 248, 0.15)",highlightUnitCircle:!0,gridColor:"rgba(51, 65, 85, 0.35)",axisColor:"#94a3b8",axisWidth:2,xAxisLabel:"Re",yAxisLabel:"Im"}),jn.addToScene(n.scene),Ke=new ya({origin:[430,390],unitSize:[60,100],xRange:[0,8],yRange:[-1.5,1.5],xStep:1.5708,yStep:1,gridColor:"rgba(51, 65, 85, 0.35)",axisColor:"#94a3b8",axisWidth:2,xAxisLabel:"θ (rad)",yAxisLabel:"Value",showNumbers:!1}),Ke.addToScene(n.scene),n.latex("+1",{fontSize:11,color:"#64748b"}).at(416,290),n.latex("0",{fontSize:11,color:"#64748b"}).at(418,390),n.latex("-1",{fontSize:11,color:"#64748b"}).at(416,490),n.latex("0",{fontSize:11,color:"#64748b"}).at(430,408),n.latex("\\frac{\\pi}{2}",{fontSize:12,color:"#94a3b8"}).at(430+1.5708*60,412),n.latex("\\pi",{fontSize:13,color:"#94a3b8"}).at(430+3.1416*60,410),n.latex("\\frac{3\\pi}{2}",{fontSize:12,color:"#94a3b8"}).at(430+4.7124*60,412),n.latex("2\\pi",{fontSize:13,color:"#94a3b8"}).at(430+6.2832*60,410),_n(),n.latex("\\color{#38bdf8}{y = \\sin\\theta}",{fontSize:12,background:"rgba(15, 23, 42, 0.7)",padding:3,borderRadius:4}).at(850,310),n.latex("\\color{#f59e0b}{y = \\cos\\theta}",{fontSize:12,background:"rgba(15, 23, 42, 0.7)",padding:3,borderRadius:4}).at(850,460),T=new xt("EulerDynamicGroup"),n.scene.root.addChild(T),An=n.latex("",{fontSize:14,color:"#f8fafc",background:"rgba(15, 23, 42, 0.94)",border:"1px solid rgba(56, 189, 248, 0.4)",padding:10,borderRadius:8}).at(750,115).primitive,Wn=n.latex("",{fontSize:14,color:"#cbd5e1",background:"rgba(15, 23, 42, 0.92)",border:"1px solid rgba(51, 65, 85, 0.6)",padding:8,borderRadius:8}).at(200,560).primitive,Ne()}function _n(){Ke&&(Ke.clearPlots(),ft&&Ke.plot(e=>Math.sin(e),{xRange:[0,8],color:"#38bdf8",width:2.8,samples:250}),Wt&&Ke.plot(e=>Math.cos(e),{xRange:[0,8],color:"#f59e0b",width:2.2,samples:250,opacity:.85}))}function Ne(){if(!T||!Ke)return;T.children.length=0,T.primitives.length=0;const e=(ee%(2*Math.PI)+2*Math.PI)%(2*Math.PI),t=Math.cos(e),a=Math.sin(e),r=e*180/Math.PI,o=200,i=390,c=100,l=o+c*t,s=i-c*a,d=430,f=60,g=100,v=d+f*e,S=d+f*e,F=i-g*t;if(e>.05){const I=new xt("EulerArc");I.transform.setPosition(o,i),I.addPrimitive(new st({radius:28,startAngle:-e,endAngle:0,fill:"rgba(56, 189, 248, 0.2)",stroke:"#38bdf8",strokeWidth:1.5})),T.addChild(I)}Wt&&T.addPrimitive(new L({start:[o,i],end:[l,i],color:"#f59e0b",width:3.8})),ft&&(T.addPrimitive(new L({start:[l,i],end:[l,s],color:"#38bdf8",width:2.2,dash:[4,4]})),T.addPrimitive(new L({start:[o,i],end:[o,s],color:"#38bdf8",width:3.5}))),T.addPrimitive(new Ae({start:[o,i],end:[l,s],color:"#38bdf8",width:3.2,headLength:12}));const k=new xt("EulerPhasorTip");if(k.transform.setPosition(l,s),k.addPrimitive(new st({radius:5.5,fill:"#ffffff",stroke:"#38bdf8",strokeWidth:2})),T.addChild(k),zn&&ft&&T.addPrimitive(new L({start:[l,s],end:[v,s],color:"#38bdf8",width:2.2,dash:[6,4]})),ft){T.addPrimitive(new L({start:[v,i],end:[v,s],color:"rgba(56, 189, 248, 0.45)",width:1.5,dash:[3,3]}));const I=new xt("EulerSineDot");I.transform.setPosition(v,s),I.addPrimitive(new st({radius:5.5,fill:"#38bdf8",stroke:"#ffffff",strokeWidth:2})),T.addChild(I)}if(Wt){T.addPrimitive(new L({start:[S,i],end:[S,F],color:"rgba(245, 158, 11, 0.45)",width:1.5,dash:[3,3]}));const I=new xt("EulerCosDot");I.transform.setPosition(S,F),I.addPrimitive(new st({radius:5,fill:"#f59e0b",stroke:"#ffffff",strokeWidth:1.8})),T.addChild(I)}const J=a>=0?"+":"-",G=Math.abs(a).toFixed(2),A=t.toFixed(2),se=e.toFixed(2),R=r.toFixed(1),y=`\\begin{aligned}
e^{i\\theta} &= \\cos\\theta + i\\sin\\theta \\\\[4pt]
e^{${se}i} &= \\mathbf{${A}} ${J} \\mathbf{${G}}i \\\\[4pt]
\\theta &= ${se}\\text{ rad } (${R}^\\circ) \\\\[4pt]
\\color{#f59e0b}{\\text{Re: } \\cos\\theta} &= ${A} \\\\[3pt]
\\color{#38bdf8}{\\text{Im: } \\sin\\theta} &= ${a.toFixed(2)} \\\\[4pt]
|e^{i\\theta}| &= \\sqrt{${A}^2 + ${G}^2} = 1.00
\\end{aligned}`;An&&An.setTex(y);const W=Math.abs(e-Math.PI)<.15;let Y="";W?Y="\\mathbf{e^{i\\pi} + 1 = 0} \\quad \\color{#10b981}{\\text{Euler's Identity! } (\\theta = \\pi = 180^\\circ)}":e<.12||Math.abs(e-2*Math.PI)<.12?Y="e^{i(0)} = 1 + 0i = 1 \\quad (\\theta = 0^\\circ)":Math.abs(e-Math.PI/2)<.12?Y="e^{i\\frac{\\pi}{2}} = 0 + 1i = i \\quad (\\theta = 90^\\circ)":Math.abs(e-3*Math.PI/2)<.12?Y="e^{i\\frac{3\\pi}{2}} = 0 - 1i = -i \\quad (\\theta = 270^\\circ)":Y="e^{i\\theta} = \\cos\\theta + i\\sin\\theta \\quad [\\text{Try Preset } \\theta = \\pi \\text{ below!}]",Wn&&Wn.setTex(Y),Fe.innerHTML=`
    θ: <span class="val">${r.toFixed(1)}° (${e.toFixed(2)} rad)</span> &nbsp;|&nbsp; 
    e<sup>iθ</sup> = <span class="val">${A} ${J} ${G}i</span> &nbsp;|&nbsp;
    |z| = <span class="val">1.00</span>
  `}function Xa(e){ee=(ee+Lt*e)%(2*Math.PI),Ne();const t=document.getElementById("sl-euler-theta");if(t){t.value=ee.toFixed(2);const a=document.getElementById("val-euler-theta");a&&(a.textContent=`${ee.toFixed(2)} rad (${(ee*180/Math.PI%360).toFixed(0)}°)`)}}function Ga(){n.latex("\\mathbb{C} \\text{ Complex Plane and Euler Form: } z = a + bi = r e^{i\\theta}",{fontSize:18,color:"#38bdf8",background:"rgba(15, 23, 42, 0.9)",border:"1px solid rgba(56, 189, 248, 0.35)",padding:8,borderRadius:8}).at(620,36),ze=new Jn({origin:[450,400],unitSize:64,xRange:[-5,5],yRange:[-4,4],showPolarGrid:sn,highlightUnitCircle:!0,gridColor:"rgba(51, 65, 85, 0.4)",axisColor:"#94a3b8",axisWidth:2}),ze.addToScene(n.scene),Bn=n.latex("",{name:"ComplexFormulaCard",fontSize:16,color:"#f8fafc",background:"rgba(15, 23, 42, 0.92)",border:"1px solid rgba(56, 189, 248, 0.4)",padding:12,borderRadius:8}).at(890,240).primitive,Rn=n.latex("",{name:"ComplexPhysicsPill",fontSize:15,color:"#10b981",background:"rgba(15, 23, 42, 0.9)",border:"1px solid rgba(16, 185, 129, 0.4)",padding:8,borderRadius:6}).at(890,440).primitive,He()}function He(){if(!ze)return;ze.showPolarGrid=sn,ze.rebuild(),ze.clearPlots();const e=Ea.from(nt,at);re&&ze.plotRootsOfUnity(ge,{color:"#10b981",connectPolygon:!0,polygonFill:"rgba(16, 185, 129, 0.15)",radius:5}),ze.plotComplex(e,{color:"#38bdf8",width:3.5,showComponents:!0,showAngleArc:!0,showModulusCircle:Mn,label:`z = ${e.toLatex()}`});const t=e.modulus,a=e.argument,r=a*180/Math.PI,o=e.im>=0?"+":"-",i=Math.abs(e.im).toFixed(2),l=`\\begin{aligned}
z &= ${e.re.toFixed(2)} ${o} ${i}i \\\\[6pt]
|z| &= \\sqrt{a^2 + b^2} = ${t.toFixed(2)} \\\\[6pt]
\\theta &= \\operatorname{atan2}(b, a) = ${a.toFixed(2)}\\text{ rad } (${r.toFixed(1)}^\\circ) \\\\[6pt]
z &= ${t.toFixed(2)}\\, e^{${a.toFixed(2)} i}
\\end{aligned}`;Bn&&Bn.setTex(l);const s=re?`z^{${ge}} = 1 \\implies z_k = \\exp\\left(\\frac{2\\pi i k}{${ge}}\\right)`:"e^{i\\pi} + 1 = 0 \\quad \\text{(Euler's Identity)}";Rn&&Rn.setTex(s),Fe.innerHTML=`
    Modulus: <span class="val">|z| = ${t.toFixed(2)}</span> &nbsp;|&nbsp; 
    Phase: <span class="val">θ = ${r.toFixed(1)}°</span>
  `}function Vn(){var e,t,a,r,o,i,c,l,s,d,f,g,v,S,F,k,J,G,A,se;if(et.innerHTML=`
    <div style="font-size: 0.85rem; font-weight: 700; color: #38bdf8; margin-bottom: 12px;">Complex Plane & Euler Controls</div>

    <div style="display: flex; gap: 6px; margin-bottom: 14px;">
      <button id="btn-submode-euler" class="btn-preset" style="flex: 1; ${fe==="euler"?"background: #0284c7; color: white; border-color: #38bdf8;":""}">
        🌊 Euler & Waves
      </button>
      <button id="btn-submode-vector" class="btn-preset" style="flex: 1; ${fe==="vector"?"background: #0284c7; color: white; border-color: #38bdf8;":""}">
        ↗ Vector & Roots
      </button>
    </div>

    ${fe==="euler"?`
      <div class="param-group">
        <button class="btn-action" id="btn-euler-play" style="background: ${Ye?"#0369a1":"#059669"}; border-color: #38bdf8; margin-bottom: 10px;">
          ${Ye?"⏸ Pause Continuous Rotation":"▶ Play Phasor Rotation"}
        </button>
      </div>

      <div class="param-group">
        <div class="param-label">
          <span>Phasor Angle (θ)</span>
          <span id="val-euler-theta" style="color: #38bdf8;">${ee.toFixed(2)} rad (${(ee*180/Math.PI%360).toFixed(0)}°)</span>
        </div>
        <input type="range" id="sl-euler-theta" class="param-slider" min="0" max="6.283" step="0.02" value="${ee}" />
      </div>

      <div class="param-group">
        <div class="param-label">
          <span>Rotation Speed</span>
          <span id="val-euler-speed" style="color: #38bdf8;">${Lt.toFixed(1)} rad/s</span>
        </div>
        <input type="range" id="sl-euler-speed" class="param-slider" min="0.1" max="3.0" step="0.1" value="${Lt}" />
      </div>

      <div class="param-group">
        <div class="param-label"><span>Wave & Projection Layers</span></div>
        <label style="display: flex; align-items: center; gap: 8px; font-size: 0.78rem; color: #cbd5e1; cursor: pointer; margin-bottom: 5px;">
          <input type="checkbox" id="chk-euler-sine" ${ft?"checked":""} style="accent-color: #38bdf8;" />
          Show Sine Wave (Cyan: Im = sin θ)
        </label>
        <label style="display: flex; align-items: center; gap: 8px; font-size: 0.78rem; color: #cbd5e1; cursor: pointer; margin-bottom: 5px;">
          <input type="checkbox" id="chk-euler-cos" ${Wt?"checked":""} style="accent-color: #f59e0b;" />
          Show Cosine Wave (Amber: Re = cos θ)
        </label>
        <label style="display: flex; align-items: center; gap: 8px; font-size: 0.78rem; color: #cbd5e1; cursor: pointer;">
          <input type="checkbox" id="chk-euler-beams" ${zn?"checked":""} style="accent-color: #38bdf8;" />
          Projection Tracer Beams (Complex ↔ Wave)
        </label>
      </div>

      <div class="param-group">
        <div class="param-label"><span>Key Angle Presets</span></div>
        <div class="presets-grid">
          <button class="btn-preset" id="pre-euler-0">θ = 0 (1)</button>
          <button class="btn-preset" id="pre-euler-pi4">θ = π/4 (45°)</button>
          <button class="btn-preset" id="pre-euler-pi2">θ = π/2 (i)</button>
          <button class="btn-preset" id="pre-euler-pi" style="color: #10b981; font-weight: 700;">θ = π (-1) ★</button>
          <button class="btn-preset" id="pre-euler-3pi2">θ = 3π/2 (-i)</button>
          <button class="btn-preset" id="pre-euler-2pi">θ = 2π (1)</button>
        </div>
      </div>

      <div style="font-size: 0.72rem; color: #94a3b8; line-height: 1.4; margin-top: 14px; background: rgba(30, 41, 59, 0.6); padding: 8px; border-radius: 6px;">
        💡 <b>Dual Perspective Insight:</b> The horizontal dashed beam connects the complex tip $(\\cos\\theta, \\sin\\theta)$ directly across to the 2D sine wave. Circular rotation in $\\mathbb{C}$ translates into harmonic waves!
      </div>
    `:`
      <div class="param-group">
        <div class="param-label">
          <span>Real Part (a = Re)</span>
          <span id="label-re" style="color: #38bdf8;">${nt.toFixed(2)}</span>
        </div>
        <input type="range" id="slider-re" class="param-slider" min="-4.0" max="4.0" step="0.1" value="${nt}" />
      </div>

      <div class="param-group">
        <div class="param-label">
          <span>Imaginary Part (b = Im)</span>
          <span id="label-im" style="color: #38bdf8;">${at.toFixed(2)}</span>
        </div>
        <input type="range" id="slider-im" class="param-slider" min="-3.2" max="3.2" step="0.1" value="${at}" />
      </div>

      <div class="param-group">
        <div class="param-label"><span>Polar Circle Grid</span></div>
        <label style="display: flex; align-items: center; gap: 8px; font-size: 0.78rem; color: #cbd5e1; cursor: pointer;">
          <input type="checkbox" id="check-polar" ${sn?"checked":""} style="accent-color: #38bdf8;" />
          Concentric Modulus Circles & Rays
        </label>
      </div>

      <div class="param-group">
        <div class="param-label"><span>Modulus Circle (|z|)</span></div>
        <label style="display: flex; align-items: center; gap: 8px; font-size: 0.78rem; color: #cbd5e1; cursor: pointer;">
          <input type="checkbox" id="check-modulus" ${Mn?"checked":""} style="accent-color: #38bdf8;" />
          Display radius |z| circle
        </label>
      </div>

      <div class="param-group">
        <div class="param-label">
          <span>Roots of Unity (z^N = 1)</span>
          <span id="label-roots-n" style="color: #10b981;">${re?`N = ${ge}`:"Off"}</span>
        </div>
        <select id="select-roots">
          <option value="0" ${re?"":"selected"}>Disabled (Single Vector)</option>
          <option value="3" ${re&&ge===3?"selected":""}>3rd Roots (Equilateral Triangle)</option>
          <option value="4" ${re&&ge===4?"selected":""}>4th Roots (Square: ±1, ±i)</option>
          <option value="5" ${re&&ge===5?"selected":""}>5th Roots (Regular Pentagon)</option>
          <option value="6" ${re&&ge===6?"selected":""}>6th Roots (Regular Hexagon)</option>
          <option value="8" ${re&&ge===8?"selected":""}>8th Roots (Regular Octagon)</option>
        </select>
      </div>

      <div class="presets-grid">
        <button class="btn-preset" id="preset-euler">Euler: i</button>
        <button class="btn-preset" id="preset-golden">1 + i√3</button>
        <button class="btn-preset" id="preset-diag">3 + 2i</button>
        <button class="btn-preset" id="preset-neg">-2 - 2i</button>
      </div>

      <div style="font-size: 0.72rem; color: #94a3b8; line-height: 1.4; margin-top: 14px; background: rgba(30, 41, 59, 0.6); padding: 8px; border-radius: 6px;">
        💡 Every mathematical equation above is rendered natively in real-time via <b>KaTeX</b>.
      </div>
    `}
  `,(e=document.getElementById("btn-submode-euler"))==null||e.addEventListener("click",()=>{fe!=="euler"&&(fe="euler",Tn(),Vn())}),(t=document.getElementById("btn-submode-vector"))==null||t.addEventListener("click",()=>{fe!=="vector"&&(fe="vector",Tn(),Vn())}),fe==="euler"){const R=document.getElementById("btn-euler-play");R==null||R.addEventListener("click",()=>{Ye=!Ye,R.textContent=Ye?"⏸ Pause Continuous Rotation":"▶ Play Phasor Rotation",R.style.background=Ye?"#0369a1":"#059669"});const y=document.getElementById("sl-euler-theta");y==null||y.addEventListener("input",I=>{ee=parseFloat(I.target.value);const pe=document.getElementById("val-euler-theta");pe&&(pe.textContent=`${ee.toFixed(2)} rad (${(ee*180/Math.PI%360).toFixed(0)}°)`),Ne()});const W=document.getElementById("sl-euler-speed");W==null||W.addEventListener("input",I=>{Lt=parseFloat(I.target.value);const pe=document.getElementById("val-euler-speed");pe&&(pe.textContent=`${Lt.toFixed(1)} rad/s`)}),(a=document.getElementById("chk-euler-sine"))==null||a.addEventListener("change",I=>{ft=I.target.checked,_n(),Ne()}),(r=document.getElementById("chk-euler-cos"))==null||r.addEventListener("change",I=>{Wt=I.target.checked,_n(),Ne()}),(o=document.getElementById("chk-euler-beams"))==null||o.addEventListener("change",I=>{zn=I.target.checked,Ne()});const Y=I=>{ee=I,y&&(y.value=I.toFixed(2));const pe=document.getElementById("val-euler-theta");pe&&(pe.textContent=`${I.toFixed(2)} rad (${(I*180/Math.PI%360).toFixed(0)}°)`),Ne()};(i=document.getElementById("pre-euler-0"))==null||i.addEventListener("click",()=>Y(0)),(c=document.getElementById("pre-euler-pi4"))==null||c.addEventListener("click",()=>Y(Math.PI/4)),(l=document.getElementById("pre-euler-pi2"))==null||l.addEventListener("click",()=>Y(Math.PI/2)),(s=document.getElementById("pre-euler-pi"))==null||s.addEventListener("click",()=>Y(Math.PI)),(d=document.getElementById("pre-euler-3pi2"))==null||d.addEventListener("click",()=>Y(3*Math.PI/2)),(f=document.getElementById("pre-euler-2pi"))==null||f.addEventListener("click",()=>Y(2*Math.PI))}else{(g=document.getElementById("slider-re"))==null||g.addEventListener("input",y=>{nt=parseFloat(y.target.value),document.getElementById("label-re").textContent=nt.toFixed(2),He()}),(v=document.getElementById("slider-im"))==null||v.addEventListener("input",y=>{at=parseFloat(y.target.value),document.getElementById("label-im").textContent=at.toFixed(2),He()}),(S=document.getElementById("check-polar"))==null||S.addEventListener("change",y=>{sn=y.target.checked,He()}),(F=document.getElementById("check-modulus"))==null||F.addEventListener("change",y=>{Mn=y.target.checked,He()}),(k=document.getElementById("select-roots"))==null||k.addEventListener("change",y=>{const W=parseInt(y.target.value);W===0?(re=!1,document.getElementById("label-roots-n").textContent="Off"):(re=!0,ge=W,document.getElementById("label-roots-n").textContent=`N = ${W}`),He()});const R=(y,W)=>{nt=y,at=W,document.getElementById("slider-re").value=String(y),document.getElementById("slider-im").value=String(W),document.getElementById("label-re").textContent=y.toFixed(2),document.getElementById("label-im").textContent=W.toFixed(2),He()};(J=document.getElementById("preset-euler"))==null||J.addEventListener("click",()=>R(0,1)),(G=document.getElementById("preset-golden"))==null||G.addEventListener("click",()=>R(1,1.73)),(A=document.getElementById("preset-diag"))==null||A.addEventListener("click",()=>R(3,2)),(se=document.getElementById("preset-neg"))==null||se.addEventListener("click",()=>R(-2,-2))}}function Ve(e){ot=e,window.history.replaceState(null,"",`?tab=${e}`),Qn.classList.toggle("active",e==="integral"),Kn.classList.toggle("active",e==="complex"),ea.classList.toggle("active",e==="surface"),ta.classList.toggle("active",e==="fourier"),na.classList.toggle("active",e==="rectangle"),aa.classList.toggle("active",e==="vectors"),sa.classList.toggle("active",e==="matrices"),e!=="complex"&&n.latexOverlay.clear(),typeof Te<"u"&&Te&&(Te.enableOrbit=e==="surface",Te.enablePan=e==="surface",Te.enableZoom=e==="surface",e!=="surface"&&(Dn.style.cursor="default")),e==="integral"?(Q.textContent="Calculus: Riemann Sums",Q.style.color="#f59e0b",La(),Fa()):e==="complex"?(Q.textContent="Complex Analysis & LaTeX Typesetting",Q.style.color="#38bdf8",Tn(),Vn()):e==="surface"?(Q.textContent="Multivariable: 3D Surface & Cuboids",Q.style.color="#38bdf8",tt(),Me()):e==="fourier"?(Q.textContent="Harmonics: Fourier Wave Synthesis",Q.style.color="#c084fc",Ma(),Ra()):e==="rectangle"?(Q.textContent="Geometry: Growing Rect & Product Rule",Q.style.color="#4ade80",pa(),ma()):e==="vectors"?(Q.textContent="Linear Algebra: Vectors",Q.style.color="#34d399",Ca(),yt()):e==="matrices"&&(Q.textContent="Linear Algebra: Matrix Transform",Q.style.color="#38bdf8",ka(),da())}Qn.addEventListener("click",()=>Ve("integral"));Kn.addEventListener("click",()=>Ve("complex"));ea.addEventListener("click",()=>Ve("surface"));ta.addEventListener("click",()=>Ve("fourier"));na.addEventListener("click",()=>Ve("rectangle"));aa.addEventListener("click",()=>Ve("vectors"));sa.addEventListener("click",()=>Ve("matrices"));const Te=new Ia({camera:oe,canvas:Dn,dragMode:Xe,onChange:()=>{ot==="surface"&&(Aa(),Yt(),_())}});n.onCanvasReplaced(e=>{Te.setCanvas(e)});Tt&&_t&&(Tt.addEventListener("click",()=>{n.setRenderer(new ha),Tt.classList.add("active"),_t.classList.remove("active"),Vt&&(Vt.textContent="Canvas 2D")}),_t.addEventListener("click",()=>{try{n.setRenderer(new xa),_t.classList.add("active"),Tt.classList.remove("active"),Vt&&(Vt.textContent="WebGL 2.0")}catch(e){alert(`WebGL 2.0 initialization failed: ${e.message}`)}}));const Ya=new URLSearchParams(window.location.search).get("tab");Ve(Ya||"surface");n.loop(e=>{pn++;const t=performance.now();if(t-mn>=250){const a=pn*1e3/(t-mn);pn=0,mn=t,On.textContent=a.toFixed(1),On.className=a>=55?"val val-good":"val",Sa.textContent=`${n.engine.renderer.stats.frameTimeMs.toFixed(2)} ms`}ot==="fourier"&&wt?Ba(e):ot==="surface"&&dt?_a(e):ot==="rectangle"&&Pt?Va(e):ot==="complex"&&fe==="euler"&&Ye&&Xa(e)});

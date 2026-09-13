var G=Object.defineProperty;var X=(M,i,t)=>i in M?G(M,i,{enumerable:!0,configurable:!0,writable:!0,value:t}):M[i]=t;var g=(M,i,t)=>X(M,typeof i!="symbol"?i+"":i,t);import{S as Y,E as Q,i as B,F,j as V,b as K,d as W,k as U,W as Z,c as tt,l as O}from"./VisualScene-CQBUNvPk.js";const b=class b{static initBuiltIns(){b.initialized||(b.initialized=!0,b.register("spectrum",[{t:0,color:[239,68,68]},{t:.2,color:[249,115,22]},{t:.4,color:[234,179,8]},{t:.6,color:[34,197,94]},{t:.8,color:[6,182,212]},{t:1,color:[168,85,247]}]),b.register("viridis",[{t:0,color:[68,1,84]},{t:.25,color:[59,82,139]},{t:.5,color:[33,145,140]},{t:.75,color:[94,201,98]},{t:1,color:[253,231,37]}]),b.register("plasma",[{t:0,color:[13,8,135]},{t:.25,color:[126,3,168]},{t:.5,color:[204,71,120]},{t:.75,color:[248,149,64]},{t:1,color:[240,249,33]}]),b.register("ocean",[{t:0,color:[15,23,42]},{t:.25,color:[14,116,144]},{t:.5,color:[6,182,212]},{t:.75,color:[52,211,153]},{t:1,color:[224,242,254]}]),b.register("sunset",[{t:0,color:[49,10,82]},{t:.3,color:[180,24,80]},{t:.65,color:[249,115,22]},{t:1,color:[250,204,21]}]),b.register("turbo",[{t:0,color:[48,18,59]},{t:.2,color:[70,134,251]},{t:.4,color:[27,229,181]},{t:.6,color:[164,252,60]},{t:.8,color:[251,155,38]},{t:1,color:[122,4,3]}]),b.register("coolwarm",[{t:0,color:[59,76,192]},{t:.5,color:[221,221,221]},{t:1,color:[180,4,38]}]))}static register(i,t){const e=[...t].sort((o,r)=>o.t-r.t);b.maps.set(i.toLowerCase(),e)}static listNames(){return b.initialized||b.initBuiltIns(),Array.from(b.maps.keys())}static sampleRgb(i,t){b.initialized||b.initBuiltIns();const e=b.maps.get(i.toLowerCase())??b.maps.get("spectrum"),o=Math.max(0,Math.min(1,t));if(o<=e[0].t)return[...e[0].color];if(o>=e[e.length-1].t)return[...e[e.length-1].color];for(let r=0;r<e.length-1;r++){const a=e[r],d=e[r+1];if(o>=a.t&&o<=d.t){const c=d.t-a.t,l=c>0?(o-a.t)/c:0,y=Math.round(a.color[0]+(d.color[0]-a.color[0])*l),h=Math.round(a.color[1]+(d.color[1]-a.color[1])*l),m=Math.round(a.color[2]+(d.color[2]-a.color[2])*l);return[y,h,m]}}return[255,255,255]}static sample(i,t){const[e,o,r]=b.sampleRgb(i,t);return`rgb(${e}, ${o}, ${r})`}static sampleHex(i,t){const[e,o,r]=b.sampleRgb(i,t);return`#${((1<<24)+(e<<16)+(o<<8)+r).toString(16).slice(1)}`}static sampleWithLighting(i,t,e,o=[.42,-.56,.71],r=.38,a=.62){const[d,c,l]=b.sampleRgb(i,t);if(!e)return`rgb(${d}, ${c}, ${l})`;const y=e[0]*o[0]+e[1]*o[1]+e[2]*o[2],h=Math.max(0,Math.min(1.4,r+a*Math.max(0,y))),m=Math.min(255,Math.round(d*h)),s=Math.min(255,Math.round(c*h)),n=Math.min(255,Math.round(l*h));return`rgb(${m}, ${s}, ${n})`}static toCssGradient(i,t="to right"){b.initialized||b.initBuiltIns();const o=(b.maps.get(i.toLowerCase())??b.maps.get("spectrum")).map(r=>`rgb(${r.color[0]}, ${r.color[1]}, ${r.color[2]}) ${Math.round(r.t*100)}%`);return`linear-gradient(${t}, ${o.join(", ")})`}};g(b,"maps",new Map),g(b,"initialized",!1);let j=b;j.initBuiltIns();class I{static parse(i){var h,m;const t=typeof i=="string"?JSON.parse(i):i,e=((h=t.dimensions)==null?void 0:h.width)??1280,o=((m=t.dimensions)==null?void 0:m.height)??720,r=t.backgroundColor??"#040711",a=new Y({width:e,height:o,backgroundColor:r}),d=new Map,c=new Map;for(const s of t.entities){const n=new Q(s.name||s.id);if(s.transform&&(s.transform.position&&n.transform.setPosition(s.transform.position[0],s.transform.position[1]),s.transform.rotation!==void 0?n.transform.setRotation(s.transform.rotation):s.transform.rotationDeg!==void 0&&n.transform.setRotation(s.transform.rotationDeg*Math.PI/180),s.transform.scale!==void 0&&(Array.isArray(s.transform.scale)?n.transform.setScale(s.transform.scale[0],s.transform.scale[1]):n.transform.setScale(s.transform.scale))),s.opacity!==void 0&&(n.opacity=s.opacity),s.visible!==void 0&&(n.visible=s.visible),s.primitives)for(const p of s.primitives){const u=I.createPrimitive(p);u&&n.addPrimitive(u)}s.asset&&(typeof s.asset=="string"?n.addPrimitive(new B({model:s.asset})):typeof s.asset=="object"&&n.addPrimitive(new B(s.asset))),d.set(s.id,n),c.set(s.id,s)}for(const[s,n]of c){const p=d.get(s);n.parent&&d.has(n.parent)?d.get(n.parent).addChild(p):a.root.addChild(p)}if(t.relationships){a.update(0);for(const s of t.relationships){const n=d.get(s.source),p=d.get(s.target);if(!n||!p)continue;const u=new F(n),v=new F(p),f=s.margin??10;switch(s.type){case"above":u.above(v,f);break;case"below":u.below(v,f);break;case"rightOf":u.rightOf(v,f);break;case"leftOf":u.leftOf(v,f);break;case"centeredOn":u.centeredOn(v);break}}}a.update(0);const l=new Map;for(const[s,n]of d.entries())l.set(s,{opacity:n.opacity,visible:n.visible,position:[n.transform.position.x,n.transform.position.y],scale:[n.transform.scale.x,n.transform.scale.y],rotation:n.transform.rotation,primitives:[...n.primitives]});return{scene:a,ir:t,entityMap:d,applyState:s=>{var p,u,v,f;if(!t.states||!t.states[s])return!1;for(const[k,S]of l.entries()){const x=d.get(k);x&&(x.opacity=S.opacity,x.visible=S.visible,x.transform.setPosition(S.position[0],S.position[1]),x.transform.setScale(S.scale[0],S.scale[1]),x.transform.setRotation(S.rotation),x.primitives=[...S.primitives])}const n=t.states[s];if(n.overrides)for(const[k,S]of Object.entries(n.overrides)){const x=d.get(k);if(!x)continue;const C=S;C.opacity!==void 0&&(x.opacity=C.opacity),C.visible!==void 0&&(x.visible=C.visible);const $=C.position||((p=C.transform)==null?void 0:p.position);$&&x.transform.setPosition($[0],$[1]);const T=C.rotation!==void 0?C.rotation:((u=C.transform)==null?void 0:u.rotation)??(((v=C.transform)==null?void 0:v.rotationDeg)!==void 0?C.transform.rotationDeg*Math.PI/180:void 0);T!==void 0&&x.transform.setRotation(T);const E=C.scale!==void 0?C.scale:(f=C.transform)==null?void 0:f.scale;if(E!==void 0&&(Array.isArray(E)?x.transform.setScale(E[0],E[1]):x.transform.setScale(E)),C.primitives&&Array.isArray(C.primitives)){x.primitives=[];for(const P of C.primitives){const L=I.createPrimitive(P);L&&x.addPrimitive(L)}}}return a.update(0),!0}}}static registerPrimitive(i,t,e){V.register(i,{factory:t,drawHandler:e})}static createPrimitive(i){return V.create(i)}}class et{constructor(i,t,e={}){g(this,"container");g(this,"course");g(this,"currentStepIndex",0);g(this,"options");g(this,"engine",null);g(this,"canvas",null);g(this,"parsedScene",null);g(this,"currentSceneUrl",null);g(this,"controlValues",{});g(this,"checkpointSolved",{});g(this,"rootEl",null);g(this,"viewportEl",null);g(this,"lessonPanelEl",null);g(this,"titleEl",null);g(this,"contentEl",null);g(this,"controlsContainerEl",null);g(this,"checkpointContainerEl",null);g(this,"stepIndicatorEl",null);g(this,"btnPrev",null);g(this,"btnNext",null);g(this,"progressDotsContainer",null);const o=typeof i=="string"?document.querySelector(i):i;if(!o)throw new Error(`[CourseRunner] Target container not found: ${i}`);this.container=o,this.options={layout:"split",showNavigation:!0,showControls:!0,enableKeyboard:!0,...e},typeof t=="string"?(this.course={id:"loading",title:"Loading course...",steps:[]},this.loadCourseFromUrl(t)):(this.course=t,this.init())}async loadCourseFromUrl(i){try{const t=await fetch(i);if(!t.ok)throw new Error(`HTTP ${t.status} loading ${i}`);this.course=await t.json(),this.init()}catch(t){console.error("[CourseRunner] Failed to fetch course JSON:",t),this.container&&(this.container.innerHTML=`<div style="padding:20px; color:#ef4444;">Failed to load course: ${t.message}</div>`)}}init(){this.buildUI(),this.bindKeyboard(),this.goToStep(0)}buildUI(){this.container.innerHTML="";const i=this.course.theme||{},t=i.accentColor||"#38bdf8",e=i.background||"#080c14",o=i.surfaceColor||"rgba(15, 23, 42, 0.95)",r=i.textColor||"#f1f5f9",a=i.borderColor||"#1e293b",d=document.createElement("div");d.className="learnit-course-root",d.style.cssText=`
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-height: 480px;
      background: ${e};
      color: ${r};
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      overflow: hidden;
      position: relative;
      box-sizing: border-box;
    `,this.rootEl=d;const c=document.createElement("div");c.className="learnit-course-header",c.style.cssText=`
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 18px;
      background: ${o};
      border-bottom: 1px solid ${a};
      z-index: 10;
    `,c.innerHTML=`
      <div style="display:flex; align-items:center; gap:10px;">
        <span style="display:inline-flex; width:8px; height:8px; border-radius:50%; background:${t};"></span>
        <h2 style="margin:0; font-size:0.95rem; font-weight:700; color:${t};">${this.escapeHtml(this.course.title)}</h2>
        ${this.course.author?`<span style="font-size:0.75rem; color:#64748b; font-weight:500;">by ${this.escapeHtml(this.course.author)}</span>`:""}
      </div>
      <div class="learnit-progress-dots" style="display:flex; align-items:center; gap:6px;"></div>
    `,this.progressDotsContainer=c.querySelector(".learnit-progress-dots"),this.options.showHeader!==!1&&d.appendChild(c);const l=this.options.layout==="stacked",y=document.createElement("div");y.className="learnit-course-body",y.style.cssText=`
      flex: 1;
      display: flex;
      flex-direction: ${l?"column":"row"};
      position: relative;
      overflow: hidden;
    `;const h=document.createElement("div");h.className="learnit-course-viewport",h.style.cssText=`
      flex: ${l?"none":"1"};
      height: ${l?"360px":"100%"};
      min-width: 0;
      position: relative;
      background: #02040a;
      overflow: hidden;
    `;const m=document.createElement("canvas");m.style.cssText=`
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: block;
    `,h.appendChild(m),this.viewportEl=h,this.canvas=m,y.appendChild(h);const s=document.createElement("div");if(s.className="learnit-course-panel",s.style.cssText=`
      width: ${l?"100%":"380px"};
      min-width: ${l?"auto":"300px"};
      max-width: ${l?"none":"460px"};
      background: ${o};
      border-left: ${l?"none":`1px solid ${a}`};
      border-top: ${l?`1px solid ${a}`:"none"};
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      padding: 20px;
      box-sizing: border-box;
      gap: 16px;
      z-index: 5;
    `,this.titleEl=document.createElement("h3"),this.titleEl.style.cssText="margin:0; font-size:1.15rem; font-weight:700; color:#ffffff; line-height:1.3;",s.appendChild(this.titleEl),this.contentEl=document.createElement("div"),this.contentEl.className="learnit-lesson-content",this.contentEl.style.cssText=`
      font-size: 0.85rem;
      line-height: 1.6;
      color: #cbd5e1;
    `,s.appendChild(this.contentEl),this.controlsContainerEl=document.createElement("div"),this.controlsContainerEl.className="learnit-lesson-controls",this.controlsContainerEl.style.cssText="display: flex; flex-direction: column; gap: 12px;",s.appendChild(this.controlsContainerEl),this.checkpointContainerEl=document.createElement("div"),this.checkpointContainerEl.className="learnit-lesson-checkpoint",s.appendChild(this.checkpointContainerEl),this.lessonPanelEl=s,y.appendChild(s),d.appendChild(y),this.options.showNavigation!==!1){const n=document.createElement("div");n.className="learnit-course-footer",n.style.cssText=`
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 18px;
        background: ${o};
        border-top: 1px solid ${a};
        z-index: 10;
      `,n.innerHTML=`
        <button class="learnit-btn-prev" style="
          background: #1e293b;
          border: 1px solid #334155;
          color: #e2e8f0;
          padding: 6px 14px;
          border-radius: 6px;
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
        ">← Previous</button>
        <span class="learnit-step-indicator" style="font-size:0.75rem; font-weight:600; color:#94a3b8;">Step 1</span>
        <button class="learnit-btn-next" style="
          background: ${t};
          border: 1px solid ${t};
          color: #080c14;
          padding: 6px 18px;
          border-radius: 6px;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.15s;
        ">Next →</button>
      `,this.btnPrev=n.querySelector(".learnit-btn-prev"),this.btnNext=n.querySelector(".learnit-btn-next"),this.stepIndicatorEl=n.querySelector(".learnit-step-indicator"),this.btnPrev.addEventListener("click",()=>this.previousStep()),this.btnNext.addEventListener("click",()=>this.nextStep()),d.appendChild(n)}this.container.appendChild(d)}async goToStep(i){if(!this.course.steps||this.course.steps.length===0)return;const t=Math.max(0,Math.min(this.course.steps.length-1,i));this.currentStepIndex=t;const e=this.course.steps[t];if(this.options.onStepChange&&this.options.onStepChange(t,e),this.progressDotsContainer&&(this.progressDotsContainer.innerHTML="",this.course.steps.forEach((o,r)=>{var l,y;const a=document.createElement("div"),d=r===t,c=r<t||this.checkpointSolved[o.id];a.style.cssText=`
          width: ${d?"22px":"8px"};
          height: 8px;
          border-radius: 4px;
          background: ${d?((l=this.course.theme)==null?void 0:l.accentColor)||"#38bdf8":c?"#10b981":"#334155"};
          cursor: pointer;
          transition: all 0.25s ease;
        `,a.title=`Go to Step ${r+1}: ${o.title}`,a.addEventListener("click",()=>this.goToStep(r)),(y=this.progressDotsContainer)==null||y.appendChild(a)})),this.btnPrev&&this.btnNext&&this.stepIndicatorEl){this.btnPrev.disabled=t===0,this.btnPrev.style.opacity=t===0?"0.4":"1",this.btnPrev.style.cursor=t===0?"not-allowed":"pointer";const o=t===this.course.steps.length-1;this.btnNext.textContent=o?"Complete Course 🎉":"Next Step →",this.stepIndicatorEl.textContent=`Step ${t+1} of ${this.course.steps.length}`}this.titleEl&&(this.titleEl.textContent=e.title),this.contentEl&&(this.contentEl.innerHTML=this.renderMarkdownAndMath(e.content)),await this.updateSceneForStep(e),this.renderControls(e.controls||[]),this.renderCheckpoint(e),this.syncDynamicSceneControls(),typeof e.setupVisual=="function"&&this.engine&&e.setupVisual({engine:this.engine,scene:this.engine.scene,parsedScene:this.parsedScene,controls:this.controlValues})}nextStep(){if(this.currentStepIndex>=this.course.steps.length-1){this.options.onCourseComplete&&this.options.onCourseComplete();return}this.goToStep(this.currentStepIndex+1)}previousStep(){this.currentStepIndex>0&&this.goToStep(this.currentStepIndex-1)}getCurrentStep(){return this.course.steps[this.currentStepIndex]||null}async updateSceneForStep(i){var o;const t=i.scene||this.course.defaultScene;if(!t||!this.canvas)return;let e=null;if(typeof t=="string"){if(t!==this.currentSceneUrl)try{e=await(await fetch(t)).json(),this.currentSceneUrl=t}catch(r){console.error("[CourseRunner] Failed loading step scene URL:",t,r);return}}else e=t,this.currentSceneUrl=null;if(e)if(this.parsedScene=I.parse(e),this.engine)this.engine.scene=this.parsedScene.scene,this.engine.render();else{const r=new W;this.engine=new K({canvas:this.canvas,scene:this.parsedScene.scene,renderer:r,autoResize:!0}),this.engine.start()}i.initialState&&this.parsedScene&&(this.parsedScene.applyState(i.initialState),(o=this.engine)==null||o.render())}renderControls(i){var o;if(!this.controlsContainerEl||(this.controlsContainerEl.innerHTML="",!i||i.length===0||this.options.showControls===!1))return;const t=document.createElement("div");t.style.cssText=`
      background: rgba(30, 41, 59, 0.5);
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    `;const e=document.createElement("div");e.style.cssText="font-size:0.75rem; font-weight:700; text-transform:uppercase; color:#94a3b8;",e.textContent="Interactive Controls",t.appendChild(e),i.forEach(r=>{const a=document.createElement("div");a.style.cssText="display: flex; flex-direction: column; gap: 4px;";const d=this.controlValues[r.id]??r.value??r.min??0;if(this.controlValues[r.id]=d,r.type==="slider"){const c=document.createElement("div");c.style.cssText="display: flex; justify-content: space-between; font-size: 0.76rem; color: #cbd5e1; font-weight: 600;",c.innerHTML=`<span>${this.escapeHtml(r.label)}</span><span id="val_${r.id}" style="color:#38bdf8;">${d}${r.unit||""}</span>`;const l=document.createElement("input");l.type="range",l.min=String(r.min??0),l.max=String(r.max??100),l.step=String(r.step??1),l.value=String(d),l.style.cssText="width: 100%; accent-color: #38bdf8; cursor: pointer;",l.addEventListener("input",y=>{var s;const h=parseFloat(y.target.value);this.controlValues[r.id]=h;const m=c.querySelector(`#val_${r.id}`);m&&(m.textContent=`${h}${r.unit||""}`),this.syncDynamicSceneControls(r.id,h),this.options.onControlChange&&this.options.onControlChange(r.id,h),(s=this.engine)==null||s.render()}),a.appendChild(c),a.appendChild(l)}else if(r.type==="button"){const c=document.createElement("button");c.textContent=r.label,c.style.cssText=`
          background: #1e293b;
          border: 1px solid #38bdf8;
          color: #38bdf8;
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 0.76rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
        `,c.addEventListener("click",()=>{var y;const l=r.value??!0;if(this.controlValues[r.id]=l,c.style.background="rgba(56, 189, 248, 0.25)",c.style.borderColor="#38bdf8",c.textContent="✓ "+r.label,this.parsedScene){const h=this.parsedScene.entityMap.get("proof_line2");h&&h.primitives[0]&&(h.primitives[0].color="#fde047");const m=this.parsedScene.entityMap.get("proof_line6");m&&m.primitives[0]&&(m.primitives[0].color="#22c55e");const s=this.parsedScene.entityMap.get("rect_base");s&&s.primitives[0]&&(s.primitives[0].stroke="#38bdf8");const n=this.parsedScene.entityMap.get("rect_strip_right");n&&n.primitives[0]&&(n.primitives[0].stroke="#34d399");const p=this.parsedScene.entityMap.get("rect_strip_top");p&&p.primitives[0]&&(p.primitives[0].stroke="#f59e0b")}(y=this.engine)==null||y.render(),this.options.onControlChange&&this.options.onControlChange(r.id,l)}),a.appendChild(c)}t.appendChild(a)}),this.controlsContainerEl.appendChild(t),this.syncDynamicSceneControls(),(o=this.engine)==null||o.render()}syncDynamicSceneControls(i,t){var o,r,a,d,c,l,y,h,m;if(!this.parsedScene)return;const e=this.parsedScene.entityMap;if(e.has("rect_base")){const s=Number(this.controlValues.slider_u??240),n=Number(this.controlValues.slider_v??180),p=Number(this.controlValues.slider_delta_u??40),u=Number(this.controlValues.slider_delta_v??30),v=180,f=210,k=e.get("rect_base");k&&k.primitives[0]&&(k.primitives[0].width=s,k.primitives[0].height=n,k.transform.markDirty());const S=e.get("rect_base_label");S&&(S.transform.setPosition(v+s/2,f+n/2),S.transform.markDirty());const x=e.get("rect_strip_right");x&&x.primitives[0]&&(x.transform.setPosition(v+s,f),x.primitives[0].width=p,x.primitives[0].height=n,x.transform.markDirty());const C=e.get("rect_strip_right_label");C&&(C.transform.setPosition(v+s+p/2,f+n/2),C.transform.markDirty());const $=e.get("rect_strip_top");$&&$.primitives[0]&&($.transform.setPosition(v,f+n),$.primitives[0].width=s,$.primitives[0].height=u,$.transform.markDirty());const T=e.get("rect_strip_top_label");T&&(T.transform.setPosition(v+s/2,f+n+u/2),T.transform.markDirty());const E=e.get("rect_corner");E&&E.primitives[0]&&(E.transform.setPosition(v+s,f+n),E.primitives[0].width=p,E.primitives[0].height=u,E.transform.markDirty());const P=e.get("rect_corner_label");P&&(P.transform.setPosition(v+s+p/2,f+n+u/2),P.transform.markDirty());const L=e.get("dim_u_arrow");if(L&&L.primitives[0]){const w=L.primitives[0];(o=w.start)!=null&&o.set&&w.start.set(v,505),(r=w.end)!=null&&r.set&&w.end.set(v+s,505)}const D=e.get("dim_u_label");D&&(D.transform.setPosition(v+s/2,530),D.transform.markDirty(),D.primitives[0]&&(D.primitives[0].text=`Width: u = ${Math.round(s)}px`));const R=e.get("dim_du_arrow");if(R&&R.primitives[0]){const w=R.primitives[0];(a=w.start)!=null&&a.set&&w.start.set(v+s,505),(d=w.end)!=null&&d.set&&w.end.set(v+s+p,505)}const H=e.get("dim_du_label");H&&(H.transform.setPosition(v+s+p/2,530),H.transform.markDirty(),H.primitives[0]&&(H.primitives[0].text=`Δu = ${Math.round(p)}px`));const A=e.get("dim_v_arrow");if(A&&A.primitives[0]){const w=A.primitives[0];(c=w.start)!=null&&c.set&&w.start.set(145,f),(l=w.end)!=null&&l.set&&w.end.set(145,f+n)}const N=e.get("dim_v_label");N&&(N.transform.setPosition(115,f+n/2),N.transform.markDirty(),N.primitives[0]&&(N.primitives[0].text=`v = ${Math.round(n)}px`));const _=e.get("dim_dv_arrow");if(_&&_.primitives[0]){const w=_.primitives[0];(y=w.start)!=null&&y.set&&w.start.set(145,f+n),(h=w.end)!=null&&h.set&&w.end.set(145,f+n+u)}const z=e.get("dim_dv_label");z&&(z.transform.setPosition(115,f+n+u/2),z.transform.markDirty(),z.primitives[0]&&(z.primitives[0].text=`Δv = ${Math.round(u)}px`))}if(i){const s=this.getCurrentStep(),n=(m=s==null?void 0:s.controls)==null?void 0:m.find(p=>p.id===i);if(n&&n.targetEntityId){const p=e.get(n.targetEntityId);if(p&&n.targetProperty){const u=n.targetProperty;u==="x"||u==="position.x"?(p.transform.position.x=Number(t),p.transform.markDirty()):u==="y"||u==="position.y"?(p.transform.position.y=Number(t),p.transform.markDirty()):u==="rotation"?(p.transform.rotation=Number(t),p.transform.markDirty()):u==="scale"?(p.transform.scale.set(Number(t),Number(t)),p.transform.markDirty()):u==="opacity"?p.opacity=Number(t):p.primitives.length>0&&u in p.primitives[0]?(p.primitives[0][u]=t,p.transform.markDirty()):p[u]=t}}}}renderCheckpoint(i){if(!this.checkpointContainerEl)return;this.checkpointContainerEl.innerHTML="";const t=i.checkpoint;if(!t)return;const e=this.checkpointSolved[i.id],o=document.createElement("div");o.style.cssText=`
      background: ${e?"rgba(16, 185, 129, 0.12)":"rgba(30, 41, 59, 0.6)"};
      border: 1px solid ${e?"#10b981":"rgba(56, 189, 248, 0.3)"};
      border-radius: 8px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    `,o.innerHTML=`
      <div style="display:flex; align-items:center; justify-content:space-between;">
        <span style="font-size:0.75rem; font-weight:700; text-transform:uppercase; color:${e?"#34d399":"#38bdf8"};">
          ${e?"✅ Checkpoint Completed":"🎯 Interactive Checkpoint"}
        </span>
        ${t.hint?'<button class="learnit-btn-hint" style="background:none; border:none; color:#94a3b8; font-size:0.7rem; cursor:pointer; text-decoration:underline;">Need a Hint?</button>':""}
      </div>
      <div style="font-size:0.82rem; color:#e2e8f0; line-height:1.4;">${this.renderMarkdownAndMath(t.prompt)}</div>
      ${t.hint?`<div class="learnit-hint-box" style="display:none; font-size:0.75rem; color:#fef08a; background:rgba(234,179,8,0.1); border:1px solid rgba(234,179,8,0.3); border-radius:4px; padding:6px 10px;">💡 <b>Hint:</b> ${this.renderMarkdownAndMath(t.hint)}</div>`:""}
      <button class="learnit-btn-check" style="
        background: ${e?"#10b981":"#0284c7"};
        border: none;
        color: #ffffff;
        padding: 6px 12px;
        border-radius: 6px;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        margin-top: 4px;
      ">${e?"Check Again":"Check My Solution"}</button>
      <div class="learnit-check-status" style="font-size:0.76rem; font-weight:600; display:none;"></div>
    `;const r=o.querySelector(".learnit-btn-hint"),a=o.querySelector(".learnit-hint-box");r&&a&&r.addEventListener("click",()=>{const l=a.style.display==="none";a.style.display=l?"block":"none",r.textContent=l?"Hide Hint":"Need a Hint?"});const d=o.querySelector(".learnit-btn-check"),c=o.querySelector(".learnit-check-status");d.addEventListener("click",()=>{let l=!0;if(typeof t.validate=="function")l=t.validate(this.controlValues,this.parsedScene);else if(typeof t.validate=="string")try{l=!!new Function("values","state",`with(values) { return (${t.validate}); }`)(this.controlValues,this.parsedScene)}catch{l=!1}c.style.display="block",l?(this.checkpointSolved[i.id]=!0,c.style.color="#34d399",c.textContent=t.successMessage||"🎉 Correct! You mastered this concept. You can proceed to the next step.",d.style.background="#10b981",d.textContent="Verified ✓",this.options.onCheckpointComplete&&this.options.onCheckpointComplete(i.id,!0)):(c.style.color="#f87171",c.textContent="Not quite there yet. Try adjusting the parameters or check the hint!",this.options.onCheckpointComplete&&this.options.onCheckpointComplete(i.id,!1))}),this.checkpointContainerEl.appendChild(o)}renderMarkdownAndMath(i){if(!i)return"";let t=i.replace(/\$\$([\s\S]*?)\$\$/g,(e,o)=>{try{return U.renderToString(o.trim(),{displayMode:!0,throwOnError:!1})}catch{return`<code>${o}</code>`}});return t=t.replace(/\$([^\$\n]+?)\$/g,(e,o)=>{try{return U.renderToString(o.trim(),{displayMode:!1,throwOnError:!1})}catch{return`<code>${o}</code>`}}),t=t.replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/\*([^*]+)\*/g,"<i>$1</i>").replace(/`([^`]+)`/g,'<code style="background:rgba(56,189,248,0.1); color:#38bdf8; padding:2px 4px; border-radius:4px; font-size:0.85em;">$1</code>').replace(/\n\n/g,"<br/><br/>").replace(/\n/g,"<br/>"),t}escapeHtml(i){return(i||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}bindKeyboard(){this.options.enableKeyboard===!1||typeof window>"u"||window.addEventListener("keydown",i=>{var t;["INPUT","TEXTAREA"].includes((t=i.target)==null?void 0:t.tagName)||(i.key==="ArrowRight"?this.nextStep():i.key==="ArrowLeft"&&this.previousStep())})}dispose(){this.engine&&(this.engine.dispose(),this.engine=null),this.container&&(this.container.innerHTML="")}}class it{constructor(){g(this,"version","0.1.0");g(this,"assets",O)}async embed(i,t){const e=typeof i=="string"?document.querySelector(i):i;if(!e)throw new Error(`[LearnIt] Target container not found: ${i}`);e.innerHTML="",e.style.position=e.style.position||"relative",e.style.overflow="hidden";const o=document.createElement("canvas");o.style.cssText=`
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      max-width: 100%;
      max-height: 100%;
      display: block;
    `,e.appendChild(o);let r;if(typeof t.scene=="string"){const h=await fetch(t.scene);if(!h.ok)throw new Error(`HTTP ${h.status} loading scene from ${t.scene}`);r=await h.json()}else r=t.scene;t.backgroundColor&&(r.backgroundColor=t.backgroundColor),t.width&&t.height&&(r.dimensions={width:t.width,height:t.height});const a=I.parse(r),d=t.renderer==="webgl"?new Z:new W,c=new K({canvas:o,scene:a.scene,renderer:d,autoResize:t.autoResize!==!1});if(c.start(),t.controls&&r.states&&Object.keys(r.states).length>0){const h=document.createElement("div");h.style.cssText=`
        position: absolute;
        bottom: 12px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(18, 24, 38, 0.85);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 24px;
        padding: 3px 4px;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        max-width: 90%;
        gap: 2px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
        z-index: 10;
      `;const m=[],s=Object.keys(r.states);for(let n=0;n<s.length;n++){const p=s[n],u=r.states[p],v=u&&typeof u=="object"&&u.name?u.name:p,f=document.createElement("button");f.textContent=v,f.style.cssText=`
          background: ${n===0?"rgba(56, 189, 248, 0.18)":"transparent"};
          border: 1px solid ${n===0?"rgba(56, 189, 248, 0.35)":"transparent"};
          color: ${n===0?"#38bdf8":"#94a3b8"};
          font-size: 0.72rem;
          font-family: inherit;
          font-weight: 600;
          padding: 4px 12px;
          border-radius: 18px;
          cursor: pointer;
          transition: all 0.15s ease;
          white-space: nowrap;
        `,f.addEventListener("mouseenter",()=>{f.classList.contains("active")||(f.style.color="#e2e8f0")}),f.addEventListener("mouseleave",()=>{f.classList.contains("active")||(f.style.color="#94a3b8")}),f.addEventListener("click",()=>{m.forEach(k=>{k.classList.remove("active"),k.style.background="transparent",k.style.borderColor="transparent",k.style.color="#94a3b8"}),f.classList.add("active"),f.style.background="rgba(56, 189, 248, 0.18)",f.style.borderColor="rgba(56, 189, 248, 0.35)",f.style.color="#38bdf8",a.applyState(p),c.render()}),n===0&&f.classList.add("active"),m.push(f),h.appendChild(f)}e.appendChild(h)}const l=new Map,y={container:e,canvas:o,engine:c,parsedScene:a,applyState:h=>{const m=a.applyState(h);return m&&c.render(),m},getEntity:h=>a.entityMap.get(h),setParameter:(h,m)=>{l.set(h,m);const s=a.entityMap.get(h);if(s&&typeof m=="number"&&s.primitives&&s.primitives.length>0){const n=s.primitives[0];"width"in n?n.width=m:"radius"in n&&(n.radius=m)}return a.scene.update(0),c.render(),!0},render:()=>{a.scene.update(0),c.render()},dispose:()=>{c.dispose(),e.innerHTML=""}};if(t.onReady)try{t.onReady(y)}catch(h){console.error("[LearnIt] Error in onReady callback:",h)}return y}createCourse(i,t,e){return new et(i,t,e)}createVisual(i,t){let e;if(typeof i=="string"){const o=document.querySelector(i);if(o instanceof HTMLCanvasElement)e=o;else if(o instanceof HTMLElement)e=document.createElement("canvas"),e.style.cssText="width: 100%; height: 100%; display: block;",o.appendChild(e);else throw new Error(`[LearnIt] Element not found: ${i}`)}else i instanceof HTMLCanvasElement?e=i:(e=document.createElement("canvas"),e.style.cssText="width: 100%; height: 100%; display: block;",i.appendChild(e));return tt(e,t)}parseScene(i){return I.parse(i)}registerCustomPrimitive(i,t,e){V.register(i,t,e)}registerAssetModel(i){O.register(i)}}const q=new it;typeof window<"u"&&(window.LearnIt=q);const J=typeof HTMLElement<"u"?HTMLElement:class{};class st extends J{constructor(){super(...arguments);g(this,"embedInstance",null)}static get observedAttributes(){return["src","scene","controls","renderer","background"]}connectedCallback(){this.render()}disconnectedCallback(){this.embedInstance&&(this.embedInstance.dispose(),this.embedInstance=null)}attributeChangedCallback(t,e,o){e!==o&&this.isConnected&&this.render()}async render(){let e=this.getAttribute("src")||this.getAttribute("scene");const o=this.querySelector('script[type="application/json"]');if(o&&o.textContent)try{e=JSON.parse(o.textContent.trim())}catch(c){console.error("[<learnit-visual>] Error parsing inline JSON:",c)}if(!e)return;this.embedInstance&&(this.embedInstance.dispose(),this.embedInstance=null),this.style.display=this.style.display||"block",this.style.position=this.style.position||"relative",this.style.minHeight=this.style.minHeight||"320px";const r=this.hasAttribute("controls"),a=this.getAttribute("renderer")||"canvas2d",d=this.getAttribute("background")||void 0;try{this.embedInstance=await q.embed(this,{scene:e,controls:r,renderer:a,backgroundColor:d})}catch(c){console.error("[<learnit-visual>] Failed to mount scene:",c)}}}class nt extends J{constructor(){super(...arguments);g(this,"runner",null)}static get observedAttributes(){return["src","layout"]}connectedCallback(){this.render()}disconnectedCallback(){this.runner&&(this.runner.dispose(),this.runner=null)}attributeChangedCallback(t,e,o){e!==o&&this.isConnected&&this.render()}render(){const t=this.getAttribute("src");if(!t)return;this.runner&&(this.runner.dispose(),this.runner=null),this.style.display=this.style.display||"block",this.style.position=this.style.position||"relative",this.style.minHeight=this.style.minHeight||"500px";const e=this.getAttribute("layout")||"split";this.runner=q.createCourse(this,t,{layout:e})}}function rt(){typeof customElements<"u"&&(customElements.get("learnit-visual")||customElements.define("learnit-visual",st),customElements.get("learnit-course")||customElements.define("learnit-course",nt))}rt();export{j as C,q as L,I as S};

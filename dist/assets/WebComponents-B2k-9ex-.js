var W=Object.defineProperty;var J=(w,i,e)=>i in w?W(w,i,{enumerable:!0,configurable:!0,writable:!0,value:e}):w[i]=e;var y=(w,i,e)=>J(w,typeof i!="symbol"?i+"":i,e);import{S as G,E as X,F as B,i as V,b as U,d as O,k as F,W as Y,c as Q}from"./VisualScene-Dc1KiP8C.js";const g=class g{static initBuiltIns(){g.initialized||(g.initialized=!0,g.register("spectrum",[{t:0,color:[239,68,68]},{t:.2,color:[249,115,22]},{t:.4,color:[234,179,8]},{t:.6,color:[34,197,94]},{t:.8,color:[6,182,212]},{t:1,color:[168,85,247]}]),g.register("viridis",[{t:0,color:[68,1,84]},{t:.25,color:[59,82,139]},{t:.5,color:[33,145,140]},{t:.75,color:[94,201,98]},{t:1,color:[253,231,37]}]),g.register("plasma",[{t:0,color:[13,8,135]},{t:.25,color:[126,3,168]},{t:.5,color:[204,71,120]},{t:.75,color:[248,149,64]},{t:1,color:[240,249,33]}]),g.register("ocean",[{t:0,color:[15,23,42]},{t:.25,color:[14,116,144]},{t:.5,color:[6,182,212]},{t:.75,color:[52,211,153]},{t:1,color:[224,242,254]}]),g.register("sunset",[{t:0,color:[49,10,82]},{t:.3,color:[180,24,80]},{t:.65,color:[249,115,22]},{t:1,color:[250,204,21]}]),g.register("turbo",[{t:0,color:[48,18,59]},{t:.2,color:[70,134,251]},{t:.4,color:[27,229,181]},{t:.6,color:[164,252,60]},{t:.8,color:[251,155,38]},{t:1,color:[122,4,3]}]),g.register("coolwarm",[{t:0,color:[59,76,192]},{t:.5,color:[221,221,221]},{t:1,color:[180,4,38]}]))}static register(i,e){const t=[...e].sort((s,n)=>s.t-n.t);g.maps.set(i.toLowerCase(),t)}static listNames(){return g.initialized||g.initBuiltIns(),Array.from(g.maps.keys())}static sampleRgb(i,e){g.initialized||g.initBuiltIns();const t=g.maps.get(i.toLowerCase())??g.maps.get("spectrum"),s=Math.max(0,Math.min(1,e));if(s<=t[0].t)return[...t[0].color];if(s>=t[t.length-1].t)return[...t[t.length-1].color];for(let n=0;n<t.length-1;n++){const c=t[n],h=t[n+1];if(s>=c.t&&s<=h.t){const d=h.t-c.t,p=d>0?(s-c.t)/d:0,b=Math.round(c.color[0]+(h.color[0]-c.color[0])*p),u=Math.round(c.color[1]+(h.color[1]-c.color[1])*p),r=Math.round(c.color[2]+(h.color[2]-c.color[2])*p);return[b,u,r]}}return[255,255,255]}static sample(i,e){const[t,s,n]=g.sampleRgb(i,e);return`rgb(${t}, ${s}, ${n})`}static sampleHex(i,e){const[t,s,n]=g.sampleRgb(i,e);return`#${((1<<24)+(t<<16)+(s<<8)+n).toString(16).slice(1)}`}static sampleWithLighting(i,e,t,s=[.42,-.56,.71],n=.38,c=.62){const[h,d,p]=g.sampleRgb(i,e);if(!t)return`rgb(${h}, ${d}, ${p})`;const b=t[0]*s[0]+t[1]*s[1]+t[2]*s[2],u=Math.max(0,Math.min(1.4,n+c*Math.max(0,b))),r=Math.min(255,Math.round(h*u)),o=Math.min(255,Math.round(d*u)),a=Math.min(255,Math.round(p*u));return`rgb(${r}, ${o}, ${a})`}static toCssGradient(i,e="to right"){g.initialized||g.initBuiltIns();const s=(g.maps.get(i.toLowerCase())??g.maps.get("spectrum")).map(n=>`rgb(${n.color[0]}, ${n.color[1]}, ${n.color[2]}) ${Math.round(n.t*100)}%`);return`linear-gradient(${e}, ${s.join(", ")})`}};y(g,"maps",new Map),y(g,"initialized",!1);let j=g;j.initBuiltIns();class I{static parse(i){var b,u;const e=typeof i=="string"?JSON.parse(i):i,t=((b=e.dimensions)==null?void 0:b.width)??1280,s=((u=e.dimensions)==null?void 0:u.height)??720,n=e.backgroundColor??"#040711",c=new G({width:t,height:s,backgroundColor:n}),h=new Map,d=new Map;for(const r of e.entities){const o=new X(r.name||r.id);if(r.transform&&(r.transform.position&&o.transform.setPosition(r.transform.position[0],r.transform.position[1]),r.transform.rotation!==void 0?o.transform.setRotation(r.transform.rotation):r.transform.rotationDeg!==void 0&&o.transform.setRotation(r.transform.rotationDeg*Math.PI/180),r.transform.scale!==void 0&&(Array.isArray(r.transform.scale)?o.transform.setScale(r.transform.scale[0],r.transform.scale[1]):o.transform.setScale(r.transform.scale))),r.opacity!==void 0&&(o.opacity=r.opacity),r.visible!==void 0&&(o.visible=r.visible),r.primitives)for(const a of r.primitives){const l=I.createPrimitive(a);l&&o.addPrimitive(l)}h.set(r.id,o),d.set(r.id,r)}for(const[r,o]of d){const a=h.get(r);o.parent&&h.has(o.parent)?h.get(o.parent).addChild(a):c.root.addChild(a)}if(e.relationships){c.update(0);for(const r of e.relationships){const o=h.get(r.source),a=h.get(r.target);if(!o||!a)continue;const l=new B(o),f=new B(a),x=r.margin??10;switch(r.type){case"above":l.above(f,x);break;case"below":l.below(f,x);break;case"rightOf":l.rightOf(f,x);break;case"leftOf":l.leftOf(f,x);break;case"centeredOn":l.centeredOn(f);break}}}return c.update(0),{scene:c,ir:e,entityMap:h,applyState:r=>{if(!e.states||!e.states[r])return!1;const o=e.states[r];for(const[a,l]of Object.entries(o.overrides)){const f=h.get(a);f&&(l.opacity!==void 0&&(f.opacity=l.opacity),l.visible!==void 0&&(f.visible=l.visible),l.position&&f.transform.setPosition(l.position[0],l.position[1]))}return c.update(0),!0}}}static registerPrimitive(i,e,t){V.register(i,{factory:e,drawHandler:t})}static createPrimitive(i){return V.create(i)}}class Z{constructor(i,e,t={}){y(this,"container");y(this,"course");y(this,"currentStepIndex",0);y(this,"options");y(this,"engine",null);y(this,"canvas",null);y(this,"parsedScene",null);y(this,"currentSceneUrl",null);y(this,"controlValues",{});y(this,"checkpointSolved",{});y(this,"rootEl",null);y(this,"viewportEl",null);y(this,"lessonPanelEl",null);y(this,"titleEl",null);y(this,"contentEl",null);y(this,"controlsContainerEl",null);y(this,"checkpointContainerEl",null);y(this,"stepIndicatorEl",null);y(this,"btnPrev",null);y(this,"btnNext",null);y(this,"progressDotsContainer",null);const s=typeof i=="string"?document.querySelector(i):i;if(!s)throw new Error(`[CourseRunner] Target container not found: ${i}`);this.container=s,this.options={layout:"split",showNavigation:!0,showControls:!0,enableKeyboard:!0,...t},typeof e=="string"?(this.course={id:"loading",title:"Loading course...",steps:[]},this.loadCourseFromUrl(e)):(this.course=e,this.init())}async loadCourseFromUrl(i){try{const e=await fetch(i);if(!e.ok)throw new Error(`HTTP ${e.status} loading ${i}`);this.course=await e.json(),this.init()}catch(e){console.error("[CourseRunner] Failed to fetch course JSON:",e),this.container&&(this.container.innerHTML=`<div style="padding:20px; color:#ef4444;">Failed to load course: ${e.message}</div>`)}}init(){this.buildUI(),this.bindKeyboard(),this.goToStep(0)}buildUI(){this.container.innerHTML="";const i=this.course.theme||{},e=i.accentColor||"#38bdf8",t=i.background||"#080c14",s=i.surfaceColor||"rgba(15, 23, 42, 0.95)",n=i.textColor||"#f1f5f9",c=i.borderColor||"#1e293b",h=document.createElement("div");h.className="learnit-course-root",h.style.cssText=`
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-height: 480px;
      background: ${t};
      color: ${n};
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      overflow: hidden;
      position: relative;
      box-sizing: border-box;
    `,this.rootEl=h;const d=document.createElement("div");d.className="learnit-course-header",d.style.cssText=`
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 18px;
      background: ${s};
      border-bottom: 1px solid ${c};
      z-index: 10;
    `,d.innerHTML=`
      <div style="display:flex; align-items:center; gap:10px;">
        <span style="display:inline-flex; width:8px; height:8px; border-radius:50%; background:${e};"></span>
        <h2 style="margin:0; font-size:0.95rem; font-weight:700; color:${e};">${this.escapeHtml(this.course.title)}</h2>
        ${this.course.author?`<span style="font-size:0.75rem; color:#64748b; font-weight:500;">by ${this.escapeHtml(this.course.author)}</span>`:""}
      </div>
      <div class="learnit-progress-dots" style="display:flex; align-items:center; gap:6px;"></div>
    `,this.progressDotsContainer=d.querySelector(".learnit-progress-dots"),this.options.showHeader!==!1&&h.appendChild(d);const p=this.options.layout==="stacked",b=document.createElement("div");b.className="learnit-course-body",b.style.cssText=`
      flex: 1;
      display: flex;
      flex-direction: ${p?"column":"row"};
      position: relative;
      overflow: hidden;
    `;const u=document.createElement("div");u.className="learnit-course-viewport",u.style.cssText=`
      flex: ${p?"none":"1"};
      height: ${p?"360px":"100%"};
      min-width: 0;
      position: relative;
      background: #02040a;
      overflow: hidden;
    `;const r=document.createElement("canvas");r.style.cssText=`
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: block;
    `,u.appendChild(r),this.viewportEl=u,this.canvas=r,b.appendChild(u);const o=document.createElement("div");if(o.className="learnit-course-panel",o.style.cssText=`
      width: ${p?"100%":"380px"};
      min-width: ${p?"auto":"300px"};
      max-width: ${p?"none":"460px"};
      background: ${s};
      border-left: ${p?"none":`1px solid ${c}`};
      border-top: ${p?`1px solid ${c}`:"none"};
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      padding: 20px;
      box-sizing: border-box;
      gap: 16px;
      z-index: 5;
    `,this.titleEl=document.createElement("h3"),this.titleEl.style.cssText="margin:0; font-size:1.15rem; font-weight:700; color:#ffffff; line-height:1.3;",o.appendChild(this.titleEl),this.contentEl=document.createElement("div"),this.contentEl.className="learnit-lesson-content",this.contentEl.style.cssText=`
      font-size: 0.85rem;
      line-height: 1.6;
      color: #cbd5e1;
    `,o.appendChild(this.contentEl),this.controlsContainerEl=document.createElement("div"),this.controlsContainerEl.className="learnit-lesson-controls",this.controlsContainerEl.style.cssText="display: flex; flex-direction: column; gap: 12px;",o.appendChild(this.controlsContainerEl),this.checkpointContainerEl=document.createElement("div"),this.checkpointContainerEl.className="learnit-lesson-checkpoint",o.appendChild(this.checkpointContainerEl),this.lessonPanelEl=o,b.appendChild(o),h.appendChild(b),this.options.showNavigation!==!1){const a=document.createElement("div");a.className="learnit-course-footer",a.style.cssText=`
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 18px;
        background: ${s};
        border-top: 1px solid ${c};
        z-index: 10;
      `,a.innerHTML=`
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
          background: ${e};
          border: 1px solid ${e};
          color: #080c14;
          padding: 6px 18px;
          border-radius: 6px;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.15s;
        ">Next →</button>
      `,this.btnPrev=a.querySelector(".learnit-btn-prev"),this.btnNext=a.querySelector(".learnit-btn-next"),this.stepIndicatorEl=a.querySelector(".learnit-step-indicator"),this.btnPrev.addEventListener("click",()=>this.previousStep()),this.btnNext.addEventListener("click",()=>this.nextStep()),h.appendChild(a)}this.container.appendChild(h)}async goToStep(i){if(!this.course.steps||this.course.steps.length===0)return;const e=Math.max(0,Math.min(this.course.steps.length-1,i));this.currentStepIndex=e;const t=this.course.steps[e];if(this.options.onStepChange&&this.options.onStepChange(e,t),this.progressDotsContainer&&(this.progressDotsContainer.innerHTML="",this.course.steps.forEach((s,n)=>{var p,b;const c=document.createElement("div"),h=n===e,d=n<e||this.checkpointSolved[s.id];c.style.cssText=`
          width: ${h?"22px":"8px"};
          height: 8px;
          border-radius: 4px;
          background: ${h?((p=this.course.theme)==null?void 0:p.accentColor)||"#38bdf8":d?"#10b981":"#334155"};
          cursor: pointer;
          transition: all 0.25s ease;
        `,c.title=`Go to Step ${n+1}: ${s.title}`,c.addEventListener("click",()=>this.goToStep(n)),(b=this.progressDotsContainer)==null||b.appendChild(c)})),this.btnPrev&&this.btnNext&&this.stepIndicatorEl){this.btnPrev.disabled=e===0,this.btnPrev.style.opacity=e===0?"0.4":"1",this.btnPrev.style.cursor=e===0?"not-allowed":"pointer";const s=e===this.course.steps.length-1;this.btnNext.textContent=s?"Complete Course 🎉":"Next Step →",this.stepIndicatorEl.textContent=`Step ${e+1} of ${this.course.steps.length}`}this.titleEl&&(this.titleEl.textContent=t.title),this.contentEl&&(this.contentEl.innerHTML=this.renderMarkdownAndMath(t.content)),await this.updateSceneForStep(t),this.renderControls(t.controls||[]),this.renderCheckpoint(t),this.syncDynamicSceneControls(),typeof t.setupVisual=="function"&&this.engine&&t.setupVisual({engine:this.engine,scene:this.engine.scene,parsedScene:this.parsedScene,controls:this.controlValues})}nextStep(){if(this.currentStepIndex>=this.course.steps.length-1){this.options.onCourseComplete&&this.options.onCourseComplete();return}this.goToStep(this.currentStepIndex+1)}previousStep(){this.currentStepIndex>0&&this.goToStep(this.currentStepIndex-1)}getCurrentStep(){return this.course.steps[this.currentStepIndex]||null}async updateSceneForStep(i){var s;const e=i.scene||this.course.defaultScene;if(!e||!this.canvas)return;let t=null;if(typeof e=="string"){if(e!==this.currentSceneUrl)try{t=await(await fetch(e)).json(),this.currentSceneUrl=e}catch(n){console.error("[CourseRunner] Failed loading step scene URL:",e,n);return}}else t=e,this.currentSceneUrl=null;if(t)if(this.parsedScene=I.parse(t),this.engine)this.engine.scene=this.parsedScene.scene,this.engine.render();else{const n=new O;this.engine=new U({canvas:this.canvas,scene:this.parsedScene.scene,renderer:n,autoResize:!0}),this.engine.start()}i.initialState&&this.parsedScene&&(this.parsedScene.applyState(i.initialState),(s=this.engine)==null||s.render())}renderControls(i){var s;if(!this.controlsContainerEl||(this.controlsContainerEl.innerHTML="",!i||i.length===0||this.options.showControls===!1))return;const e=document.createElement("div");e.style.cssText=`
      background: rgba(30, 41, 59, 0.5);
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    `;const t=document.createElement("div");t.style.cssText="font-size:0.75rem; font-weight:700; text-transform:uppercase; color:#94a3b8;",t.textContent="Interactive Controls",e.appendChild(t),i.forEach(n=>{const c=document.createElement("div");c.style.cssText="display: flex; flex-direction: column; gap: 4px;";const h=this.controlValues[n.id]??n.value??n.min??0;if(this.controlValues[n.id]=h,n.type==="slider"){const d=document.createElement("div");d.style.cssText="display: flex; justify-content: space-between; font-size: 0.76rem; color: #cbd5e1; font-weight: 600;",d.innerHTML=`<span>${this.escapeHtml(n.label)}</span><span id="val_${n.id}" style="color:#38bdf8;">${h}${n.unit||""}</span>`;const p=document.createElement("input");p.type="range",p.min=String(n.min??0),p.max=String(n.max??100),p.step=String(n.step??1),p.value=String(h),p.style.cssText="width: 100%; accent-color: #38bdf8; cursor: pointer;",p.addEventListener("input",b=>{var o;const u=parseFloat(b.target.value);this.controlValues[n.id]=u;const r=d.querySelector(`#val_${n.id}`);r&&(r.textContent=`${u}${n.unit||""}`),this.syncDynamicSceneControls(n.id,u),this.options.onControlChange&&this.options.onControlChange(n.id,u),(o=this.engine)==null||o.render()}),c.appendChild(d),c.appendChild(p)}else if(n.type==="button"){const d=document.createElement("button");d.textContent=n.label,d.style.cssText=`
          background: #1e293b;
          border: 1px solid #38bdf8;
          color: #38bdf8;
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 0.76rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
        `,d.addEventListener("click",()=>{var b;const p=n.value??!0;if(this.controlValues[n.id]=p,d.style.background="rgba(56, 189, 248, 0.25)",d.style.borderColor="#38bdf8",d.textContent="✓ "+n.label,this.parsedScene){const u=this.parsedScene.entityMap.get("proof_line2");u&&u.primitives[0]&&(u.primitives[0].color="#fde047");const r=this.parsedScene.entityMap.get("proof_line6");r&&r.primitives[0]&&(r.primitives[0].color="#22c55e");const o=this.parsedScene.entityMap.get("rect_base");o&&o.primitives[0]&&(o.primitives[0].stroke="#38bdf8");const a=this.parsedScene.entityMap.get("rect_strip_right");a&&a.primitives[0]&&(a.primitives[0].stroke="#34d399");const l=this.parsedScene.entityMap.get("rect_strip_top");l&&l.primitives[0]&&(l.primitives[0].stroke="#f59e0b")}(b=this.engine)==null||b.render(),this.options.onControlChange&&this.options.onControlChange(n.id,p)}),c.appendChild(d)}e.appendChild(c)}),this.controlsContainerEl.appendChild(e),this.syncDynamicSceneControls(),(s=this.engine)==null||s.render()}syncDynamicSceneControls(i,e){var s,n,c,h,d,p,b,u,r;if(!this.parsedScene)return;const t=this.parsedScene.entityMap;if(t.has("rect_base")){const o=Number(this.controlValues.slider_u??240),a=Number(this.controlValues.slider_v??180),l=Number(this.controlValues.slider_delta_u??40),f=Number(this.controlValues.slider_delta_v??30),x=180,m=210,C=t.get("rect_base");C&&C.primitives[0]&&(C.primitives[0].width=o,C.primitives[0].height=a,C.transform.markDirty());const H=t.get("rect_base_label");H&&(H.transform.setPosition(x+o/2,m+a/2),H.transform.markDirty());const k=t.get("rect_strip_right");k&&k.primitives[0]&&(k.transform.setPosition(x+o,m),k.primitives[0].width=l,k.primitives[0].height=a,k.transform.markDirty());const N=t.get("rect_strip_right_label");N&&(N.transform.setPosition(x+o+l/2,m+a/2),N.transform.markDirty());const S=t.get("rect_strip_top");S&&S.primitives[0]&&(S.transform.setPosition(x,m+a),S.primitives[0].width=o,S.primitives[0].height=f,S.transform.markDirty());const P=t.get("rect_strip_top_label");P&&(P.transform.setPosition(x+o/2,m+a+f/2),P.transform.markDirty());const E=t.get("rect_corner");E&&E.primitives[0]&&(E.transform.setPosition(x+o,m+a),E.primitives[0].width=l,E.primitives[0].height=f,E.transform.markDirty());const D=t.get("rect_corner_label");D&&(D.transform.setPosition(x+o+l/2,m+a+f/2),D.transform.markDirty());const z=t.get("dim_u_arrow");if(z&&z.primitives[0]){const v=z.primitives[0];(s=v.start)!=null&&s.set&&v.start.set(x,505),(n=v.end)!=null&&n.set&&v.end.set(x+o,505)}const $=t.get("dim_u_label");$&&($.transform.setPosition(x+o/2,530),$.transform.markDirty(),$.primitives[0]&&($.primitives[0].text=`Width: u = ${Math.round(o)}px`));const R=t.get("dim_du_arrow");if(R&&R.primitives[0]){const v=R.primitives[0];(c=v.start)!=null&&c.set&&v.start.set(x+o,505),(h=v.end)!=null&&h.set&&v.end.set(x+o+l,505)}const M=t.get("dim_du_label");M&&(M.transform.setPosition(x+o+l/2,530),M.transform.markDirty(),M.primitives[0]&&(M.primitives[0].text=`Δu = ${Math.round(l)}px`));const A=t.get("dim_v_arrow");if(A&&A.primitives[0]){const v=A.primitives[0];(d=v.start)!=null&&d.set&&v.start.set(145,m),(p=v.end)!=null&&p.set&&v.end.set(145,m+a)}const T=t.get("dim_v_label");T&&(T.transform.setPosition(115,m+a/2),T.transform.markDirty(),T.primitives[0]&&(T.primitives[0].text=`v = ${Math.round(a)}px`));const _=t.get("dim_dv_arrow");if(_&&_.primitives[0]){const v=_.primitives[0];(b=v.start)!=null&&b.set&&v.start.set(145,m+a),(u=v.end)!=null&&u.set&&v.end.set(145,m+a+f)}const L=t.get("dim_dv_label");L&&(L.transform.setPosition(115,m+a+f/2),L.transform.markDirty(),L.primitives[0]&&(L.primitives[0].text=`Δv = ${Math.round(f)}px`))}if(i){const o=this.getCurrentStep(),a=(r=o==null?void 0:o.controls)==null?void 0:r.find(l=>l.id===i);if(a&&a.targetEntityId){const l=t.get(a.targetEntityId);if(l&&a.targetProperty){const f=a.targetProperty;f==="x"||f==="position.x"?(l.transform.position.x=Number(e),l.transform.markDirty()):f==="y"||f==="position.y"?(l.transform.position.y=Number(e),l.transform.markDirty()):f==="rotation"?(l.transform.rotation=Number(e),l.transform.markDirty()):f==="scale"?(l.transform.scale.set(Number(e),Number(e)),l.transform.markDirty()):f==="opacity"?l.opacity=Number(e):l.primitives.length>0&&f in l.primitives[0]?(l.primitives[0][f]=e,l.transform.markDirty()):l[f]=e}}}}renderCheckpoint(i){if(!this.checkpointContainerEl)return;this.checkpointContainerEl.innerHTML="";const e=i.checkpoint;if(!e)return;const t=this.checkpointSolved[i.id],s=document.createElement("div");s.style.cssText=`
      background: ${t?"rgba(16, 185, 129, 0.12)":"rgba(30, 41, 59, 0.6)"};
      border: 1px solid ${t?"#10b981":"rgba(56, 189, 248, 0.3)"};
      border-radius: 8px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    `,s.innerHTML=`
      <div style="display:flex; align-items:center; justify-content:space-between;">
        <span style="font-size:0.75rem; font-weight:700; text-transform:uppercase; color:${t?"#34d399":"#38bdf8"};">
          ${t?"✅ Checkpoint Completed":"🎯 Interactive Checkpoint"}
        </span>
        ${e.hint?'<button class="learnit-btn-hint" style="background:none; border:none; color:#94a3b8; font-size:0.7rem; cursor:pointer; text-decoration:underline;">Need a Hint?</button>':""}
      </div>
      <div style="font-size:0.82rem; color:#e2e8f0; line-height:1.4;">${this.renderMarkdownAndMath(e.prompt)}</div>
      ${e.hint?`<div class="learnit-hint-box" style="display:none; font-size:0.75rem; color:#fef08a; background:rgba(234,179,8,0.1); border:1px solid rgba(234,179,8,0.3); border-radius:4px; padding:6px 10px;">💡 <b>Hint:</b> ${this.renderMarkdownAndMath(e.hint)}</div>`:""}
      <button class="learnit-btn-check" style="
        background: ${t?"#10b981":"#0284c7"};
        border: none;
        color: #ffffff;
        padding: 6px 12px;
        border-radius: 6px;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        margin-top: 4px;
      ">${t?"Check Again":"Check My Solution"}</button>
      <div class="learnit-check-status" style="font-size:0.76rem; font-weight:600; display:none;"></div>
    `;const n=s.querySelector(".learnit-btn-hint"),c=s.querySelector(".learnit-hint-box");n&&c&&n.addEventListener("click",()=>{const p=c.style.display==="none";c.style.display=p?"block":"none",n.textContent=p?"Hide Hint":"Need a Hint?"});const h=s.querySelector(".learnit-btn-check"),d=s.querySelector(".learnit-check-status");h.addEventListener("click",()=>{let p=!0;if(typeof e.validate=="function")p=e.validate(this.controlValues,this.parsedScene);else if(typeof e.validate=="string")try{p=!!new Function("values","state",`with(values) { return (${e.validate}); }`)(this.controlValues,this.parsedScene)}catch{p=!1}d.style.display="block",p?(this.checkpointSolved[i.id]=!0,d.style.color="#34d399",d.textContent=e.successMessage||"🎉 Correct! You mastered this concept. You can proceed to the next step.",h.style.background="#10b981",h.textContent="Verified ✓",this.options.onCheckpointComplete&&this.options.onCheckpointComplete(i.id,!0)):(d.style.color="#f87171",d.textContent="Not quite there yet. Try adjusting the parameters or check the hint!",this.options.onCheckpointComplete&&this.options.onCheckpointComplete(i.id,!1))}),this.checkpointContainerEl.appendChild(s)}renderMarkdownAndMath(i){if(!i)return"";let e=i.replace(/\$\$([\s\S]*?)\$\$/g,(t,s)=>{try{return F.renderToString(s.trim(),{displayMode:!0,throwOnError:!1})}catch{return`<code>${s}</code>`}});return e=e.replace(/\$([^\$\n]+?)\$/g,(t,s)=>{try{return F.renderToString(s.trim(),{displayMode:!1,throwOnError:!1})}catch{return`<code>${s}</code>`}}),e=e.replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/\*([^*]+)\*/g,"<i>$1</i>").replace(/`([^`]+)`/g,'<code style="background:rgba(56,189,248,0.1); color:#38bdf8; padding:2px 4px; border-radius:4px; font-size:0.85em;">$1</code>').replace(/\n\n/g,"<br/><br/>").replace(/\n/g,"<br/>"),e}escapeHtml(i){return(i||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}bindKeyboard(){this.options.enableKeyboard===!1||typeof window>"u"||window.addEventListener("keydown",i=>{var e;["INPUT","TEXTAREA"].includes((e=i.target)==null?void 0:e.tagName)||(i.key==="ArrowRight"?this.nextStep():i.key==="ArrowLeft"&&this.previousStep())})}dispose(){this.engine&&(this.engine.dispose(),this.engine=null),this.container&&(this.container.innerHTML="")}}class ee{constructor(){y(this,"version","0.1.0")}async embed(i,e){const t=typeof i=="string"?document.querySelector(i):i;if(!t)throw new Error(`[LearnIt] Target container not found: ${i}`);t.innerHTML="",t.style.position=t.style.position||"relative",t.style.overflow="hidden";const s=document.createElement("canvas");s.style.cssText=`
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      max-width: 100%;
      max-height: 100%;
      display: block;
    `,t.appendChild(s);let n;if(typeof e.scene=="string"){const u=await fetch(e.scene);if(!u.ok)throw new Error(`HTTP ${u.status} loading scene from ${e.scene}`);n=await u.json()}else n=e.scene;e.backgroundColor&&(n.backgroundColor=e.backgroundColor),e.width&&e.height&&(n.dimensions={width:e.width,height:e.height});const c=I.parse(n),h=e.renderer==="webgl"?new Y:new O,d=new U({canvas:s,scene:c.scene,renderer:h,autoResize:e.autoResize!==!1});if(d.start(),e.controls&&n.states&&Object.keys(n.states).length>0){const u=document.createElement("div");u.style.cssText=`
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
      `;const r=[],o=Object.keys(n.states);for(let a=0;a<o.length;a++){const l=o[a],f=n.states[l],x=f&&typeof f=="object"&&f.name?f.name:l,m=document.createElement("button");m.textContent=x,m.style.cssText=`
          background: ${a===0?"rgba(56, 189, 248, 0.18)":"transparent"};
          border: 1px solid ${a===0?"rgba(56, 189, 248, 0.35)":"transparent"};
          color: ${a===0?"#38bdf8":"#94a3b8"};
          font-size: 0.72rem;
          font-family: inherit;
          font-weight: 600;
          padding: 4px 12px;
          border-radius: 18px;
          cursor: pointer;
          transition: all 0.15s ease;
          white-space: nowrap;
        `,m.addEventListener("mouseenter",()=>{m.classList.contains("active")||(m.style.color="#e2e8f0")}),m.addEventListener("mouseleave",()=>{m.classList.contains("active")||(m.style.color="#94a3b8")}),m.addEventListener("click",()=>{r.forEach(C=>{C.classList.remove("active"),C.style.background="transparent",C.style.borderColor="transparent",C.style.color="#94a3b8"}),m.classList.add("active"),m.style.background="rgba(56, 189, 248, 0.18)",m.style.borderColor="rgba(56, 189, 248, 0.35)",m.style.color="#38bdf8",c.applyState(l),d.render()}),a===0&&m.classList.add("active"),r.push(m),u.appendChild(m)}t.appendChild(u)}const p=new Map,b={container:t,canvas:s,engine:d,parsedScene:c,applyState:u=>{const r=c.applyState(u);return r&&d.render(),r},getEntity:u=>c.entityMap.get(u),setParameter:(u,r)=>{p.set(u,r);const o=c.entityMap.get(u);if(o&&typeof r=="number"&&o.primitives&&o.primitives.length>0){const a=o.primitives[0];"width"in a?a.width=r:"radius"in a&&(a.radius=r)}return c.scene.update(0),d.render(),!0},render:()=>{c.scene.update(0),d.render()},dispose:()=>{d.dispose(),t.innerHTML=""}};if(e.onReady)try{e.onReady(b)}catch(u){console.error("[LearnIt] Error in onReady callback:",u)}return b}createCourse(i,e,t){return new Z(i,e,t)}createVisual(i,e){let t;if(typeof i=="string"){const s=document.querySelector(i);if(s instanceof HTMLCanvasElement)t=s;else if(s instanceof HTMLElement)t=document.createElement("canvas"),t.style.cssText="width: 100%; height: 100%; display: block;",s.appendChild(t);else throw new Error(`[LearnIt] Element not found: ${i}`)}else i instanceof HTMLCanvasElement?t=i:(t=document.createElement("canvas"),t.style.cssText="width: 100%; height: 100%; display: block;",i.appendChild(t));return Q(t,e)}parseScene(i){return I.parse(i)}registerCustomPrimitive(i,e,t){V.register(i,e,t)}}const q=new ee;typeof window<"u"&&(window.LearnIt=q);const K=typeof HTMLElement<"u"?HTMLElement:class{};class te extends K{constructor(){super(...arguments);y(this,"embedInstance",null)}static get observedAttributes(){return["src","scene","controls","renderer","background"]}connectedCallback(){this.render()}disconnectedCallback(){this.embedInstance&&(this.embedInstance.dispose(),this.embedInstance=null)}attributeChangedCallback(e,t,s){t!==s&&this.isConnected&&this.render()}async render(){let t=this.getAttribute("src")||this.getAttribute("scene");const s=this.querySelector('script[type="application/json"]');if(s&&s.textContent)try{t=JSON.parse(s.textContent.trim())}catch(d){console.error("[<learnit-visual>] Error parsing inline JSON:",d)}if(!t)return;this.embedInstance&&(this.embedInstance.dispose(),this.embedInstance=null),this.style.display=this.style.display||"block",this.style.position=this.style.position||"relative",this.style.minHeight=this.style.minHeight||"320px";const n=this.hasAttribute("controls"),c=this.getAttribute("renderer")||"canvas2d",h=this.getAttribute("background")||void 0;try{this.embedInstance=await q.embed(this,{scene:t,controls:n,renderer:c,backgroundColor:h})}catch(d){console.error("[<learnit-visual>] Failed to mount scene:",d)}}}class ie extends K{constructor(){super(...arguments);y(this,"runner",null)}static get observedAttributes(){return["src","layout"]}connectedCallback(){this.render()}disconnectedCallback(){this.runner&&(this.runner.dispose(),this.runner=null)}attributeChangedCallback(e,t,s){t!==s&&this.isConnected&&this.render()}render(){const e=this.getAttribute("src");if(!e)return;this.runner&&(this.runner.dispose(),this.runner=null),this.style.display=this.style.display||"block",this.style.position=this.style.position||"relative",this.style.minHeight=this.style.minHeight||"500px";const t=this.getAttribute("layout")||"split";this.runner=q.createCourse(this,e,{layout:t})}}function ne(){typeof customElements<"u"&&(customElements.get("learnit-visual")||customElements.define("learnit-visual",te),customElements.get("learnit-course")||customElements.define("learnit-course",ie))}ne();export{j as C,q as L,I as S};

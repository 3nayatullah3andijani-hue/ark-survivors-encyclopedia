let creatures=[],resources=[],activeGroup="الكل";
const $=s=>document.querySelector(s);
async function load(){const [c,r]=await Promise.all([fetch("data/creatures.json").then(x=>x.json()),fetch("data/resources.json").then(x=>x.json())]);creatures=c;resources=r;$("#creatureCount").textContent=creatures.length;renderFilters();renderCreatures();renderResources();populateTorporCreatureSelect()}
function go(id){document.querySelectorAll(".page").forEach(p=>p.classList.remove("show"));$("#"+id).classList.add("show");document.querySelectorAll(".nav").forEach(n=>n.classList.toggle("active",n.dataset.page===id));window.scrollTo({top:0,behavior:"smooth"})}
document.addEventListener("click",e=>{let g=e.target.closest("[data-go]");if(g)go(g.dataset.go);let n=e.target.closest("[data-page]");if(n)go(n.dataset.page);let card=e.target.closest("[data-creature]");if(card)showCreature(+card.dataset.creature);let f=e.target.closest("[data-group]");if(f){activeGroup=f.dataset.group;renderFilters();renderCreatures()}});
function renderFilters(){let groups=["الكل",...new Set(creatures.map(c=>c.group))];$("#groups").innerHTML=groups.map(g=>`<button class="filter ${activeGroup===g?"active":""}" data-group="${g}">${g}</button>`).join("")}
function renderCreatures(){let q=$("#creatureSearch").value.trim().toLowerCase();let found=creatures.filter(c=>(activeGroup==="الكل"||c.group===activeGroup)&&(!q||[c.en,c.ar,c.group,c.tame].join(" ").toLowerCase().includes(q)));$("#resultCount").textContent=`${found.length} نتيجة`;$("#empty").classList.toggle("hidden",found.length>0);$("#creatureGrid").innerHTML=found.map(c=>`<button class="creature-card" data-creature="${c.id}">${c.imageUrl?`<img class="creature-thumb" src="${c.imageUrl}" alt="${c.ar}" loading="eager" decoding="async" referrerpolicy="no-referrer" onerror="this.outerHTML='<div class=creature-thumb creature-thumb-empty>🦖</div>'">`:`<div class="creature-thumb creature-thumb-empty" aria-hidden="true">🦖</div>`}<b>${c.ar}</b><small>${c.en} · ${c.group}</small></button>`).join("")}
function showCreature(id){let c=creatures.find(x=>x.id===id);if(!c)return;const d=c.tamingEstimate;const foods=d?(d.foods||[]).map(f=>`<div class="detail-food"><b>${f.name}</b><strong>${f.qty} وحدة</strong><small>الوقت: ${f.time} · مخدرات: ${f.narcotics===null?"لا ينطبق":f.narcotics} · توت مخدر: ${f.narcoberries===null?"—":f.narcoberries} · سم حيوي: ${f.bioToxin===null?"—":f.bioToxin}</small></div>`).join(""):'<p>لا توجد أرقام طعام ووقت موثقة لهذا المخلوق في قاعدة البيانات الحالية.</p>';const specialFoodNote=c.specialTamingMethod?`<div class="source-conflict"><b>طريقة ترويض خاصة</b><p>${c.specialTamingMethod}</p></div>`:(d && (!d.foods || d.foods.length===0) ? '<p>هذا المخلوق له آلية ترويض خاصة؛ راجع طريقة الترويض المسجلة بدل استخدام تقدير الطعام العام.</p>' : '');const conflict=d?.conflict?`<div class="source-conflict"><b>تعارض في المصدر — لا تعتمد زمن Basic Kibble كقيمة نهائية</b>${d.conflict.values.map(v=>`<p>${v.source}: ${v.qty} وحدات · ${v.time}</p>`).join("")}<small>${d.conflict.note}</small></div>`:"";const estimate=d?`<section class="detail-estimate"><h3>بيانات الترويض المرجعية</h3><p class="result-caveat">المستوى ${d.level} · Official ${d.rate}× · ${d.source}</p>${specialFoodNote}${conflict}${foods}<p><b>المخدرات (للخيار الأسرع):</b> ${d.narcotics}</p><p><b>قيمة Torpor عند المستوى المرجعي:</b> ${d.torpor??"غير متاحة"} · <b>استنزاف Torpor:</b> ${d.torporDrainPerSecond??"غير متاح"} / ثانية</p><p class="result-caveat">${d.note} ${c.alternateTamingMethod||""}</p></section>`:`<section class="detail-estimate"><h3>بيانات الترويض الرقمية</h3>${specialFoodNote}<p>لا نعرض كميات أو أوقات غير موثقة لهذا المخلوق.</p><p><b>قيمة Torpor عند المستوى 150:</b> ${c.torpor1!=null?Math.round((c.torpor1+(c.torporIncrease||0)*149)*100)/100:'غير متاحة'}</p></section>`;$("#creatureDetail").innerHTML=`<div class="detail-card"><span class="eyebrow">${c.group}</span>${c.imageUrl?`<img class="creature-detail-image" src="${c.imageUrl}" alt="${c.ar}">`:""}<h2>${c.ar}</h2><div class="latin">${c.en}</div><div class="detail-meta"><div><small>طريقة الترويض المسجلة</small><b>${c.tame}</b></div><div><small>الطعام المذكور</small><b>${c.food}</b></div><div><small>الكمية والوقت</small><b>${d?"تتوفر بيانات مرجعية":"قيد التحقق"}</b></div><div><small>المخدرات / عدد الضربات</small><b>تختلف حسب المخلوق والمستوى</b></div></div>${estimate}<p class="notice">${c.status} تختلف النتائج بحسب مستوى المخلوق وإعدادات العالم وجودة السلاح ونسبة الضرر. بيانات ASE فقط؛ لا تُخلط مع ASA أو Primitive+.</p></div>`;go("detail")}
function renderResources(){let icons={metal:"⛏️",crystal:"💎",obsidian:"⬛",oil:"🛢️",pearls:"🫧",richmetal:"⚒️"};$("#resourceGrid").innerHTML=resources.map(r=>`<article class="resource-card"><div class="icon">${icons[r.id]}</div><h3>${r.ar}</h3><small>${r.en}</small><p>${r.status}</p></article>`).join("")}
$("#creatureSearch").addEventListener("input",renderCreatures);$("#clearSearch").addEventListener("click",()=>{$("#creatureSearch").value="";renderCreatures();$("#creatureSearch").focus()});
load().catch(()=>{$("#creatureGrid").innerHTML="<p>تعذر تحميل قاعدة البيانات. تأكد من تشغيل الموقع عبر خادم محلي.</p>"});

// The Island (ASE): draw the coordinate grid into a canvas tied to the map image.
(()=>{
 const viewport=document.getElementById("mapViewport");
 const stage=document.getElementById("mapStage");
 const img=document.getElementById("islandMap");
 const canvas=document.getElementById("coordinateGrid");
 const readout=document.getElementById("mapCoordinates");
 if(!viewport||!stage||!img||!canvas)return;

 // ARK coordinates on The Island use the full 0–100 map range.
 const COORD_MIN=0, COORD_MAX=100;
 const ctx=canvas.getContext("2d");
 let scale=1,offsetX=0,offsetY=0,dragging=false,moved=false;
 let downX=0,downY=0,startX=0,startY=0,selectedPoint=null;
 let sourceIndex=0;
 const mapSources=[
  "https://arkforum.de/core/attachment/7318-map-the-island-regions-jpg/",
  "https://steamuserimages-a.akamaihd.net/ugc/630853620337756810/A3CBBE430A779921D5D3C6B4C60E1113956EA6CE/?ima=fit&imcolor=%23000000&imh=1024&impolicy=Letterbox&imw=1024&letterbox=true",
  "https://gamepedia.cursecdn.com/arksurvivalevolved_gamepedia/0/04/The_Island_Topographic_Map.jpg",
  "https://ark.wiki.gg/images/0/04/The_Island_Topographic_Map.jpg",
  "https://www.bukanier.org/sites/default/files/karte/2025-02/The_Island_Map.jpg"
 ];
 img.referrerPolicy="no-referrer";
 img.addEventListener("load",()=>{
   sourceIndex=mapSources.indexOf(img.currentSrc||img.src);
   if(readout)readout.textContent="تم تحميل صورة الخريطة. حرّك المؤشر لقراءة LAT / LON، أو انقر لتثبيت نقطة.";
   fitStage();
 });
 img.addEventListener("error",()=>{
   sourceIndex++;
   if(sourceIndex<mapSources.length){img.src=mapSources[sourceIndex];return;}
   img.alt="تعذر تحميل صورة الخريطة من المصادر البديلة.";
   if(readout)readout.textContent="تعذر تحميل صورة الخريطة من جميع المصادر. أرسل هذه الرسالة للدعم.";
 });
 if(img.complete && img.naturalWidth===0){sourceIndex=1;img.src=mapSources[sourceIndex];}
 const drawGrid=()=>{
   const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);
   const dpr=Math.max(1,window.devicePixelRatio||1);
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   canvas.style.width=w+"px";canvas.style.height=h+"px";
   ctx.setTransform(dpr,0,0,dpr,0,0);
   ctx.clearRect(0,0,w,h);
   ctx.save();
   const source=img.currentSrc||img.src;
   const hasEmbeddedGrid=/steamuserimages|bukanier/.test(source);
   if(!hasEmbeddedGrid){
     ctx.strokeStyle="rgba(255,242,190,.78)";
     ctx.lineWidth=1.25;
     ctx.setLineDash([6,5]);
     ctx.shadowColor="rgba(0,0,0,.85)";
     ctx.shadowBlur=3;
     for(let value=10;value<=90;value+=10){
       const p=value/100,x=p*w,y=p*h;
       ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();
       ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();
     }
     ctx.setLineDash([]);ctx.shadowBlur=0;
     ctx.font="bold 13px Arial,sans-serif";
     ctx.textAlign="center";ctx.textBaseline="middle";
     for(let value=10;value<=90;value+=10){
       const p=value/100,x=p*w,y=p*h,label=String(value);
       const tw=ctx.measureText(label).width+12;
       ctx.fillStyle="rgba(5,16,11,.92)";ctx.fillRect(x-tw/2,5,tw,22);
       ctx.strokeStyle="rgba(255,226,150,.9)";ctx.lineWidth=1;ctx.strokeRect(x-tw/2,5,tw,22);
       ctx.fillStyle="#fff0bd";ctx.fillText(label,x,16);
       ctx.fillStyle="rgba(5,16,11,.92)";ctx.fillRect(5,y-11,28,22);
       ctx.strokeStyle="rgba(255,226,150,.9)";ctx.strokeRect(5,y-11,28,22);
       ctx.fillStyle="#fff0bd";ctx.fillText(label,19,y);
     }
     ctx.font="bold 12px Arial,sans-serif";ctx.textAlign="right";ctx.fillStyle="#fff0bd";
     ctx.fillText("LON →",w-10,17);
     ctx.save();ctx.translate(17,h-10);ctx.rotate(-Math.PI/2);
     ctx.textAlign="left";ctx.fillText("LAT ↓",0,0);ctx.restore();
   }
   if(selectedPoint){
     const px=selectedPoint.lon/100*w,py=selectedPoint.lat/100*h;
     ctx.shadowColor="#000";ctx.shadowBlur=5;
     ctx.strokeStyle="#ffe05e";ctx.fillStyle="rgba(255,224,94,.22)";ctx.lineWidth=3;
     ctx.beginPath();ctx.arc(px,py,10,0,Math.PI*2);ctx.fill();ctx.stroke();
     ctx.beginPath();ctx.moveTo(px-18,py);ctx.lineTo(px+18,py);
     ctx.moveTo(px,py-18);ctx.lineTo(px,py+18);ctx.stroke();
   }
   ctx.restore();
 };
 const fitStage=()=>{
   const size=Math.max(1,Math.floor(Math.min(viewport.clientWidth,viewport.clientHeight,900)));
   stage.style.width=size+"px";stage.style.height=size+"px";
   drawGrid();paint();
 };
 const paint=()=>{
   stage.style.transform=`translate(-50%,-50%) translate(${offsetX}px,${offsetY}px) scale(${scale})`;
   const z=document.getElementById("zoomValue");
   if(z)z.textContent=Math.round(scale*100)+"%";
 };
 const coordinateAt=(clientX,clientY)=>{
   const rect=stage.getBoundingClientRect();
   if(!rect.width||!rect.height)return null;
   const px=(clientX-rect.left)/rect.width,py=(clientY-rect.top)/rect.height;
   if(px<0||px>1||py<0||py>1)return null;
   return {lat:COORD_MIN+py*(COORD_MAX-COORD_MIN),lon:COORD_MIN+px*(COORD_MAX-COORD_MIN)};
 };
 const formatPoint=p=>`LAT ${p.lat.toFixed(1)}  |  LON ${p.lon.toFixed(1)}`;
 const setPoint=p=>{
   selectedPoint=p;drawGrid();
   if(readout)readout.textContent="الإحداثيات المحددة: "+formatPoint(p);
 };
 const zoom=(factor,cx=viewport.clientWidth/2,cy=viewport.clientHeight/2)=>{
   const next=Math.max(.4,Math.min(5,scale*factor)),ratio=next/scale;
   const centerX=viewport.clientWidth/2+offsetX,centerY=viewport.clientHeight/2+offsetY;
   offsetX=cx-(cx-centerX)*ratio-viewport.clientWidth/2;
   offsetY=cy-(cy-centerY)*ratio-viewport.clientHeight/2;
   scale=next;paint();
 };
 document.getElementById("zoomIn")?.addEventListener("click",()=>zoom(1.25));
 document.getElementById("zoomOut")?.addEventListener("click",()=>zoom(.8));
 document.getElementById("mapReset")?.addEventListener("click",()=>{
   scale=1;offsetX=0;offsetY=0;paint();
   if(selectedPoint&&readout)readout.textContent="الإحداثيات المحددة: "+formatPoint(selectedPoint);
 });
 viewport.addEventListener("wheel",event=>{
   event.preventDefault();const r=viewport.getBoundingClientRect();
   zoom(event.deltaY<0?1.15:.87,event.clientX-r.left,event.clientY-r.top);
 },{passive:false});
 viewport.addEventListener("pointerdown",event=>{
   dragging=true;moved=false;viewport.setPointerCapture(event.pointerId);
   downX=event.clientX;downY=event.clientY;startX=offsetX;startY=offsetY;
   viewport.classList.add("dragging");
 });
 viewport.addEventListener("pointermove",event=>{
   if(dragging){
     if(Math.abs(event.clientX-downX)>3||Math.abs(event.clientY-downY)>3)moved=true;
     if(moved){offsetX=startX+event.clientX-downX;offsetY=startY+event.clientY-downY;paint();}
     return;
   }
   const p=coordinateAt(event.clientX,event.clientY);
   if(p&&readout)readout.textContent="المؤشر: "+formatPoint(p)+" · انقر لتثبيت النقطة";
 });
 const stop=event=>{
   if(dragging&&!moved){const p=coordinateAt(event.clientX,event.clientY);if(p)setPoint(p);}
   dragging=false;viewport.classList.remove("dragging");
 };
 viewport.addEventListener("pointerup",stop);
 viewport.addEventListener("pointercancel",()=>{dragging=false;viewport.classList.remove("dragging");});
 viewport.addEventListener("pointerleave",()=>{
   if(!dragging&&selectedPoint&&readout)readout.textContent="الإحداثيات المحددة: "+formatPoint(selectedPoint);
 });
 window.addEventListener("resize",fitStage);
 img.addEventListener("load",()=>{fitStage();});
 fitStage();
})();
 
// Verified base torpor per hit at 100% weapon damage (body hit).
(()=>{
 const $=s=>document.querySelector(s);
 const select=$("#calcCreature");
 if(!select)return;
 window.populateTorporCreatureSelect=()=>{
   select.innerHTML='<option value="">اختر المخلوق</option>';
   creatures.filter(c=>String(c.tame||"").includes("إغماء")).forEach(c=>{
     const o=document.createElement("option");
     o.value=String(c.id);
     o.textContent=`${c.ar} — ${c.en}`;
     select.appendChild(o);
   });
 };
 const torporInput=$("#calcTorpor");
 const torporHint=document.createElement("small");
 torporHint.id="torporAutoHint";
 torporHint.className="calc-footnote";
 torporInput?.parentElement?.appendChild(torporHint);
 function renderTamingEstimate(c){
   const box=$("#tamingEstimate"); if(!box)return;
   const d=c.tamingEstimate;
   if(!d){const torporAt150=c.torpor1!=null?Math.round((c.torpor1+(c.torporIncrease||0)*149)*100)/100:"غير متاحة";const special=c.specialTamingMethod?`<div class="source-conflict"><b>طريقة ترويض خاصة</b><p>${c.specialTamingMethod}</p></div>`:"";box.innerHTML=`<h3>تقدير الطعام والوقت والمخدرات</h3>${special}<p>لا توجد بيانات رقمية تقليدية لهذا المخلوق. الطعام المبدئي المسجل: <b>${c.food||"غير محدد"}</b>.</p><p><b>قيمة Torpor عند المستوى 150:</b> ${torporAt150}</p><p class="result-caveat">لا نستخدم أرقامًا من ASA ولا نضع قيمًا تخمينية.</p>`;return;}
   const foods=(d.foods||[]).map(f=>`<div><b>${f.name}</b><strong>${f.qty} وحدة</strong><small>الوقت المرجعي: ${f.time} · مخدرات: ${f.narcotics===null?"لا ينطبق":f.narcotics} · توت مخدر: ${f.narcoberries===null?"—":f.narcoberries} · سم حيوي: ${f.bioToxin===null?"—":f.bioToxin}</small></div>`).join("");
   const special=c.specialTamingMethod?`<div class="source-conflict"><b>طريقة ترويض خاصة</b><p>${c.specialTamingMethod}</p></div>`:"";
   const conflict=d.conflict?`<div class="source-conflict"><b>${d.conflict.status}</b>${d.conflict.values.map(v=>`<p>${v.source}: ${v.qty} وحدات · ${v.time}</p>`).join("")}<small>${d.conflict.note}</small></div>`:"";
   box.innerHTML=`<h3>تقدير الطعام والوقت والمخدرات</h3><p class="result-caveat">المصدر: ${d.source} · مستوى ${d.level} · Official ${d.rate}×</p>${special}${conflict}${foods}<p><b>المخدرات (للخيار الأسرع):</b> ${d.narcotics}</p><p><b>قيمة Torpor عند المستوى المرجعي:</b> ${d.torpor??"غير متاحة"} · <b>استنزاف Torpor:</b> ${d.torporDrainPerSecond??"غير متاح"} / ثانية</p><p class="result-caveat">${d.note} ${c.alternateTamingMethod||""} الأرقام مرجعية وليست ضمانًا لنتيجة مطابقة في كل سيرفر.</p>`;
 }
 select.addEventListener("change",()=>{
   const c=creatures.find(x=>String(x.id)===select.value);
   if(!c){$("#tamingEstimate").innerHTML="<h3>تقدير الطعام والوقت والمخدرات</h3><p>اختر مخلوقًا لعرض الكميات والأوقات المتاحة.</p>";torporInput.value="";torporHint.textContent="";return;}
   renderTamingEstimate(c);
   const base=Number(c.torpor1), increase=Number(c.torporIncrease);
   if(Number.isFinite(base)&&base>0&&Number.isFinite(increase)&&increase>=0){
     const level=Math.max(1,Number($("#calcLevel").value)||1);
     torporInput.value=String(Math.round((base+increase*(level-1))*100)/100);
     torporHint.textContent=`تم حساب Torpor تلقائيًا حسب المستوى. المصدر: ${c.torporSource||"ARK Official Community Wiki (ASE)"}. يمكنك تعديل القيمة.`;
   }else{
     torporInput.value="";
     torporHint.textContent="لا تتوفر قيمة Torpor موثقة لهذا المخلوق في قاعدة البيانات بعد. يمكنك إدخالها يدويًا، أو اختيار مخلوق آخر تتوفر له بيانات.";
   }
 });
 $("#calcLevel").addEventListener("change",()=>{
   select.dispatchEvent(new Event("change"));
 });
 $("#calcButton").addEventListener("click",()=>{
  const torpor=Number($("#calcTorpor").value);
  const cross=$("#useCrossbow").checked, rifle=$("#useRifle").checked;
  const crossDamage=Number($("#crossDamage").value), rifleDamage=Number($("#rifleDamage").value);
  const box=$("#calcResults");
  if(!Number.isFinite(torpor)||torpor<=0){box.innerHTML="<p class='calc-error'>اختر مخلوقًا لديه Torpor موثق أو أدخل قيمة صحيحة.</p>";return;}
  if((cross&&(!Number.isFinite(crossDamage)||crossDamage<=0))||(rifle&&(!Number.isFinite(rifleDamage)||rifleDamage<=0))){box.innerHTML="<p class='calc-error'>أدخل نسبة ضرر صحيحة لكل سلاح اخترته.</p>";return;}
  if(!cross&&!rifle){box.innerHTML="<p class='calc-error'>اختر سلاحًا واحدًا على الأقل.</p>";return;}
  const rows=[];
  if(cross){const perHit=157.5*(crossDamage/100);rows.push(`<div><b>Crossbow + Tranq Arrow</b><strong>${Math.ceil(torpor/perHit)} سهمًا</strong><small>${perHit.toFixed(1)} Torpor نظري لكل إصابة · ضرر ${crossDamage}%</small></div>`);}
  if(rifle){const perHit=221*(rifleDamage/100);rows.push(`<div><b>Longneck Rifle + Tranq Dart</b><strong>${Math.ceil(torpor/perHit)} طلقة</strong><small>${perHit.toFixed(1)} Torpor نظري لكل إصابة · ضرر ${rifleDamage}%</small></div>`);}
  const chosen=creatures.find(c=>String(c.id)===select.value);
  const rates=`المعدلات المدخلة: Taming ${$("#rateTaming").value}× · Food Drain ${$("#rateFood").value}× · Torpor Drain ${$("#rateTorpor").value}×`;
  box.innerHTML=`<p class="result-caveat">تقدير نظري لإصابات الجسم مع احتساب أثر التخدير الكامل. قد يختلف العدد العملي بسبب الفاصل بين الطلقات، استنزاف Torpor، ومضاعفات الإصابة.</p>${rows.join("")}<p class="result-caveat">المخلوق: ${chosen?.ar||"غير محدد"} · المستوى: ${$("#calcLevel").value||"—"} · Torpor: ${torpor}</p><p class="result-caveat">${rates}. معدلات السيرفر لا تغير عدد الطلقات في هذه المعادلة، وستستخدم لحساب الوقت والطعام في محرك الترويض.</p>`;
 });
})();

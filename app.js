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

// The Island image with its coordinates baked into the original map artwork.
(()=>{
 const viewport=document.getElementById("mapViewport");
 const stage=document.getElementById("mapStage");
 const img=document.getElementById("islandMap");
 const readout=document.getElementById("mapCoordinates");
 if(!viewport||!stage||!img)return;

 const imageSources=[
  "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/1de0e073-7fb2-4d3f-83cb-2e4a39c10c7a/dbj6jhk-a2b9fc83-e726-4dfa-a38c-9bf22a1a7532.jpg/v1/fill/w_1024%2Ch_725%2Cq_75%2Cstrp/ark_the_island_map_by_exhumed_by_3xhumed_dbj6jhk-fullview.jpg?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoiLy91cm4vYXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwib2FpIjpbeyJoZWlnaHQiOiI8PTcyNSIsInBhdGgiOiIvZi8xZGUwZTA3My03ZmIyLTRkM2YtODNjYi0yZTRhMzljMTBjN2EvZGJqNmphaGstYTJiOWZjODMtZTcyNi00ZGZhLWEzOGMtOWJmMjJhMWE3NTMyLmpwZyIsIndpZHRoIjoiPD0xMDI0In1dLCJhdWQiOlsidXJuOnNlcnZpY2U6aW1hZ2Uub3BlcmF0aW9ucyJdfQ.JXWUDEHGS_rySJXrW7k60hMMIbaKFX7aNhBTc8_yCpg",
  "https://i.imgur.com/hORwRLs.jpeg",
  "https://i.pinimg.com/736x/5a/6d/df/5a6ddf5381f6fbdf078f6ca5c205d198.jpg"
 ];
 let sourceIndex=-1,scale=1,offsetX=0,offsetY=0,dragging=false,moved=false;
 let downX=0,downY=0,startX=0,startY=0;

 const fitStage=()=>{
   const ratio=(img.naturalWidth&&img.naturalHeight)?img.naturalWidth/img.naturalHeight:(1024/725);
   let width=Math.min(viewport.clientWidth,900);
   let height=width/ratio;
   const maxHeight=Math.max(260,viewport.clientHeight-24);
   if(height>maxHeight){height=maxHeight;width=height*ratio;}
   stage.style.width=Math.round(width)+"px";
   stage.style.height=Math.round(height)+"px";
   paint();
 };
 const paint=()=>{
   stage.style.transform=`translate(-50%,-50%) translate(${offsetX}px,${offsetY}px) scale(${scale})`;
   const z=document.getElementById("zoomValue");
   if(z)z.textContent=Math.round(scale*100)+"%";
 };
 const loadNextImage=()=>{
   sourceIndex++;
   if(sourceIndex>=imageSources.length){
     img.removeAttribute("src");
     img.alt="تعذر تحميل صورة الخريطة من المصادر المتاحة. أعد المحاولة لاحقًا.";
     if(readout)readout.textContent="تعذر تحميل صورة الخريطة. أرسل لنا لقطة لهذه الرسالة.";
     return;
   }
   img.src=imageSources[sourceIndex];
 };
 img.referrerPolicy="no-referrer";
 img.addEventListener("load",()=>{
   fitStage();
   if(readout)readout.textContent="تم تحميل خريطة The Island مع الإحداثيات المطبوعة على الصورة.";
 });
 img.addEventListener("error",loadNextImage);

 // Attach load/error handlers before assigning src to avoid missing fast failures.
 loadNextImage();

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
   scale=1;offsetX=0;offsetY=0;fitStage();
 });
 viewport.addEventListener("wheel",event=>{
   event.preventDefault();
   const r=viewport.getBoundingClientRect();
   zoom(event.deltaY<0?1.15:.87,event.clientX-r.left,event.clientY-r.top);
 },{passive:false});
 viewport.addEventListener("pointerdown",event=>{
   dragging=true;moved=false;viewport.setPointerCapture(event.pointerId);
   downX=event.clientX;downY=event.clientY;startX=offsetX;startY=offsetY;
   viewport.classList.add("dragging");
 });
 viewport.addEventListener("pointermove",event=>{
   if(!dragging)return;
   if(Math.abs(event.clientX-downX)>3||Math.abs(event.clientY-downY)>3)moved=true;
   if(moved){offsetX=startX+event.clientX-downX;offsetY=startY+event.clientY-downY;paint();}
 });
 const stop=()=>{dragging=false;viewport.classList.remove("dragging");};
 viewport.addEventListener("pointerup",stop);
 viewport.addEventListener("pointercancel",stop);
 window.addEventListener("resize",fitStage);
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

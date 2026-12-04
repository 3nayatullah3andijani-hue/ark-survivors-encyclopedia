let creatures=[],resources=[],activeGroup="الكل",activeTame="الكل",pendingResourceFocus=null;
const $=s=>document.querySelector(s);
async function load(){const [c,r]=await Promise.all([fetch("data/creatures.json?v=1.8.6").then(x=>x.json()),fetch("data/resources.json").then(x=>x.json())]);creatures=c;resources=r;$("#creatureCount").textContent=creatures.length;renderFilters();renderCreatures();renderResources();populateTorporCreatureSelect()}
function go(id){document.querySelectorAll(".page").forEach(p=>p.classList.remove("show"));$("#"+id).classList.add("show");document.querySelectorAll(".nav").forEach(n=>n.classList.toggle("active",n.dataset.page===id));window.scrollTo({top:0,behavior:"smooth"})}
function selectResourceOnMap(id){const inputs=[...document.querySelectorAll("#resourceLayerToggles input[type=checkbox]")];if(!inputs.length){pendingResourceFocus=id;return;}inputs.forEach(input=>{input.checked=input.value===id;input.dispatchEvent(new Event("change"));});const all=$("#allResourceLayers");if(all){all.checked=false;all.indeterminate=true;}const label=resources.find(r=>r.id===id)?.ar||id;const info=$("#mapPointInfo");if(info)info.textContent=`تم تحديد طبقة ${label}. اضغط على أي علامة لعرض إحداثياتها.`;pendingResourceFocus=null;}
document.addEventListener("click",e=>{let g=e.target.closest("[data-go]");if(g)go(g.dataset.go);let n=e.target.closest("[data-page]");if(n)go(n.dataset.page);let resourceCard=e.target.closest("[data-resource-map]");if(resourceCard){go("map");selectResourceOnMap(resourceCard.dataset.resourceMap);}let card=e.target.closest("[data-creature]");if(card)showCreature(+card.dataset.creature);let f=e.target.closest("[data-group]");if(f){activeGroup=f.dataset.group;renderFilters();renderCreatures()}});
function renderFilters(){let groups=["الكل",...new Set(creatures.map(c=>c.group))];$("#groups").innerHTML=groups.map(g=>`<button class="filter ${activeGroup===g?"active":""}" data-group="${g}">${g}</button>`).join("");let methods=["الكل",...new Set(creatures.map(c=>c.tame).filter(Boolean))];$("#tameMethodFilter").innerHTML=methods.map(m=>`<option value="${m}" ${activeTame===m?"selected":""}>${m}</option>`).join("")}
function creatureImageFallback(img){const original=img.dataset.originalSrc||img.src;let tried=[];try{tried=JSON.parse(img.dataset.triedUrls||"[]")}catch{};if(!tried.includes(original))tried.push(original);const proxy=url=>{try{const u=new URL(url);return "https://images.weserv.nl/?url="+encodeURIComponent("ssl:"+u.host+u.pathname+u.search)+"&w=480&h=360&fit=contain&output=webp"}catch{return null}};const en=(img.dataset.creatureName||"").trim().replace(/\s+/g,"_");const sources=[original, ...[en+".png",en+".jpg",en+"_Ingame.jpg",en+"_in_game.jpg",en+"_Image.jpg"].map(f=>"https://ark.wiki.gg/wiki/Special:FilePath/"+encodeURIComponent(f))];const options=[];for(const source of sources){if(source&&!tried.includes(source))options.push(source);const proxied=source&&proxy(source);if(proxied&&!tried.includes(proxied))options.push(proxied)}const next=options[0];if(next){tried.push(next);img.dataset.triedUrls=JSON.stringify(tried);img.onerror=()=>creatureImageFallback(img);img.src=next;return}const label=img.alt||img.dataset.creatureName||"المخلوق";const missing=document.createElement("div");missing.className=img.className+" creature-thumb-empty image-unavailable";missing.setAttribute("role","img");missing.setAttribute("aria-label","تعذر تحميل صورة "+label);missing.title="تعذر تحميل صورة: "+label;missing.textContent="الصورة غير متاحة";img.replaceWith(missing)}
function renderCreatures(){let q=$("#creatureSearch").value.trim().toLowerCase();let found=creatures.filter(c=>(activeGroup==="الكل"||c.group===activeGroup)&&(activeTame==="الكل"||c.tame===activeTame)&&(!q||[c.en,c.ar,c.group,c.tame].join(" ").toLowerCase().includes(q)));$("#resultCount").textContent=`${found.length} نتيجة`;$("#empty").classList.toggle("hidden",found.length>0);$("#creatureGrid").innerHTML=found.map(c=>`<button class="creature-card" data-creature="${c.id}">${c.imageUrl?`<img class="creature-thumb" src="${c.imageUrl}" data-original-src="${c.imageUrl}" data-creature-name="${c.en}" alt="${c.ar}" loading="eager" decoding="async" referrerpolicy="no-referrer" onerror="creatureImageFallback(this)">`:`<div class="creature-thumb creature-thumb-empty image-unavailable">الصورة غير متاحة</div>`}<b>${c.ar}</b><small>${c.en} · ${c.group}</small></button>`).join("")}
function showCreature(id){let c=creatures.find(x=>x.id===id);if(!c)return;const d=c.tamingEstimate;const foods=d?(d.foods||[]).map(f=>`<div class="detail-food"><b>${f.name}</b><strong>${f.qty} وحدة</strong><small>الوقت: ${f.time} · مخدرات: ${f.narcotics===null?"لا ينطبق":f.narcotics} · توت مخدر: ${f.narcoberries===null?"—":f.narcoberries} · سم حيوي: ${f.bioToxin===null?"—":f.bioToxin}</small></div>`).join(""):'<p>لا توجد أرقام طعام ووقت موثقة لهذا المخلوق في قاعدة البيانات الحالية.</p>';const specialFoodNote=c.specialTamingMethod?`<div class="source-conflict"><b>طريقة ترويض خاصة</b><p>${c.specialTamingMethod}</p></div>`:(d && (!d.foods || d.foods.length===0) ? '<p>هذا المخلوق له آلية ترويض خاصة؛ راجع طريقة الترويض المسجلة بدل استخدام تقدير الطعام العام.</p>' : '');const conflict=d?.conflict?`<div class="source-conflict"><b>تعارض في المصدر — لا تعتمد زمن Basic Kibble كقيمة نهائية</b>${d.conflict.values.map(v=>`<p>${v.source}: ${v.qty} وحدات · ${v.time}</p>`).join("")}<small>${d.conflict.note}</small></div>`:"";const estimate=d?`<section class="detail-estimate"><h3>بيانات الترويض المرجعية</h3><p class="result-caveat">المستوى ${d.level} · Official ${d.rate}× · ${d.source}</p>${specialFoodNote}${conflict}${foods}<p><b>المخدرات (للخيار الأسرع):</b> ${d.narcotics}</p><p><b>قيمة Torpor عند المستوى المرجعي:</b> ${d.torpor??"غير متاحة"} · <b>استنزاف Torpor:</b> ${d.torporDrainPerSecond??"غير متاح"} / ثانية</p><p class="result-caveat">${d.note} ${c.alternateTamingMethod||""}</p></section>`:`<section class="detail-estimate"><h3>بيانات الترويض الرقمية</h3>${specialFoodNote}<p>لا نعرض كميات أو أوقات غير موثقة لهذا المخلوق.</p><p><b>قيمة Torpor عند المستوى 150:</b> ${c.torpor1!=null?Math.round((c.torpor1+(c.torporIncrease||0)*149)*100)/100:'غير متاحة'}</p></section>`;$("#creatureDetail").innerHTML=`<div class="detail-card"><span class="eyebrow">${c.group}</span>${c.imageUrl?`<img class="creature-detail-image" src="${c.imageUrl}" data-original-src="${c.imageUrl}" data-creature-name="${c.en}" alt="${c.ar}" loading="eager" decoding="async" referrerpolicy="no-referrer" onerror="creatureImageFallback(this)">`:""}<h2>${c.ar}</h2><div class="latin">${c.en}</div><div class="detail-meta"><div><small>طريقة الترويض المسجلة</small><b>${c.tame}</b></div><div><small>الطعام المذكور</small><b>${c.food}</b></div><div><small>الكمية والوقت</small><b>${d?"تتوفر بيانات مرجعية":"قيد التحقق"}</b></div><div><small>المخدرات / عدد الضربات</small><b>تختلف حسب المخلوق والمستوى</b></div></div>${estimate}<p class="notice">${c.status} تختلف النتائج بحسب مستوى المخلوق وإعدادات العالم وجودة السلاح ونسبة الضرر. بيانات ASE فقط؛ لا تُخلط مع ASA أو Primitive+.</p></div>`;go("detail")}
function renderResources(){let icons={metal:"⛏️",crystal:"💎",obsidian:"⬛",oil:"🛢️",pearls:"🫧",richmetal:"⚒️"};$("#resourceGrid").innerHTML=resources.map(r=>`<article class="resource-card"><div class="icon">${icons[r.id]}</div><h3>${r.ar}</h3><small>${r.en}</small><p>${r.status}</p><button class="resource-map-link" type="button" data-resource-map="${r.id}">عرض المواقع على الخريطة ←</button></article>`).join("")}
$("#creatureSearch").addEventListener("input",renderCreatures);$("#tameMethodFilter").addEventListener("change",e=>{activeTame=e.target.value;renderCreatures()});$("#clearSearch").addEventListener("click",()=>{$("#creatureSearch").value="";renderCreatures();$("#creatureSearch").focus()});
load().catch(()=>{$("#creatureGrid").innerHTML="<p>تعذر تحميل قاعدة البيانات. تأكد من تشغيل الموقع عبر خادم محلي.</p>"});

// Original map viewer with cursor-anchored zoom and shared resource overlay.
(()=>{
 const viewport=document.getElementById("mapViewport");
 const img=document.getElementById("islandMap");
 const content=document.getElementById("mapContent");
 if(!viewport||!img||!content)return;
 let scale=1,x=0,y=0,drag=false,sx=0,sy=0,ox=0,oy=0;
 const paint=()=>{
   content.style.transform=`translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) scale(${scale})`;
   const z=document.getElementById("zoomValue");
   if(z)z.textContent=Math.round(scale*100)+"%";
 };
 const zoom=(factor,cx=viewport.clientWidth/2,cy=viewport.clientHeight/2)=>{
   const next=Math.max(.35,Math.min(5,scale*factor)),ratio=next/scale;
   const centerX=viewport.clientWidth/2,centerY=viewport.clientHeight/2;
   x=(cx-centerX)-((cx-centerX)-x)*ratio;
   y=(cy-centerY)-((cy-centerY)-y)*ratio;
   scale=next;paint();
 };
 document.getElementById("zoomIn")?.addEventListener("click",()=>zoom(1.25));
 document.getElementById("zoomOut")?.addEventListener("click",()=>zoom(.8));
 document.getElementById("mapReset")?.addEventListener("click",()=>{scale=1;x=0;y=0;paint();});
 viewport.addEventListener("wheel",event=>{
   event.preventDefault();const r=viewport.getBoundingClientRect();
   zoom(event.deltaY<0?1.12:.89,event.clientX-r.left,event.clientY-r.top);
 },{passive:false});
 viewport.addEventListener("pointerdown",event=>{
   if(event.target.closest?.(".resource-marker"))return;
   drag=true;viewport.setPointerCapture(event.pointerId);
   sx=event.clientX;sy=event.clientY;ox=x;oy=y;viewport.classList.add("dragging");
 });
 viewport.addEventListener("pointermove",event=>{
   if(!drag)return;x=ox+event.clientX-sx;y=oy+event.clientY-sy;paint();
 });
 const stop=()=>{drag=false;viewport.classList.remove("dragging");};
 viewport.addEventListener("pointerup",stop);viewport.addEventListener("pointercancel",stop);
 paint();
})();

// The Island resource GPS and official ASE spawn-zone layers.
(async()=>{
 const resourceHost=document.getElementById("resourceLayerToggles");
 const overlay=document.getElementById("mapOverlay");
 const resourceOverlay=document.getElementById("resourceOverlay");
 const spawnOverlay=document.getElementById("spawnOverlay");
 const poiOverlay=document.getElementById("poiOverlay");
 const allToggle=document.getElementById("allResourceLayers");
 const caveToggle=document.getElementById("caveResourceToggle");
 const poiToggles={"artifactCaves":document.getElementById("artifactCaveToggle"),"artifacts":document.getElementById("artifactLocationToggle"),"resourceCaves":document.getElementById("resourceCavePOIToggle"),"obelisks":document.getElementById("landmarkToggle")};
 const spawnToggle=document.getElementById("spawnZoneToggle");
 const spawnSelect=document.getElementById("spawnGroupSelect");
 const info=document.getElementById("mapPointInfo");
 const viewport=document.getElementById("mapViewport");
 if(!resourceHost||!overlay||!resourceOverlay||!spawnOverlay||!poiOverlay||!allToggle||!viewport)return;
 const colors={metal:"#e5c36b",crystal:"#7bd9f2",obsidian:"#be9bff",oil:"#f29b59",pearls:"#74e0c0"};
 const spawnColors={land:"#e9c46a",water:"#63c9dc",caves:"#e58e70",special:"#c59bea"};
 const activeResources=new Set();
 let resourceData=null,spawnData=null,poiData=null,spawnEnabled=false,selectedSpawnGroup="",caveResourcesEnabled=false;const activePOICategories=new Set();
 const getResource=id=>resourceData?.resources.find(r=>r.id===id);
 const getSpawnGroup=id=>spawnData?.groups.find(g=>g.id===id);
 function updateInfo(message){if(info)info.textContent=message;}
 // ARK Official Community Wiki MapLocations calibration for The Island Topographic Map.
 // The image's map frame spans GPS 7.2..92.8, not the entire image canvas.
 const mapCoordToImagePercent=value=>((Number(value)-7.2)/(92.8-7.2))*100;
 const resourceIcons={
  metal:`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 20 7 10 14 4 24 7 29 16 24 26 13 29 6 25Z" fill="#77828b" stroke="#20282d" stroke-width="1.5" stroke-linejoin="round"/><path d="m7 10 9 5 8-8-10-3Z" fill="#c0c7cb"/><path d="m16 15 8-8 5 9-13 1-3 12-7-4Z" fill="#929da4"/><path d="m16 15 13 1-5 10-11 3Z" fill="#535e65"/><path d="m7 10 9 5-3 14-7-4Z" fill="#68747c"/></svg>`,
  crystal:`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="m5 25 5-17 5 8-2 13Z" fill="#5bb9d1" stroke="#173c4b" stroke-width="1.2"/><path d="m12 28 3-23 7 12-3 12Z" fill="#a9eafa" stroke="#315a75" stroke-width="1.2"/><path d="m19 28 3-15 5 7-3 8Z" fill="#6c9dd4" stroke="#273f68" stroke-width="1.2"/><path d="m10 8 5 8-5 9Z" fill="#d8fbff"/><path d="m15 5 7 12-7-1Z" fill="#e5fdff"/></svg>`,
  obsidian:`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 22 9 8 17 3 28 11 26 24 17 29 7 27Z" fill="#202329" stroke="#08090d" stroke-width="1.5" stroke-linejoin="round"/><path d="m9 8 8-5 1 13-8 7-6-1Z" fill="#4b4a57"/><path d="m17 3 11 8-10 5Z" fill="#777286"/><path d="m18 16 10-5-2 13-9 5Z" fill="#30303c"/><path d="m10 23 8-7-1 13-10-2Z" fill="#11141a"/></svg>`,
  oil:`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C13 9 6 16 6 21a10 10 0 0 0 20 0C26 16 19 9 16 3Z" fill="#242b2c" stroke="#080d0e" stroke-width="1.5"/><path d="M16 7c-2 5-6 10-6 14 0 3 2 5 5 6-5-1-7-4-7-7 0-4 5-10 8-13Z" fill="#737c78"/><path d="M18 12c2 3 4 6 4 9 0 2-1 3-2 4 4-1 5-4 4-7-1-2-3-5-6-6Z" fill="#111718"/></svg>`,
  richmetal:`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 20 7 10 14 4 24 7 29 16 24 26 13 29 6 25Z" fill="#9a7837" stroke="#493719" stroke-width="1.5" stroke-linejoin="round"/><path d="m7 10 9 5 8-8-10-3Z" fill="#f0d18a"/><path d="m16 15 8-8 5 9-13 1-3 12-7-4Z" fill="#c7a052"/><path d="m16 15 13 1-5 10-11 3Z" fill="#745322"/><path d="m7 10 9 5-3 14-7-4Z" fill="#aa833e"/></svg>`,
  pearls:`<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="10" cy="20" r="7" fill="#e7e5d9" stroke="#9d9e9a" stroke-width="1"/><circle cx="21" cy="20" r="7" fill="#f7f4e9" stroke="#aaa99e" stroke-width="1"/><circle cx="16" cy="10" r="7" fill="#fffdf2" stroke="#b8b5a8" stroke-width="1"/><path d="M11 7a5 5 0 0 1 6-2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M17 17a4 4 0 0 1 5 0" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>`
 };
 function drawResources(){
  resourceOverlay.innerHTML="";
  if(!resourceData)return;
  resourceData.resources.filter(r=>activeResources.has(r.id)).forEach(resource=>{
   const locations=[...(resource.points||[]).map(point=>({point,cave:false})),...(caveResourcesEnabled?(resource.cavePoints||[]).map(point=>({point,cave:true})):[])];
   locations.forEach(({point,cave})=>{
    const marker=document.createElement("button");
    marker.type="button";
    marker.className="resource-marker resource-"+resource.id+(cave?" resource-cave-marker":"");
    marker.style.left=mapCoordToImagePercent(point.lon)+"%";
    marker.style.top=mapCoordToImagePercent(point.lat)+"%";
    marker.dataset.resource=resource.id;marker.dataset.lat=point.lat;marker.dataset.lon=point.lon;marker.dataset.locationType=cave?"cave":"surface";
    const locationLabel=cave?"داخل كهف":"على السطح";
    marker.setAttribute("aria-label",resource.ar+" — "+locationLabel+" — Lat "+point.lat+"، Lon "+point.lon);
    marker.title=resource.ar+" — "+locationLabel+" — "+point.lat+", "+point.lon;
    marker.innerHTML=resourceIcons[resource.id]||"";
    resourceOverlay.appendChild(marker);
   });
  });
 }
 function drawPOIs(){
  poiOverlay.innerHTML="";
  if(!poiData)return;
  const symbols={artifactCaves:"⌂",artifacts:"✦",resourceCaves:"≈",obelisks:"◆"};
  const classes={artifactCaves:"poi-cave",artifacts:"poi-artifact",resourceCaves:"poi-resource-cave",obelisks:"poi-landmark"};
  poiData.points.filter(point=>activePOICategories.has(point.category)).forEach(point=>{
   const marker=document.createElement("button");marker.type="button";
   marker.className="poi-marker "+(classes[point.category]||"");
   marker.style.left=mapCoordToImagePercent(point.lon)+"%";marker.style.top=mapCoordToImagePercent(point.lat)+"%";
   marker.dataset.poi=point.id;marker.dataset.category=point.category;marker.dataset.lat=point.lat;marker.dataset.lon=point.lon;
   marker.setAttribute("aria-label",point.name+" — "+point.lat+", "+point.lon);
   marker.title=point.name+" — "+point.lat+", "+point.lon;
   marker.textContent=symbols[point.category]||"•";
   poiOverlay.appendChild(marker);
  });
 }
 function drawSpawnZones(){
  spawnOverlay.innerHTML="";
  if(!spawnData||!spawnEnabled||!selectedSpawnGroup)return;
  const group=getSpawnGroup(selectedSpawnGroup);
  if(!group)return;
  const color=spawnColors[group.category]||"#fff";
  group.zones.forEach((zone,index)=>{
   const shape=document.createElementNS("http://www.w3.org/2000/svg","polygon");
   shape.setAttribute("class","spawn-zone spawn-"+group.category);
   shape.setAttribute("points",mapCoordToImagePercent(zone.lon1)+","+mapCoordToImagePercent(zone.lat1)+" "+mapCoordToImagePercent(zone.lon2)+","+mapCoordToImagePercent(zone.lat1)+" "+mapCoordToImagePercent(zone.lon2)+","+mapCoordToImagePercent(zone.lat2)+" "+mapCoordToImagePercent(zone.lon1)+","+mapCoordToImagePercent(zone.lat2));
   shape.style.setProperty("--spawn-color",color);
   shape.dataset.group=group.id;shape.dataset.lat=zone.lat;shape.dataset.lon=zone.lon;
   shape.dataset.zone="نطاق "+(index+1);
   const title=document.createElementNS("http://www.w3.org/2000/svg","title");
   title.textContent=group.label+" — مركز المنطقة: "+zone.lat+", "+zone.lon;
   shape.appendChild(title);spawnOverlay.appendChild(shape);
  });
  group.points.forEach((point,index)=>{
   const circle=document.createElementNS("http://www.w3.org/2000/svg","circle");
   circle.setAttribute("class","spawn-point spawn-"+group.category);
   circle.setAttribute("cx",mapCoordToImagePercent(point.lon));circle.setAttribute("cy",mapCoordToImagePercent(point.lat));circle.setAttribute("r","0.48");
   circle.style.setProperty("--spawn-color",color);
   circle.dataset.group=group.id;circle.dataset.lat=point.lat;circle.dataset.lon=point.lon;
   circle.dataset.zone="نقطة "+(index+1);
   const title=document.createElementNS("http://www.w3.org/2000/svg","title");
   title.textContent=group.label+" — إحداثيات: "+point.lat+", "+point.lon;
   circle.appendChild(title);spawnOverlay.appendChild(circle);
  });
 }
 try{
  const loaded=await Promise.all([
   fetch("data/map_resources.json").then(r=>{if(!r.ok)throw new Error("resource map data unavailable");return r.json();}),
   fetch("data/map_spawn_zones.json").then(r=>{if(!r.ok)throw new Error("spawn map data unavailable");return r.json();}),
   fetch("data/map_pois.json").then(r=>{if(!r.ok)throw new Error("POI data unavailable");return r.json();})
  ]);
  resourceData=loaded[0];spawnData=loaded[1];poiData=loaded[2];
  resourceData.resources.forEach(resource=>{
   const label=document.createElement("label");label.className="resource-layer-label";
   const input=document.createElement("input");input.type="checkbox";input.id="resourceLayer-"+resource.id;input.value=resource.id;
   input.addEventListener("change",()=>{
    if(input.checked)activeResources.add(resource.id);else activeResources.delete(resource.id);
    allToggle.checked=activeResources.size===resourceData.resources.length;
    allToggle.indeterminate=activeResources.size>0&&activeResources.size<resourceData.resources.length;
    drawResources();
   });
   const icon=document.createElement("span");icon.className="resource-layer-icon";icon.innerHTML=resourceIcons[resource.id]||"";
   const text=document.createElement("span");text.textContent=resource.ar+" ("+resource.points.length+")"+(resource.cavePoints?.length?" + "+resource.cavePoints.length+" بالكهوف":"");
   label.append(input,icon,text);resourceHost.appendChild(label);
  });
  Object.entries(poiToggles).forEach(([category,input])=>{
   input?.addEventListener("change",()=>{
    if(input.checked)activePOICategories.add(category);else activePOICategories.delete(category);
    drawPOIs();
    const count=poiData.points.filter(p=>activePOICategories.has(p.category)).length;
    updateInfo(count?"تم عرض "+count+" نقطة اهتمام. اضغط على العلامة لمعرفة الاسم والإحداثيات.":"تم إخفاء طبقات الكهوف والآثار والمعالم.");
   });
  });
  if(pendingResourceFocus)selectResourceOnMap(pendingResourceFocus);
  allToggle.addEventListener("change",()=>{
   activeResources.clear();
   if(allToggle.checked)resourceData.resources.forEach(r=>activeResources.add(r.id));
   resourceHost.querySelectorAll('input[type="checkbox"]').forEach(input=>{input.checked=activeResources.has(input.value);});
   allToggle.indeterminate=false;drawResources();
  });
  caveToggle?.addEventListener("change",()=>{
   caveResourcesEnabled=caveToggle.checked;drawResources();
   updateInfo(caveResourcesEnabled?"تم إظهار مواقع الموارد داخل الكهوف ضمن الموارد المحددة.":"تم إخفاء موارد الكهوف؛ تظهر مواقع السطح فقط.");
  });
  if(spawnSelect){
   spawnData.categories.forEach(category=>{
    const optgroup=document.createElement("optgroup");optgroup.label=category.label;
    spawnData.groups.filter(g=>g.category===category.id).forEach(group=>{
     const option=document.createElement("option");option.value=group.id;
     option.textContent=group.label+" — "+group.zones.length+" نطاق / "+group.points.length+" نقطة";
     optgroup.appendChild(option);
    });
    if(optgroup.children.length)spawnSelect.appendChild(optgroup);
   });
   spawnSelect.disabled=!spawnEnabled;
   spawnSelect.addEventListener("change",()=>{
    selectedSpawnGroup=spawnSelect.value;drawSpawnZones();
    const group=getSpawnGroup(selectedSpawnGroup);
    if(group)updateInfo(group.label+": "+group.zones.length+" نطاق Spawn و"+group.points.length+" نقطة. اختر منطقة لعرض إحداثيات مركزها.");
   });
  }
  spawnToggle?.addEventListener("change",()=>{
   spawnEnabled=spawnToggle.checked;
   if(spawnSelect)spawnSelect.disabled=!spawnEnabled;
   if(!spawnEnabled){
    selectedSpawnGroup="";if(spawnSelect)spawnSelect.value="";
    drawSpawnZones();updateInfo("تم إخفاء مناطق الظهور.");
   }else if(spawnSelect&&!spawnSelect.value){
    const first=spawnSelect.querySelector("option");
    if(first&&first.value==="")first.remove();
    spawnSelect.selectedIndex=0;
    spawnSelect.dispatchEvent(new Event("change"));
   }
  });
  viewport.addEventListener("click",event=>{
   const marker=event.target.closest?.(".resource-marker");
   if(marker){
    const resource=getResource(marker.dataset.resource);
    const locationType=marker.dataset.locationType==="cave"?"داخل كهف":"على السطح";
   updateInfo((resource?.ar||"مورد")+" — "+locationType+" · Lat: "+marker.dataset.lat+" · Lon: "+marker.dataset.lon+" (إحداثيات خريطة الويكي)");
    return;
   }
   const poi=event.target.closest?.(".poi-marker");
   if(poi){
    const point=poiData.points.find(p=>p.id===poi.dataset.poi);
    if(point)updateInfo(point.name+" ("+point.en+") — "+point.kind+(point.artifact?" · "+point.artifact:"")+" · خط العرض "+point.lat+" · خط الطول "+point.lon+". المصدر: ARK Official Community Wiki / Coordinates.");
    return;
   }
   const zone=event.target.closest?.(".spawn-zone,.spawn-point");
   if(zone){
    const group=getSpawnGroup(zone.dataset.group);
    updateInfo((group?.label||"منطقة ظهور")+" — "+zone.dataset.zone+" · مركز المنطقة: خط العرض "+zone.dataset.lat+" · خط الطول "+zone.dataset.lon+". هذا نطاق Spawn وليس ضمانًا لوجود مخلوق حاليًا.");
   }
  });
  updateInfo("بيانات ASE من خريطة الويكي: "+resourceData.totals.surface+" موقعًا سطحيًا + "+resourceData.totals.caves+" موقعًا داخل الكهوف. عند تفعيلها، طابق الإحداثيات مع الخريطة المصغّرة (M مرة واحدة).");
 }catch(error){
  updateInfo("تعذر تحميل بيانات طبقات الخريطة. حدّث الصفحة وحاول مرة أخرى.");
  console.error(error);
 }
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

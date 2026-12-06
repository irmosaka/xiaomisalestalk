let products=[],families=[],playbooks=[];
let state={brand:'Xiaomi',group:'همه',category:'همه',status:'همه',query:'',sort:'ready'};
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>Number(n||0).toLocaleString('fa-IR');
Promise.all([fetch('./products.json').then(r=>{if(!r.ok)throw Error('products');return r.json()}),fetch('./families.json').then(r=>{if(!r.ok)throw Error('families');return r.json()}),fetch('./playbooks.json').then(r=>{if(!r.ok)throw Error('playbooks');return r.json()})]).then(([p,f,b])=>{products=p;families=f;playbooks=b;$('#skuCount').textContent=num(products.length);$('#familyCount').textContent=num(families.length);$('#readyCount').textContent=num(playbooks.length);renderFilters();render()}).catch(()=>{$('#resultCount').textContent='بارگذاری داده‌ها انجام نشد؛ فایل‌های JSON و مسیر انتشار را بررسی کنید.'});
function renderFilters(){
 const brands=['همه',...new Set(families.map(x=>x.brand))];$('#brandFilters').innerHTML=brands.map(x=>chip(x,state.brand===x,'brand')).join('');
 const subset=families.filter(x=>state.brand==='همه'||x.brand===state.brand);
 const groups=['همه',...new Set(subset.map(x=>x.group))].sort((a,b)=>a==='همه'?-1:a.localeCompare(b,'fa'));if(!groups.includes(state.group))state.group='همه';
 $('#groupFilters').innerHTML=groups.map(x=>chip(x,state.group===x,'group')).join('');
 const cats=['همه',...new Set(subset.filter(x=>state.group==='همه'||x.group===state.group).map(x=>x.category))].sort((a,b)=>a==='همه'?-1:a.localeCompare(b,'fa'));if(!cats.includes(state.category))state.category='همه';
 $('#categoryFilter').innerHTML=cats.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');$('#categoryFilter').value=state.category;
 const statuses=['همه','مستند','راهنمای اولیه'];$('#statusFilters').innerHTML=statuses.map(x=>chip(x,state.status===x,'status')).join('');
}
function chip(x,active,type){return '<button class="chip '+(active?'active':'')+'" data-'+type+'="'+esc(x)+'">'+esc(x)+'</button>'}
function render(){
 const q=state.query.trim().toLocaleLowerCase();
 let list=families.filter(f=>{
  const pb=playbooks.find(x=>x.id===f.id),level=pb?.contentLevel||f.contentLevel||'starter';
  const okBrand=state.brand==='همه'||f.brand===state.brand,okGroup=state.group==='همه'||f.group===state.group,okCat=state.category==='همه'||f.category===state.category;
  const okStatus=state.status==='همه'||(state.status==='مستند'?level==='verified':level!=='verified');
  const related=products.filter(x=>x.familyId===f.id),hay=[f.name,f.brand,f.category,...related.map(x=>x.name)].join(' ').toLocaleLowerCase();
  return okBrand&&okGroup&&okCat&&okStatus&&(!q||hay.includes(q));
 });
 list.sort((a,b)=>state.sort==='count'?b.skuCount-a.skuCount:state.sort==='name'?a.name.localeCompare(b.name,'en'):Number(playbooks.find(x=>x.id===b.id)?.contentLevel==='verified')-Number(playbooks.find(x=>x.id===a.id)?.contentLevel==='verified')||b.skuCount-a.skuCount);
 $('#sectionTitle').textContent=state.brand==='همه'?'همه خانواده‌های محصول':'خانواده‌های '+state.brand;
 $('#resultCount').textContent=num(list.length)+' خانواده محصول · '+num(list.reduce((s,x)=>s+x.skuCount,0))+' تنوع ثبت‌شده';
 $('#familyGrid').innerHTML=list.length?list.map(card).join(''):'<div class="empty">موردی با این فیلترها پیدا نشد.</div>';
}
function photoBlock(f,cls='family-photo'){
 if(f.imageUrl)return '<div class="'+cls+'"><img src="'+esc(f.imageUrl)+'" alt="'+esc(f.name)+'" loading="lazy" onerror="this.parentElement.classList.add(\'image-missing\');this.remove();this.parentElement.insertAdjacentHTML(\'beforeend\',\'<span>تصویر در دسترس نیست</span>\')"></div>';
 return '<div class="'+cls+' image-missing" aria-label="تصویر محصول در دسترس نیست"><span>تصویر محصول</span></div>';
}
function card(f){
 const pb=playbooks.find(x=>x.id===f.id),verified=pb?.contentLevel==='verified';
 return '<button class="family-card" data-family="'+esc(f.id)+'">'+photoBlock(f)+'<div class="card-top"><span class="category-tag">'+esc(f.category)+'</span><span class="status '+(verified?'ready':'pending')+'">'+(verified?'مستند':'راهنمای اولیه')+'</span></div><h3>'+esc(f.name)+'</h3><p>'+esc(f.brand)+' · '+num(f.skuCount)+' تنوع</p><div class="card-bottom"><span>مشاهده Sales Talk</span><b>←</b></div></button>';
}
function openFamily(id){
 const f=families.find(x=>x.id===id);if(!f)return;const pb=playbooks.find(x=>x.id===id),ps=products.filter(x=>x.familyId===id),verified=pb?.contentLevel==='verified';
 $('#modalContent').innerHTML='<div class="modal-heading"><div><span class="category-tag">'+esc(f.category)+'</span><h2>'+esc(f.name)+'</h2><p>'+esc(f.brand)+' · '+num(ps.length)+' تنوع در فهرست</p><span class="status '+(verified?'ready':'pending')+'">'+(verified?'محتوای مستند':'راهنمای فروش اولیه')+'</span></div></div>'+galleryHtml(f)+(pb?playbookHtml(pb):'<div class="pending-panel">راهنمای این خانواده در حال تکمیل است.</div>');
 $('#modal').classList.remove('hidden');$('#modal').setAttribute('aria-hidden','false');document.body.classList.add('modal-open');
}
function galleryHtml(f){
 const urls=Array.isArray(f.imageUrls)&&f.imageUrls.length?f.imageUrls:(f.imageUrl?[f.imageUrl]:[]);
 const query=encodeURIComponent('Xiaomi '+f.name+' product photos');
 if(!urls.length)return '<div class="product-gallery empty-gallery">تصویری برای این محصول ثبت نشده است.</div>';
 return '<section class="product-gallery"><div class="gallery-main"><img id="galleryMain" data-current-index="0" src="'+esc(urls[0])+'" alt="'+esc(f.name)+'" onerror="galleryMainError(this)"></div><div class="gallery-tools"><span>'+num(urls.length)+' تصویر ثبت‌شده</span><a href="https://www.google.com/search?tbm=isch&q='+query+'" target="_blank" rel="noopener">جستجوی تصاویر بیشتر در گوگل ↗</a></div>'+(urls.length>1?'<div class="gallery-thumbs">'+urls.map((u,i)=>'<button type="button" class="gallery-thumb '+(i===0?'active':'')+'" data-gallery-index="'+i+'" data-image-url="'+esc(u)+'"><img src="'+esc(u)+'" alt="نمای '+(i+1)+'" loading="lazy" onerror="this.parentElement.remove()"></button>').join('')+'</div>':'')+'</section>';
}
function galleryMainError(img){
 const wrap=img.closest('.product-gallery');
 if(!wrap)return;
 const failed=img.dataset.currentIndex;
 const candidates=[...wrap.querySelectorAll('.gallery-thumb')].filter(b=>b.dataset.galleryIndex!==failed);
 if(candidates.length){
  const next=candidates[0],idx=next.dataset.galleryIndex;
  wrap.querySelectorAll('.gallery-thumb').forEach(b=>b.classList.toggle('active',b===next));
  img.dataset.currentIndex=idx;
  img.src=next.dataset.imageUrl;
 }else{
  img.remove();
  const holder=wrap.querySelector('.gallery-main');
  if(holder){holder.classList.add('image-missing');holder.textContent='تصویر محصول در دسترس نیست';}
 }
}
function playbookHtml(pb){
 const features=Array.isArray(pb.features)?pb.features:[];
 return '<section class="positioning"><span>جایگاه و پیشنهاد ارزش</span><p>'+esc(pb.positioning||'')+'</p></section>'+
 '<section class="talk-track"><h3>متن پیشنهادی فروشنده</h3><p>'+esc(pb.talkTrack||'')+'</p></section>'+
 '<section class="content-section"><h3>برای چه مشتری‌ای مناسب است؟</h3><ul>'+(pb.bestFor||[]).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section>'+
 '<section class="content-section"><h3>ویژگی و منفعت برای مشتری</h3><div class="feature-list">'+features.map(x=>'<article class="feature"><strong>'+esc(x.feature)+'</strong><p>'+esc(x.benefit)+'</p></article>').join('')+'</div></section>'+
 (pb.modelDifferences?'<section class="content-section"><h3>تفاوت گزینه‌ها</h3><div class="feature-list">'+pb.modelDifferences.map(x=>'<article class="feature"><strong>'+esc(x.model)+'</strong><p>'+esc(x.detail)+'</p></article>').join('')+'</div></section>':'')+
 '<section class="content-section"><h3>سؤالات کشف نیاز</h3><ol>'+(pb.questions||[]).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></section>'+
 '<section class="content-section"><h3>سناریوی دمو در فروشگاه (در صورت در دسترس بودن نسخه دمو)</h3><ol>'+(pb.demo||[]).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></section>'+
 '<section class="content-section"><h3>سؤالات متداول</h3><div class="objections">'+(pb.objections||[]).map(x=>'<article><strong>«'+esc(x.q)+'»</strong><p>'+esc(x.a)+'</p></article>').join('')+'</div></section>'+
 '<section class="content-section"><h3>فروش مکمل</h3><ul>'+(pb.crossSell||[]).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section>'+
 '<section class="guardrails"><h3>خط قرمزهای فروشنده</h3><ul>'+(pb.guardrails||[]).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section>';
}
$('#search').addEventListener('input',e=>{state.query=e.target.value;render()});$('#sort').addEventListener('change',e=>{state.sort=e.target.value;render()});$('#categoryFilter').addEventListener('change',e=>{state.category=e.target.value;render()});
$('#clearFilters').addEventListener('click',()=>{state={brand:'Xiaomi',group:'همه',category:'همه',status:'همه',query:'',sort:'ready'};$('#search').value='';$('#sort').value='ready';renderFilters();render()});
document.addEventListener('click',e=>{const thumb=e.target.closest('[data-gallery-index]');if(thumb){const wrap=thumb.closest('.product-gallery');const imgs=wrap.querySelectorAll('.gallery-thumb');imgs.forEach(x=>x.classList.remove('active'));thumb.classList.add('active');const main=wrap.querySelector('#galleryMain');if(main){main.dataset.currentIndex=thumb.dataset.galleryIndex;main.src=thumb.dataset.imageUrl; }return}const b=e.target.closest('[data-brand]');if(b){state.brand=b.dataset.brand;state.group='همه';state.category='همه';renderFilters();render();return}const g=e.target.closest('[data-group]');if(g){state.group=g.dataset.group;state.category='همه';renderFilters();render();return}const st=e.target.closest('[data-status]');if(st){state.status=st.dataset.status;renderFilters();render();return}const f=e.target.closest('[data-family]');if(f){openFamily(f.dataset.family);return}if(e.target.closest('[data-close]'))closeModal()});
function closeModal(){$('#modal').classList.add('hidden');$('#modal').setAttribute('aria-hidden','true');document.body.classList.remove('modal-open')}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});

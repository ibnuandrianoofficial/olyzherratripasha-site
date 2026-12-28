const LIVE_KEY='zyraa'
const LOCAL=location.hostname==='127.0.0.1'
const HOSTS=LOCAL?[location.origin]:['https://ibnuandriano.com','https://portofolio-ibnuandriano.up.railway.app']
let BASE=HOSTS[0]+'/live/'+LIVE_KEY+'/',currentRevision
async function liveData(){
 for(const host of HOSTS){
  try{
   const r=await fetch(host+'/live/'+LIVE_KEY+'/site.json',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout?.(9000)})
   if(!r.ok)continue
   const {site,revision}=await r.json()
   if(!site?.profile)continue
   BASE=host+'/live/'+LIVE_KEY+'/'
   currentRevision=revision
   if(site.profile.avatar)site.profile.avatar=host+site.profile.avatar
   return site
  }catch{}
 }
 const box=document.createElement('section')
 box.className='card container';box.style.marginTop='96px'
 box.innerHTML='<h2>Data belum dapat dimuat</h2><p>Periksa koneksi internet lalu coba lagi.</p><a href="admin.html">Admin</a> · <a href="">Muat ulang</a>'
 document.querySelector('main')?.replaceChildren(box)
 throw Error('Layanan tidak tersedia')
}
async function refreshIfNeeded(){
 if(!currentRevision||document.hidden||document.querySelector('input:focus,textarea:focus,select:focus')||[...document.querySelectorAll('input,textarea')].some(e=>['text','email','tel','search','textarea','file'].includes(e.type)&&e.value!==e.defaultValue&&e.value))return
 try{const r=await fetch(BASE+'revision.json',{cache:'no-store',credentials:'omit'});if(r.ok&&(await r.json()).revision!==currentRevision)location.reload()}catch{}
}
window.addEventListener('focus',refreshIfNeeded)
document.addEventListener('visibilitychange',refreshIfNeeded)
setInterval(refreshIfNeeded,5000)
function displayProfile(d){
 const p=d.profile; p.visibility={...p.visibility}
 if(/^Oly( Zherra Tripasha)?$/i.test(p.nama))p.nama='Zyraa'
 p.ringkasan=p.ringkasan.replace(/^Saya Oly,/,'Saya Zyraa,')
 for(const x of p.faq||[])x.q=x.q.replace(/\bOly\b/g,'Zyraa')
 for(const r of d.blog||[])if(r.tanggal==='Catatan Oly')r.tanggal='Catatan Zyraa'
 return d
}
const THEME_KEY='oly-mode';
const CareerStorage={
 live:true,
 init(){return this.ready??=this.start()},
 async start(){
 let d=await liveData()

 displayProfile(d);const v=d.profile.visibility||{}
 for(const k of Object.keys(d))if(k!=='profile')d[k]=v[k]===false?[]:d[k].filter(x=>x.visible!==false)
 for(const k of ['testimonials','achievements','faq'])d.profile[k]=d.profile[k].filter(x=>x.visible!==false)
 if(v.photo===false)d.profile.avatar=''
 return d
 },
 async send(x,email){
 const r=await fetch(BASE+'pesan',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(x)})
 if(!r.ok)throw Error('Gagal mengirim')
 },getBookmarks(){return JSON.parse(localStorage.getItem('oly-saved')||'[]')},
 toggleBookmark(id){const x=this.getBookmarks(),k=String(id);localStorage.setItem('oly-saved',JSON.stringify(x.includes(k)?x.filter(i=>i!==k):x.concat(k)))}
}
window.CareerStorage=CareerStorage;window.THEME_KEY=THEME_KEY;
function enhance(db){
 const q=s=>document.querySelector(s),p=db.profile,v=p.visibility||{}
 if(q('#mode')&&CareerStorage.live){
 q('#mode').textContent='Pesan akan masuk ke kotak masuk admin Zyraa.'
 q('#contactPageForm button').textContent='Kirim pesan'
 q('#contactPageForm').previousElementSibling.previousElementSibling.textContent='Kirim pesan'
}
 if(q('#certificationsGrid')&&!db.certificates.length)q('#certificationsGrid').innerHTML='<article class="card">Belum ada sertifikat yang dipublikasikan.</article>'
 if(q('#homeCertList')&&!db.certificates.length)q('#homeCertList').innerHTML='<article class="card">Belum ada sertifikat yang dipublikasikan.</article>'
 if(v.cv===false)document.querySelectorAll('a[href$=".pdf"]').forEach(a=>a.classList.add('hidden'))
 for(const [k,s] of Object.entries({stats:'#heroStatsGrid',status:'.status-pill',social:'#heroSocialLinks',terminal:'#terminal'}))if(v[k]===false)q(s)?.classList.add('hidden')
 for(const [k,page] of Object.entries({skills:'skills',projects:'portfolio',about:'about',certificates:'certifications',experience:'experience',education:'education',blog:'blog',contact:'contact',cv:'cv'})){
 if(v[k]===false){document.querySelectorAll('a[href="'+page+'.html"]').forEach(a=>a.classList.add('hidden'));if(document.body.dataset.page===page)q('main').textContent='Bagian ini sedang disembunyikan.'}}
 document.querySelectorAll('a[href*="CV-Zyraa.pdf"]').forEach(a=>{a.href=BASE+'CV-Zyraa.pdf?v='+currentRevision;if(v.cv===false)a.remove()})
 if(q('#heroAvatar')){
 if(!db.certificates.length&&db.education.length&&v.certificates!==false){
 const parent=q('#homeCertList').parentElement
 parent.querySelector('h2').textContent='Pendidikan'
 parent.querySelector('.eyebrow').textContent='Akademik'
 parent.querySelector('a').href='education.html'
 q('#homeCertList').innerHTML=db.education.map(x=>'<article class="card"><strong>'+AppUI.esc(x.institusi)+'</strong><p>'+AppUI.esc(x.periode)+' • '+AppUI.esc(x.jurusan)+'</p></article>').join('')
}
if(p.testimonials.length)q('#homeAchievementsGrid').closest('section').querySelector('h2').textContent='Pencapaian & Testimoni'
if(!p.testimonials.length)q('#homeTestimonialsGrid').classList.add('hidden')
 for(const k of ['gallery','documents']){
 if(!db[k]?.length)continue
 const sec=document.createElement('section');sec.className='section container';sec.innerHTML='<h2 class="section-title">'+(k==='gallery'?'Galeri':'Dokumen')+'</h2><div class="grid-3"></div>'
 for(const o of db[k]){
 const el=document.createElement('a');el.className='card';el.href=o.file_url;el.textContent=o.nama;el.download=o.nama
 if(k==='gallery'){const im=new Image();im.src=o.file_url;im.alt=o.nama;im.style.width='100%';el.prepend(im)}
 sec.lastElementChild.append(el)
 }q('main').append(sec)}
 }
}
function filters(d){
 const names={skills:'skills',portfolio:'projects',projects:'projects',blog:'blog',experience:'experience'}
 const box=document.querySelector('.filter-group')
 if(!box)return
 const rows=d[names[document.body.dataset.page]]||[]
 const cats=[...new Set(rows.map(x=>x.kategori).filter(Boolean))]
 box.querySelectorAll('[data-cat]').forEach(b=>{if(!['all','bookmarked'].includes(b.dataset.cat))b.remove()})
 for(const c of cats){const b=document.createElement('button');b.type='button';b.className='filter-btn';b.dataset.cat=c;b.textContent=c;box.append(b)}
}
function desk(db){
const box=document.querySelector('#terminal')
if(!box||db.profile.visibility.terminal===false)return
const map={profil:db.profile.ringkasan,keahlian:db.skills.map(x=>x.nama).join(' • '),pengalaman:db.experience.map(x=>x.instansi+' / '+x.posisi+' / '+x.periode).join('\n'),kontak:db.profile.email+' • '+db.profile.whatsapp}
box.innerHTML='<span class="eyebrow">Zyraa / Info cepat</span><p id="output"></p><div class="hero-actions"></div>'
for(const [k,t] of Object.entries(map)){const b=document.createElement('button');b.className='btn btn-outline btn-sm';b.textContent=k;b.onclick=()=>box.querySelector('p').textContent=t;box.lastChild.append(b)}
box.querySelector('button').click()
}


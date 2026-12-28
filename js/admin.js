if(window.top!==window.self){document.body.replaceChildren();throw Error('Buka halaman admin secara langsung.')}
const $=s=>document.querySelector(s),el=$('#adminContent'),login=$('#adminLoginWrap'),shell=$('#adminShell')
let db,info,tab='overview'
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const schemas={services:'nama kategori harga',profile:'nama cv_name cv_summary inisial status availability headline ringkasan kampus prodi lokasi email whatsapp roles vision mission career_goals hard_skills soft_skills github linkedin',skills:'nama kategori deskripsi level',projects:'nama kategori status deskripsi teknologi fitur dokumentasi demo_url repo_url featured',experience:'posisi instansi lokasi kategori periode deskripsi pencapaian',education:'institusi jenjang jurusan periode status deskripsi',blog:'judul kategori tanggal waktu_baca ringkasan konten tags',certificates:'nama lembaga nomor kategori tanggal deskripsi file_url',gallery:'nama file_url',documents:'nama file_url',achievements:'judul keterangan',testimonials:'nama peran pesan',faq:'q a'}
const labels={cv_name:'Nama lengkap di CV',nama:'Nama',inisial:'Inisial',judul:'Judul',instansi:'Perusahaan',status:'Status',headline:'Judul',ringkasan:'Ringkasan',prodi:'Jurusan',whatsapp:'WhatsApp',vision:'Visi',mission:'Misi',deskripsi:'Deskripsi',detail:'Detail',fitur:'Fitur',demo_url:'Tautan demo',repo_url:'Tautan sumber',waktu_baca:'Waktu baca',tags:'Topik',cv_summary:'Ringkasan CV (kosongkan untuk memakai ringkasan profil)',posisi:'Jabatan',instansi:'Nama perusahaan',periode:'Periode (mis. Oktober 2025 – Sekarang)',kategori:'Kategori (bisa baru)',pencapaian:'Tugas dan pencapaian',harga:'Tarif per layanan dalam rupiah',availability:'Keterangan status',kampus:'Sekolah',roles:'Teks bergilir',avatar:'Foto profil',pdf:'CV PDF',q:'Pertanyaan',a:'Jawaban',level:'Tingkat opsional (1–100)',featured:'Unggulan',file_url:'Berkas',hard_skills:'Keahlian teknis',soft_skills:'Keahlian nonteknis',career_goals:'Tujuan karier'}
const areas=['roles','mission','career_goals','hard_skills','soft_skills','teknologi','fitur','pencapaian','tags']
const say=e=>alert(e.message||e)
function roomLabel(settings={}){
 const name=String(settings.room||'').trim().slice(0,40)||document.body.dataset.roomDefault
 const hide=settings.hideRoom===true
 document.querySelectorAll('[data-room]').forEach(x=>{x.hidden=hide;x.textContent=hide?'':name})
 document.title=login.querySelector('h1').textContent+' · '+(hide?'Admin':name)
}
let mailAvailable=false
async function requestEmail(button,action,form){
 const msg=form.querySelector('output')
 if(!form.elements.user.reportValidity()||!form.elements.current?.reportValidity()&&action==='sendChange')return
 button.disabled=true;msg.textContent='Mengirim…'
 try{
  await api(action,{user:form.elements.user.value,current:form.elements.current?.value})
  msg.textContent=action==='sendChange'?'Periksa email baru Anda. OTP berlaku 10 menit.':'Jika alamat terdaftar, periksa email dan folder spam. OTP berlaku 10 menit.'
  setTimeout(()=>button.disabled=false,60000)
 }catch(e){msg.textContent=e.message;button.disabled=false}
}
$('#sendReset').onclick=e=>requestEmail(e.currentTarget,'sendReset',e.currentTarget.form)
async function boot(){
 try{
 if(location.protocol==='file:')throw Error()
 const state=await api('state');roomLabel(state)
 mailAvailable=!!state.emailOtp
 if(mailAvailable){$('#sendReset').hidden=false;$('#codeLabel').textContent='OTP email atau kode pemulihan'}
 if(state.ok)return enter()
 
 }catch{roomLabel();$('#loginErr').textContent='Koneksi terputus. Muat ulang halaman.';$('#loginErr').classList.remove('hidden')}
}
$('#adminLoginForm').onsubmit=async e=>{e.preventDefault();try{await api('login',{user:$('#loginUser').value,pass:$('#loginPass').value});await enter()}catch(e){say(e)}}
async function enter(){
 info=await api('read');db=displayProfile(info.site);db.profile.cv_name??='Oly Zherra Tripasha';$('#adminLoginForm').reset();login.classList.add('hidden');shell.classList.remove('hidden');show()
}
$('#adminLogoutBtn').onclick=async()=>{await api('logout');location.reload()}
document.querySelectorAll('[data-tab]').forEach(btn=>btn.onclick=()=>{tab=btn.dataset.tab;show()})
async function save(){try{if(info.customCV&&!confirm('Simpan perubahan dan kembali ke CV otomatis satu halaman? PDF unggahan akan diganti.')){await enter();return}await api('save',{site:db});info.customCV=false;show();$('#adminTitle').textContent+=' ✓ Tersimpan online'}catch(e){changedLocally=true;say(e)}}
let changedLocally=false
el.addEventListener('input',()=>changedLocally=true)
el.addEventListener('change',()=>changedLocally=true)
const syncBar=document.createElement('div')
syncBar.style.cssText='padding:10px 20px;font-size:13px;line-height:1.65;border-bottom:1px solid var(--border)'
syncBar.setAttribute('role','status')
el.before(syncBar)
let syncing=false
async function reloadChanges(){
 if(!info||document.hidden||syncing||shell.classList.contains('hidden'))return
 syncing=true
 try{
  const res=await fetch('https://zyraa-id-admin.ibnuandrianoofficial.workers.dev/revision.json',{cache:'no-store'})
  if(!res.ok)throw Error()
  const state=await res.json()
  if(state.revision===revision){
   syncBar.textContent=''
  }else if(changedLocally||el.querySelector('input:focus,select:focus,textarea:focus')){
   syncBar.textContent='Perangkat lain menyimpan perubahan. Salin isian Anda sebelum memuat ulang. '
   const btn=document.createElement('button');btn.className='btn btn-outline btn-sm';btn.textContent='Muat versi terbaru'
   btn.onclick=()=>{if(confirm('Buang isian yang belum disimpan dan muat versi terbaru?'))enter()}
   syncBar.append(btn)
  }else{await enter()}
 }catch{syncBar.textContent='Koneksi terputus. Periksa koneksi sebelum menyimpan.'}
 finally{syncing=false}
}
setInterval(reloadChanges,10000)
window.addEventListener('focus',reloadChanges)
function show(){
 roomLabel(db.profile.design)
 changedLocally=false
 syncBar.textContent=''
 const cv=document.querySelector('.admin-topbar a[href^="CV-Zyraa.pdf"]')
 if(cv)cv.href='CV-Zyraa.pdf?v='+Date.now()

 document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab))
 const folder=$('[data-tab="'+tab+'"]').closest('details');if(folder)folder.open=true;$('#adminTitle').textContent=$('[data-tab="'+tab+'"]').textContent
 if(tab==='design'){const before=structuredClone(db.profile.design?.show||{});editAppearance(el,db.profile,async()=>{
 try{
 const design=db.profile.design
 const involvesCV=['cvPhone','cvAddress','github','linkedin','email'].some(k=>(design.show[k]!==false)!==(before[k]!==false))
 if(involvesCV&&!info.customCV){await save();return}
 await api('design',{design});show();$('#adminTitle').textContent+=' ✓ Tersimpan'
 }catch(e){say(e)}
 })}
 else if(tab==='orders'){studio(el,db.services,info.orders,async orders=>{await api('orders',{orders});info.orders=orders},false)}
 else if(tab==='overview'){
 const items=[['profile','Profil & foto','◎'],['pdf','Kelola CV','▤'],['experience','Pengalaman','◷'],['projects','Portofolio','◇'],['design','Tampilan & teks','◐'],['visibility','Visibilitas','◉']] 
 items.splice(3,0,['orders','Pesanan studio','▣'],['services','Layanan & tarif','≡'])
 const unread=info.messages.filter(x=>!x.read).length
 el.innerHTML='<div class="work-head"><svg class="entry-art" viewBox="0 0 440 126" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="440" height="130" fill="#432d43"/><circle cx="265" cy="88" r="62" fill="#ed9fa6"/><path d="M-10 100C90 -5 143 40 205 72S345 150 450 15V135H-10" fill="#98526e"/><path d="M-10 44C140 130 198 12 350 99L460 120V140H-10" fill="#693d60"/><path d="M-10 89Q98 143 253 91T449 92V140H-10" fill="#35283e"/><path d="M54 23v20M44 33h20M123 32v10M118 37h10M369 31v16M361 39h16" stroke="#ffdec4" stroke-width="2"/></svg><div><div class="entry-label" data-room hidden></div><h1>Halo, Zyraa.</h1><button class="btn btn-primary btn-sm" data-open="messages">'+(unread?unread+' pesan baru':'Buka pesan')+'</button></div></div><div class="home-tools">'+items.map(([id,label,icon])=>'<button data-open="'+id+'"><span aria-hidden="true">'+icon+'<b>↗</b></span>'+label+'</button>').join('')+'</div><details class="backup"><summary>Cadangan konten</summary><p>Cadangan mencakup konten dan media. Simpan PDF unggahan secara terpisah.</p><a id="export" class="btn btn-outline btn-sm" download="Konten-Kelopak.json">Unduh cadangan</a><p>Pulihkan dari berkas JSON</p><input aria-label="Pulihkan cadangan" id="restore" type="file" accept=".json"></details>'
  roomLabel(db.profile.design)
 el.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>document.querySelector('[data-tab="'+b.dataset.open+'"]').click())
 if(window.lastBackup)URL.revokeObjectURL(window.lastBackup);$('#export').href=window.lastBackup=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}))
 $('#restore').onchange=async e=>{try{const x=JSON.parse(await e.target.files[0].text());if(!x.profile?.nama||!Object.keys(db).every(k=>k==='profile'||Array.isArray(x[k])))throw Error('Cadangan tidak lengkap.');if(confirm('Ganti konten saat ini dengan cadangan ini?')){db=x;save()}}catch(e){say(e)}}
 }else if(tab==='messages'){
 el.innerHTML=info.messages.map(m=>'<article class="card"><strong>'+esc(m.nama)+' • '+esc(m.kontak)+'</strong><p>'+esc(m.pesan)+'</p><small>'+esc(m.created_at)+'</small> <button class="btn btn-outline" data-read="'+m.id+'">'+(m.read?'Sudah dibaca':'Tandai dibaca')+'</button> <button class="btn" data-delete="'+m.id+'">Hapus</button></article>').join('')||'Belum ada pesan.'
 el.querySelectorAll('button').forEach(b=>b.onclick=async()=>{const remove=!!b.dataset.delete;if(remove&&!confirm('Hapus pesan?'))return;info=await api('inbox',{id:b.dataset.read||b.dataset.delete,remove});show()})
 }else if(tab==='visibility'){
 const captions={photo:'Foto profil',status:'Status kerja',stats:'Statistik',social:'Tautan kontak',about:'Tentang',skills:'Keahlian',experience:'Pengalaman',education:'Pendidikan',projects:'Portofolio',certificates:'Sertifikat',gallery:'Galeri',documents:'Dokumen',cv:'Tombol CV',blog:'Blog',contact:'Kontak',achievements:'Pencapaian',testimonials:'Testimoni',faq:'Tanya jawab',terminal:'Info cepat'}
 const keys='photo status stats social about skills experience education projects certificates gallery documents cv blog contact achievements testimonials faq terminal'.split(' ')
 el.innerHTML='<div class="grid-3">'+keys.map(k=>'<label class="card"><input type="checkbox" data-key="'+k+'" '+(db.profile.visibility[k]===false?'':'checked')+'> '+(captions[k]||k)+'</label>').join('')+'</div><br><button id="save" class="btn btn-primary">Simpan pengaturan</button>'
 $('#save').onclick=()=>{const v={};el.querySelectorAll('input').forEach(i=>v[i.dataset.key]=i.checked);db.profile.visibility=v;save()}
 }else if(tab==='pdf'){
 el.innerHTML='<section class="card"><div class="eyebrow">CV yang digunakan</div><h2>'+(info.customCV?'PDF unggahan · 1 halaman':'CV otomatis')+'</h2><p>'+(info.customCV?'PDF unggahan aktif sampai Anda menyimpan perubahan konten. Setelah itu CV otomatis kembali aktif.':'CV mengikuti profil dan pengalaman yang Anda sertakan di PDF.')+'</p><a class="btn btn-outline btn-sm" href="https://zyraa-id-admin.ibnuandrianoofficial.workers.dev/CV-Zyraa.pdf?v='+Date.now()+'" target="_blank" rel="noopener">Lihat CV aktif</a><hr style="margin:24px 0;opacity:.2"><h3>Unggah CV baru</h3><p>PDF satu halaman hingga 5 MB. Unggahan menggantikan CV sampai konten disimpan kembali. Tautan dan formulir unggahan dinonaktifkan. Gunakan dokumen yang aman dibagikan kepada publik. PDF langsung diperbarui setelah Anda menyimpan.</p><form><input class="form-control" style="margin:16px 0;max-width:100%" type="file" accept=".pdf,application/pdf" required><button class="btn btn-primary">Gunakan PDF ini</button></form>'+(info.customCV?'<button id="autoCV" class="btn btn-outline" style="margin-top:16px">Gunakan CV otomatis</button>':'')+'<p role="status"></p></section>'
 const form=el.querySelector('form'), status=el.querySelector('[role=status]')
 async function applyCV(custom){
  if(!confirm('Ganti CV aktif? Simpan salinan PDF lama terlebih dahulu bila masih diperlukan.'))return
  const buttons=el.querySelectorAll('button');buttons.forEach(b=>b.disabled=true)
  try{
   let pdf
   if(custom){
    const f=form.querySelector('input').files[0]
    if(!f||!f.name.toLowerCase().endsWith('.pdf')||f.size>5242880)throw Error('Pilih PDF satu halaman hingga 5 MB. Unggahan menggantikan CV sampai konten disimpan kembali. Tautan dan formulir unggahan dinonaktifkan.')
    pdf=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=()=>reject(Error('File tidak terbaca.'));r.readAsDataURL(f)})
   }
   info.customCV=(await api(custom?'uploadCV':'autoCV',{pdf})).customCV
   show();say('CV online berhasil diperbarui.')
  }catch(e){status.textContent=e.message}finally{buttons.forEach(b=>b.disabled=false)}
 }
 form.onsubmit=e=>{e.preventDefault();applyCV(true)}
 if(info.customCV)el.querySelector('#autoCV').onclick=()=>applyCV(false)

 }else if(tab==='account'){
 el.innerHTML='<form class="card account-form"><h3>Akun admin</h3><p>Alamat ini digunakan untuk masuk dan memulihkan akun. Email kontak di portofolio dikelola terpisah.</p><label>Email admin<input type="email" class="form-control" name="user" required autocomplete="username" value="'+esc(info.user)+'"></label><label>Kata sandi saat ini<input type="password" name="current" class="form-control" required autocomplete="current-password"></label><div id="newEmail" hidden><button type="button" class="btn btn-outline btn-sm">Kirim OTP ke email baru</button><label>OTP dari email baru<input class="form-control" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" pattern="[0-9]{8}"></label></div><output aria-live="polite"></output><label>Kata sandi baru<input class="form-control" name="pass" type="password" minlength="10" maxlength="72" autocomplete="new-password"></label><button class="btn btn-primary">Simpan akun</button></form>'
 const form=el.querySelector('form'),em=form.elements.user,otp=form.elements.code,group=$('#newEmail')
 em.readOnly=!mailAvailable
 function updateEmail(){
  const changed=em.value.trim().toLowerCase()!==info.user.toLowerCase()
  group.hidden=!changed;otp.disabled=!changed;otp.required=changed
  form.elements.pass.required=!changed;form.elements.pass.placeholder=changed?'Kosongkan jika tetap memakai sandi saat ini':'Minimal 10 karakter'
 }
 em.oninput=()=>{otp.value='';updateEmail()};updateEmail()
 group.querySelector('button').onclick=e=>requestEmail(e.currentTarget,'sendChange',form)
 form.onsubmit=async e=>{e.preventDefault();updateEmail();if(!form.reportValidity())return
 try{await api('account',Object.fromEntries(new FormData(form)));await enter();say('Akun diperbarui.')}catch(e){say(e)}}
 }else if(tab==='profile'){editor(db.profile);profilePortrait(el,db)}
 else{
 const arr=db[tab]||db.profile[tab]
 el.innerHTML='<button class="btn btn-primary" id="add">+ Tambah '+(tab==='experience'?'pekerjaan':'item')+'</button><br><br>'
 if(tab==='experience')el.insertAdjacentHTML('afterbegin','<article class="card notice"><strong>CV otomatis</strong><p>Setiap perubahan yang disimpan akan memperbarui PDF. Pekerjaan baru hanya masuk ke CV, kecuali Anda memilih untuk menampilkannya di situs. Siapa pun yang membuka PDF dapat membacanya.</p></article>')
 $('#add').onclick=()=>editor({},arr)
 arr.forEach((o,i)=>{
 const row=document.createElement('article');row.className='card';row.innerHTML='<h3>'+esc(o.nama||o.institusi||o.posisi||o.judul||o.q)+'</h3><p>'+esc([o.instansi,o.periode].filter(Boolean).join(' • '))+'</p>'
 if(tab==='experience')row.insertAdjacentHTML('beforeend','<p>' + ((o.in_cv??(o.visible!==false))?'Masuk CV':'Tidak masuk CV')+' · '+(o.visible===false?'Tidak di situs':'Tampil di situs')+'</p>')
 for(const [label,fn] of [['Edit',()=>editor(o,arr)],['↑',()=>{if(i){arr.splice(i,1);arr.splice(i-1,0,o);save()}}],[o.visible===false?'Tampilkan di situs':'Sembunyikan dari situs',()=>{if(tab==='experience')o.in_cv??=o.visible!==false;o.visible=o.visible===false;save()}],['Hapus',()=>{if(confirm('Hapus item ini?')){arr.splice(i,1);save()}}]]){
 const b=document.createElement('button');b.className='btn btn-outline btn-sm';b.textContent=label;b.onclick=fn;row.append(b)}
 el.append(row)})
 }
}
function editor(o,arr){
 const keys=schemas[tab].split(' ')
 el.innerHTML='<form class="card">'+keys.map((k,i)=>{
 const list=areas.includes(k),file=['file_url','pdf','avatar'].includes(k),v=esc(list?(o[k]||[]).join('\n'):o[k])
 return '<label class="form-group">'+esc(labels[k]||k)+(list?' (satu per baris)':'')+(file?'<input type="file" name="'+k+'" accept="'+(k==='avatar'||tab==='gallery'?'image/jpeg,image/png,image/webp':k==='pdf'?'application/pdf':'application/pdf,image/jpeg,image/png,image/webp')+'">'+(o[k]?'Berkas tersedia. Kosongkan untuk mempertahankan.':'') : k==='featured'?'<input name="featured" type="checkbox" '+(o.featured?'checked':'')+'>':'<textarea class="form-control" name="'+k+'" rows="'+(list||v.length>80?4:1)+'" '+(i===0?'required':'')+'>'+v+'</textarea>')+'</label>'
 }).join('')+'<button class="btn btn-primary">Simpan</button> <button type="button" class="btn btn-outline" id="cancel">Batal</button></form>'
 if(tab==='experience'){
  const site=arr.includes(o)&&o.visible!==false
  const pdf=o.in_cv??(!arr.includes(o)||site)
  el.querySelector('form').insertAdjacentHTML('afterbegin',`<fieldset><legend>Publikasi pekerjaan</legend><label><input type="checkbox" name="in_cv" ${pdf?'checked':''}> Sertakan di PDF CV</label><label><input type="checkbox" name="visible" ${site?'checked':''}> Tampilkan di situs</label><p>PDF bisa dibuka pengunjung melalui tombol CV.</p></fieldset>`)
 }
 $('#cancel').onclick=show
 el.querySelector('form').onsubmit=async e=>{e.preventDefault();try{
 const fd=new FormData(e.target),x={...o}
 for(const k of keys){
 let val=fd.get(k)
 if(val instanceof File){
 if(!val.size)continue
 if(val.size>2000000||!['image/jpeg','image/png','image/webp','application/pdf'].includes(val.type))throw Error('Gunakan JPG, PNG, WebP atau PDF hingga 2 MB.')
 val=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(val)})
 }else if(k==='featured')val=!!val
 else if(areas.includes(k))val=val.split('\n').map(x=>x.trim()).filter(Boolean)
 else if(['demo_url','repo_url','linkedin','github'].includes(k)&&val&&!/^(https:\/\/|demo\.html#)/.test(val))throw Error('Gunakan tautan HTTPS.')
 x[k]=val
 }
 if(tab==='experience'&&(!x.instansi||!x.periode))throw Error('Isi perusahaan dan periode kerja.');if(tab==='services'&&(!x.harga||!Number.isFinite(+x.harga)||+x.harga<0))throw Error('Isi harga dalam angka.')
 if(tab==='experience'){x.in_cv=fd.has('in_cv');x.visible=fd.has('visible')}
 if(tab==='experience'&&!x.kategori)x.kategori='Kerja'
 if(arr&&!arr.includes(o)){x.id=Date.now();tab==='experience'?arr.unshift(x):arr.push(x)}else Object.assign(o,x)
 await save()
 }catch(e){say(e)}}
}
boot()

const recovery=document.getElementById('resetBox')
recovery.querySelector('form').onsubmit=async e=>{
 e.preventDefault()
 const f=e.target, data=Object.fromEntries(new FormData(f)),msg=f.querySelector('output')
 if(data.pass!==data.again){msg.textContent='Kata sandi tidak sama.';return}
 try{
  await api('reset',{user:data.user,pass:data.pass,code:data.code})
  f.reset()
  $('#adminLoginForm').reset()
  $('#loginUser').value=data.user
  msg.textContent='Kata sandi diperbarui. Silakan masuk dengan kata sandi baru.'
  recovery.open=false;$('#loginPass').focus();say('Kata sandi diperbarui. Masuk dengan sandi baru.')
 }catch(err){msg.textContent=err.message}
}


window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})


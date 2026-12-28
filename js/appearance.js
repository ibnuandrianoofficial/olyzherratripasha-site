(()=>{
const pages={index:'Beranda',about:'Tentang',skills:'Keahlian',portfolio:'Portofolio',experience:'Pengalaman',education:'Pendidikan',certifications:'Sertifikasi',blog:'Blog',contact:'Kontak',demo:'Demo'}
const common=['Beranda','Tentang','Keahlian','Pengalaman','Portofolio','Kontak','Lainnya','Pendidikan','Sertifikasi','Blog','CV','Admin','Email Resmi','Kirim pesan','Galeri','Dokumen','Info cepat','Simulasi','Proyek','Lihat detail','Semua','Cari','Simpan','Belum ada sertifikat yang dipublikasikan.']
const getPage=()=>location.pathname.split('/').pop().split('.')[0]||'index'
function scan(doc,cb){
 const w=doc.createTreeWalker(doc.body,NodeFilter.SHOW_TEXT)
 while(w.nextNode()){
 const n=w.currentNode,t=n.data.trim()
 if(!t||!/[A-Za-z]/.test(t)||n.parentElement.closest('script,style,svg,noscript,#heroHeadline,#heroStatus,#heroSummary,#heroCampus,#heroProdi,#heroAvailability,.brand-mark,.brand-text,.endbar strong,textarea'))continue
 cb(t,v=>{n.data=n.data.replace(t,()=>v)})
 }
 for(const e of doc.querySelectorAll('[placeholder]'))cb(e.placeholder,v=>e.placeholder=v)
 cb(doc.title,v=>doc.title=v)
}
const options={kicker:'Label di atas nama',study:'Pendidikan pada beranda',caption:'Keterangan foto',shortcuts:'Pintasan',more:'Informasi lainnya',buttons:'Tombol utama',search:'Pencarian',track:'Daftar keahlian bergerak',email:'Email',github:'GitHub',linkedin:'LinkedIn',cvAddress:'Lokasi di CV',cvPhone:'Telepon di CV'}
const selectors={kicker:'.kicker',study:'.study',caption:'.frame small',shortcuts:'.shortcuts',more:'.more-info',buttons:'.hero-actions',search:'#globalSearchBtn',track:'#track,.skills-track,.marquee',email:'a[href^="mailto:"]'}
window.applyAppearance=function(db){
 const p=db.profile,design=p.design||{},v=design.show||{},labels=design.labels||{},page=getPage(),vis=p.visibility
 for(const [k,s] of Object.entries(selectors))if(v[k]===false)document.querySelectorAll(s).forEach(e=>e.classList.add('hidden'))
 if(v.track===false)document.querySelector('#track')?.parentElement.classList.add('hidden');if(design.brand)document.querySelectorAll('.brand-text strong,.endbar strong').forEach(e=>e.textContent=design.brand)
 if(!design.mark&&p.inisial)document.querySelectorAll('.brand-mark').forEach(e=>e.textContent=p.inisial);if(design.mark)document.querySelectorAll('.brand-mark').forEach(e=>e.textContent=design.mark)
 if(design.background&&/^#[a-f0-9]{6}$/i.test(design.background))document.querySelectorAll('.frame').forEach(e=>e.style.background=design.background)
 if(design.accent&&/^#[a-f0-9]{6}$/i.test(design.accent))for(const k of ['--accent','--accent-hi','--primary'])document.documentElement.style.setProperty(k,design.accent)
 if(design.fontScale)document.querySelector('main')?.style.setProperty('font-size',Math.max(90,Math.min(120,Number(design.fontScale)))+'%')
 for(const k of ['github','linkedin']){
 if(!p[k]||v[k]===false||vis.contact===false||!/^https:\/\//.test(p[k]))continue
 const root=document.querySelector('#contactCardsCol')
 if(root&&!Array.from(root.querySelectorAll('a')).some(a=>a.href===p[k])){
 const link=document.createElement('a');link.href=p[k];link.className='card';link.target='_blank';link.rel='noopener noreferrer'
 const b=document.createElement('strong');b.textContent=k==='github'?'GitHub':'LinkedIn'
 const text=document.createElement('p');text.textContent=p[k].replace(/^https:\/\/(www\.)?/,'');link.append(b,text);root.append(link)}
 }
 if(vis.contact===false)document.querySelectorAll('#heroSocialLinks,a[href^="mailto:"],a[href*="wa.me/"]').forEach(e=>e.remove())
 if(vis.education===false)document.querySelectorAll('.study').forEach(e=>e.remove())
 if(vis.projects===false&&page==='demo')document.querySelector('main').textContent='Bagian ini sedang disembunyikan.'
 if(vis.search===false||v.search===false)document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')e.stopImmediatePropagation()},true)
 scan(document,(t,set)=>{const l=labels[page]?.[t]??labels.common?.[t];if(typeof l==='string'&&l)set(l)})
}
window.editAppearance=function(host,p,commit){
 const draft=structuredClone(p.design||{});draft.labels??={};draft.show??={}
 const field=(box,name,value,fn,type='text')=>{
 const label=document.createElement('label');label.className='form-group';label.textContent=name
 const input=document.createElement(type==='textarea'?'textarea':'input')
 if(type!=='textarea')input.type=type
 if(type==='checkbox'){input.checked=value;label.prepend(input);input.style.marginRight='10px'}
 else{input.className='form-control';input.value=value||'';input.maxLength=600;label.append(input)}
 input.oninput=()=>fn(type==='checkbox'?input.checked:input.value.trim());box.append(label);return input}
 host.innerHTML='<form class="card design-form"><h3>Identitas situs</h3><p>Kosongkan isian untuk kembali ke tampilan awal.</p><div class="grid-2" id="branding"></div><details><summary>Tampilkan atau sembunyikan</summary><div id="switches" class="grid-2"></div></details><hr><h3>Teks halaman</h3><p>Pilih halaman lalu ganti judul, keterangan, atau teks tombol. Untuk mengubah isi profil dan daftar, gunakan menu masing-masing.</p><select class="form-control" aria-label="Pilih halaman"></select><div id="texts"></div><div class="design-actions"><button class="btn btn-primary">Simpan tampilan</button> <button type="button" class="btn btn-outline">Batalkan</button></div></form>'
 const form=host.querySelector('form'),box=form.querySelector('#branding'),select=form.querySelector('select'),list=form.querySelector('#texts')
 const room=field(box,'Nama ruang admin',draft.room,val=>draft.room=val)
 room.placeholder=document.body.dataset.roomDefault;room.maxLength=40;room.autocomplete='off'
 const hide=field(box,'Sembunyikan nama ruang',draft.hideRoom===true,v=>{draft.hideRoom=v;room.disabled=v},'checkbox')
 room.disabled=hide.checked
  for(const [k,t] of Object.entries({brand:'Nama di menu dan bagian bawah',mark:'Inisial logo',background:'Latar foto',accent:'Warna aksen'})){
 const input=field(box,t,draft[k],v=>draft[k]=v)
 if(k==='brand'||k==='mark'){input.placeholder=k==='mark'?p.inisial:p.nama;input.maxLength=k==='mark'?3:32}
 else{input.placeholder='#D99B63';input.pattern='#[a-fA-F0-9]{6}';const picker=document.createElement('input');picker.type='color';picker.value=draft[k]||(k==='background'?'#34393d':'#f4ad72');picker.oninput=()=>{input.value=picker.value;input.oninput()};input.after(picker)}
 }
 for(const [k,t] of Object.entries(options))if(k!=='cvPhone'||location.hostname.startsWith('oly'))field(form.querySelector('#switches'),t,draft.show[k]!==false,val=>draft.show[k]=val,'checkbox')
 for(const [k,t] of Object.entries({common:'Menu dan label umum',...pages}))select.add(new Option(t,k))
 select.onchange=async()=>{
 const key=select.value;let words=new Set(common)
 if(key!=='common'){
 list.textContent='Memuat…'
 try{const r=await fetch(key+'.html',{cache:'no-store'});if(!r.ok)throw Error()
 const doc=new DOMParser().parseFromString(await r.text(),'text/html');words=new Set();scan(doc,t=>words.add(t))}catch{list.textContent='Halaman belum dapat dimuat. Coba lagi.';return}}
 if(select.value!==key)return
 list.replaceChildren();const map=draft.labels[key]??={}
 for(const t of words){const f=field(list,t,map[t],v=>{if(v)map[t]=v;else delete map[t]},t.length>60?'textarea':'text');f.placeholder=t}
 }
 select.onchange()
 form.onsubmit=async e=>{e.preventDefault();p.design=draft;await commit()}
 form.querySelector('[type=button]').onclick=()=>window.editAppearance(host,p,commit)
}
})()


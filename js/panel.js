(()=>{
const find=s=>document.querySelector(s)
const panel=find('#panel'),toggle=find('#panelToggle'),shade=find('.veil'),mode=find('#modeAdmin'),narrow=matchMedia('(max-width:960px)')
function setTheme(next){
 document.documentElement.dataset.theme=next
 mode.innerHTML='<i class="fa-solid fa-'+(next==='dark'?'sun':'moon')+'"></i>'
 mode.setAttribute('aria-label',next==='dark'?'Aktifkan tema terang':'Aktifkan tema gelap')
}
setTheme(localStorage.getItem(THEME_KEY)||'dark')
mode.onclick=()=>{let next=document.documentElement.dataset.theme==='dark'?'light':'dark';setTheme(next);localStorage.setItem(THEME_KEY,next)}
function menu(open){
 panel.classList.toggle('shown',open)
 toggle.setAttribute('aria-expanded',open)
 panel.inert=narrow.matches&&!open
 find('.admin-main').inert=open
 shade.hidden=!open
 document.body.classList.toggle('drawer',open)
 if(open)find('#closePanel').focus()
 else if(panel.contains(document.activeElement))toggle.focus()
}
toggle.onclick=()=>menu(true)
shade.onclick=find('#closePanel').onclick=()=>menu(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
narrow.addEventListener('change',()=>menu(false))
menu(false)
const nav=panel.querySelector('nav')
const peek=find('#peek')
 peek.onclick=()=>{const input=find('#loginPass'),see=input.type==='password';input.type=see?'text':'password';peek.setAttribute('aria-pressed',String(see));peek.setAttribute('aria-label',see?'Sembunyikan kata sandi':'Tampilkan kata sandi')}
 const sections={"Utama": ["overview", "messages", "profile", "pdf", "experience", "projects", "orders"], "Konten lainnya": ["education", "skills", "gallery", "documents", "certificates", "blog", "faq", "achievements", "testimonials"], "Studio": ["services"], "Pengaturan": ["design", "visibility", "account"]}
for(const [label,keys] of Object.entries(sections)){
 let box=nav
 if(label!=='Utama'){
 box=document.createElement('details')
 const tag=document.createElement('summary');tag.textContent=label;box.append(tag);nav.append(box)
 }
 for(const k of keys){
 const b=nav.querySelector('[data-tab="'+k+'"]')
 if(!b.querySelector('i'))b.insertAdjacentHTML('afterbegin','<i class="fa-solid fa-'+({design:'eye',orders:'book',services:'layer-group',gallery:'eye',documents:'file-lines',faq:'book',achievements:'trophy',testimonials:'people-group',account:'user'}[k]||'book')+'"></i>')
 box.append(b)
 }
}
nav.onclick=e=>{if(e.target.closest('[data-tab]')){menu(false);window.scrollTo(0,0)}}
})()


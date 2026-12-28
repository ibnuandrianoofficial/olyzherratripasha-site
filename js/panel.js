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
const sections={Ringkasan:['overview','messages'],Studio:['orders','services'],Portofolio:['profile','pdf','experience','education','skills','projects','gallery','documents','certificates','blog','faq','achievements','testimonials'],Pengaturan:['visibility','account']}
for(const [label,keys] of Object.entries(sections)){
 const tag=document.createElement('small');tag.textContent=label;nav.append(tag)
 for(const k of keys){
 const b=nav.querySelector('[data-tab="'+k+'"]')
 if(!b.querySelector('i'))b.insertAdjacentHTML('afterbegin','<i class="fa-solid fa-'+({orders:'book',services:'layer-group',gallery:'eye',documents:'file-lines',faq:'book',achievements:'trophy',testimonials:'people-group',account:'user'}[k]||'book')+'"></i>')
 nav.append(b)
 }
}
nav.onclick=e=>{if(e.target.closest('[data-tab]')){menu(false);window.scrollTo(0,0)}}
})()


function positionPortrait(img,p){
 img.style.objectPosition=(p.x??50)+'% '+(p.y??36)+'%'
 img.style.transformOrigin=img.style.objectPosition
 img.style.transform='scale('+((p.zoom??100)/100)+')'
}
function portraitTools(root,p,onSave){
 const controls=document.createElement('div')
 controls.className='photo-tools'
 controls.innerHTML='<div class="photo-actions"><button data-change>Ganti</button><button data-edit>Ubah</button><button data-hide></button><button data-remove>Hapus</button></div><input type="file" accept="image/jpeg,image/png,image/webp" hidden><div class="crop" hidden><label>Perbesar<input type="range" min="100" max="220" data-pos="zoom"></label><label>Horizontal<input type="range" min="0" max="100" data-pos="x"></label><label>Vertikal<input type="range" min="0" max="100" data-pos="y"></label><button data-apply>Simpan posisi</button> <button data-cancel>Batal</button></div><small aria-live="polite"></small>'
 root.append(controls)
 const $=sel=>controls.querySelector(sel),input=$('[type=file]'),img=root.querySelector('img'),frame=root.querySelector('.frame')
 let state={avatar:p.avatar||'',visible:p.visibility.photo!==false,zoom:p.zoom??100,x:p.x??50,y:p.y??36}
 function paint(){
  root.classList.remove('hidden')
  frame.classList.toggle('empty',!state.avatar)
  frame.classList.toggle('private',!!state.avatar&&!state.visible)
  if(state.avatar){img.src=['oly.jpg','ibnu.png'].includes(state.avatar)?BASE+'foto?v='+revision:state.avatar;img.classList.toggle('original-portrait',state.avatar==='oly.jpg')}
  else img.removeAttribute('src')
  positionPortrait(img,state)
  $('[data-change]').textContent=state.avatar?'Ganti':'Tambah foto'
  $('[data-hide]').textContent=state.visible?'Sembunyikan':'Tampilkan'
  for(const k of ['edit','remove','hide'])$('[data-'+k+']').hidden=!state.avatar
  $('.crop').hidden=true
 }
 async function commit(next){
  const buttons=[...controls.querySelectorAll('button')]
  buttons.forEach(b=>b.disabled=true)
  try{
   $('small').textContent='Menyimpan…'
   await onSave(next)
   state=next;paint()
   $('small').textContent='Foto diperbarui.'
  }catch(e){paint();$('small').textContent=e.message}
  finally{buttons.forEach(b=>b.disabled=false)}
 }
 $('[data-change]').onclick=()=>input.click()
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return
  input.value=''
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>2000000){$('small').textContent='Pilih JPG, PNG, atau WebP hingga 2 MB.';return}
  const reader=new FileReader()
  reader.onload=async()=>{const test=new Image();test.src=reader.result
   try{await test.decode();await commit({...state,avatar:test.src,visible:!state.avatar||state.visible,zoom:100,x:50,y:36})}catch{$('small').textContent='Foto tidak dapat dibuka.'}}
  reader.readAsDataURL(file)
 }
 $('[data-hide]').onclick=()=>commit({...state,visible:!state.visible})
 $('[data-remove]').onclick=()=>{if(confirm('Hapus foto dari profil Zyraa?'))commit({...state,avatar:'',visible:false})}
 $('[data-edit]').onclick=()=>{
  const draft={...state}
  $('.crop').hidden=false
  controls.querySelectorAll('[data-pos]').forEach(r=>{const k=r.dataset.pos;r.value=draft[k];r.oninput=()=>{draft[k]=Number(r.value);positionPortrait(img,draft)}})
  $('[data-apply]').onclick=()=>commit(draft)
 }
 $('[data-cancel]').onclick=paint
 paint()
}
async function homePortrait(d){
 const root=document.querySelector('.portrait'),img=document.getElementById('heroAvatar')
 if(!root)return
 positionPortrait(img,d.profile)
 window.addEventListener('focus',async()=>{try{if(!!(await api('state')).ok!==!!CareerStorage.admin)location.reload()}catch{}})
 if(!CareerStorage.admin)return
 try{
  const info=await api('read')
  const current=info.site||structuredClone(OLY)
  portraitTools(root,current.profile,async photo=>{await api('photo',{site:current,photo})})
 }catch{}
}
function profilePortrait(host,site){
 const root=document.createElement('article')
 root.className='card studio-photo'
 root.innerHTML='<h3>Foto profil</h3><div class="frame"><img alt="Foto profil Zyraa"></div>'
 host.prepend(root)
 portraitTools(root,site.profile,async photo=>{
  await api('photo',{site,photo})
  const {visible,...values}=photo
  Object.assign(site.profile,values)
  site.profile.visibility.photo=visible
 })
}

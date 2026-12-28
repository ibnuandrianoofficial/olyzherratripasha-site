function studio(root,services,orders,persist,demo){
const money=n=>Number(n).toLocaleString('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0})
const safe=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const now=new Date(),today=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
const stages=['Diterima','Diproses','Siap diambil','Selesai']
root.innerHTML=`<div class="card"><h2>${demo?'Simulasi administrasi studio':'Pesanan studio'}</h2><p>${demo?'Gunakan data fiktif. Harga hanya contoh. Perubahan hilang saat halaman dimuat ulang.':'Data pesanan hanya disimpan di server lokal. Kelola jenis dan tarif melalui menu Layanan.'}</p><br><form id="booking"><div class="grid-3">
<label>Tanggal<input name="date" class="form-control" type="date" required value="${today}"></label>
<label>Nama atau kode pelanggan<input class="form-control" name="customer" maxlength="80" required placeholder="Contoh A01"></label>
<label>Layanan<select name="service" class="form-control">${services.map(x=>'<option>'+safe(x.nama)+'</option>').join('')}<option>Lainnya</option></select></label>
<label>Keterangan layanan<input class="form-control" name="detail" placeholder="Ukuran, latar, atau layanan lain"></label>
<label>Jumlah<input class="form-control" name="qty" required type="number" min="1" value="1"></label>
<label>Harga satuan (Rp)<input class="form-control" name="price" min="0" required type="number" value="${Number(services[0]?.harga||0)}"></label>
<label>Sudah dibayar (Rp)<input class="form-control" name="paid" required type="number" min="0" value="0"></label>
<label>Status<select name="status" class="form-control">${stages.map(x=>'<option>'+x+'</option>').join('')}</select></label>
<label>Target selesai<input class="form-control" type="date" name="due"></label></div>
<br><p id="calc"></p><br><button class="btn btn-primary">Simpan pesanan</button> <button class="btn btn-outline" type="reset">Batal</button></form></div>
<br><h2>Rekap pesanan</h2><p>Ringkasan berdasarkan tanggal pesanan dan filter aktif.</p><div class="grid-3"><input type="date" aria-label="Tanggal pesanan" class="form-control" id="dateFilter" value="${today}"><input type="search" id="findOrder" class="form-control" placeholder="Cari kode, layanan, atau status"><button class="btn btn-outline" id="csv">Unduh CSV</button></div><br><div id="totals" class="grid-3"></div><br><div id="records"></div>`
const q=s=>root.querySelector(s),form=q('#booking'),f=form.elements
let id=null,shown=[]
if(demo)orders=[{id:1,date:today,customer:'Contoh A01',service:services[0]?.nama||'Pasfoto',qty:2,price:25000,paid:50000,status:'Selesai',detail:'Latar merah',due:today},{id:2,date:today,customer:'Contoh B02',service:'Foto keluarga',qty:1,price:150000,paid:50000,status:'Diproses',detail:'',due:''}]
function calc(){
 const total=f.qty.value*f.price.value;f.paid.max=total;f.due.min=f.date.value
 q('#calc').textContent='Total '+money(total)+' • Sisa '+money(total-f.paid.value)
}
form.oninput=calc;f.service.onchange=()=>{f.price.value=services[f.service.selectedIndex]?.harga||0;calc()}
form.onreset=()=>{id=null;setTimeout(calc)}
async function commit(next){
 try{await persist(next);orders=next;form.reset();render()}catch(e){alert(e.message)}
}
form.onsubmit=e=>{e.preventDefault();const row={...Object.fromEntries(new FormData(form)),id:id??Date.now()};q('#dateFilter').value=row.date;q('#findOrder').value='';commit([row,...orders.filter(x=>x.id!==id)])}
function render(){
 shown=orders.filter(x=>(!q('#dateFilter').value||q('#dateFilter').value===x.date)&&Object.values(x).join(' ').toLowerCase().includes(q('#findOrder').value.toLowerCase()))
 const sum=shown.reduce((a,x)=>a+x.qty*x.price,0),paid=shown.reduce((a,x)=>a+Number(x.paid),0)
 q('#totals').innerHTML=[['Total ('+shown.length+' pesanan)',sum],['Dibayar',paid],['Sisa tagihan',sum-paid]].map(([k,v])=>'<article class="card">'+k+'<h3>'+money(v)+'</h3></article>').join('')
 q('#records').innerHTML=shown.map((x,i)=>`<article class="card"><span class="badge">${safe(x.status)}</span> ${safe(x.date)}<h3>${safe(x.customer)} · ${safe(x.service)} × ${safe(x.qty)}</h3><p>${safe(x.detail)} ${x.due?' • Target '+safe(x.due):''}</p><p>${money(x.qty*x.price)} • ${x.qty*x.price==x.paid?'Lunas':'Sisa '+money(x.qty*x.price-x.paid)}</p><button class="btn btn-outline btn-sm" data-edit="${i}">Edit / Bayar</button> <button class="btn btn-ghost btn-sm" data-del="${i}">Hapus</button></article>`).join('')||'<p>Belum ada pesanan untuk filter ini.</p>'
}
q('#records').onclick=e=>{
 const b=e.target.dataset,x=shown[b.edit??b.del];if(!x)return
 if(b.edit!==undefined){id=x.id;if(![...f.service.options].some(o=>o.value===x.service))f.service.add(new Option(x.service));for(const k in x)if(k!=='id')f[k].value=x[k];calc();form.scrollIntoView({block:'center'})}
 else if(confirm('Hapus pesanan ini?'))commit(orders.filter(o=>o.id!==x.id))
}
q('#csv').onclick=()=>{
 const rows=[['Tanggal','Pelanggan','Layanan','Detail','Jumlah','Harga','Total','Bayar','Sisa','Status','Target'],...shown.map(x=>[x.date,x.customer,x.service,x.detail,x.qty,x.price,x.qty*x.price,x.paid,x.qty*x.price-x.paid,x.status,x.due])]
 const csv=rows.map(row=>row.map(x=>'"'+String(x).replace(/^([\s=+@-])/,"'$1").replaceAll('"','""')+'"').join(';')).join('\r\n')
 const a=document.createElement('a');a.download='Rekap-Studio.csv';a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)
}
q('#findOrder').oninput=render;q('#dateFilter').onchange=render;calc();render()
}
if(document.body.dataset.page==='demo')CareerStorage.init().then(db=>{
const root=document.querySelector('#sample')
if(location.hash==='#3'){
 root.innerHTML='<h1>Pratinjau foto</h1><br><div class="grid-2"><img width="280" style="max-width:100%" alt="Foto profil" ><form class="card"><label>Kecerahan <input type="range" min="40" max="160" value="100"></label><br><label>Kontras <input type="range" min="40" max="160" value="100"></label><br><button class="btn btn-outline" type="reset">Atur ulang</button></form></div>'
 const pic=root.querySelector('img');if(db.profile.avatar){pic.src=db.profile.avatar}else{pic.remove();root.innerHTML='<p>Foto profil tidak dipublikasikan.</p>';return}const f=root.querySelector('form');function paint(){root.querySelector('img').style.filter='brightness('+f.elements[0].value+'%) contrast('+f.elements[1].value+'%)'}f.oninput=paint;f.onreset=()=>setTimeout(paint)
}else{studio(root,db.services.length?db.services:[{nama:'Pasfoto',harga:25000},{nama:'Cetak foto',harga:10000}],[],async()=>{},true);if(location.hash==='#1')document.querySelector('#totals').scrollIntoView({block:'center'})}
})



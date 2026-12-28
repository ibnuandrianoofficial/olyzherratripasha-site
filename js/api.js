const BASE='https://zyraa-id-admin.ibnuandrianoofficial.workers.dev/'
let token=sessionStorage.getItem('session')||''
function displayProfile(d){
 const p=d.profile; p.visibility={...p.visibility}
 if(/^Oly( Zherra Tripasha)?$/i.test(p.nama))p.nama='Zyraa'
 p.ringkasan=p.ringkasan.replace(/^Saya Oly,/,'Saya Zyraa,')
 for(const x of p.faq||[])x.q=x.q.replace(/\bOly\b/g,'Zyraa')
 for(const r of d.blog||[])if(r.tanggal==='Catatan Oly')r.tanggal='Catatan Zyraa'
 return d
}
const THEME_KEY='oly-mode';
let revision=0,orderRev=0
async function api(action,fields={}){
 if(action==='save'||action==='autoCV')fields.pdf=await resume(fields.site||db)
 if(action==='uploadCV')fields.pdf=await resume(db,fields.pdf)
 const r=await fetch(BASE+'api',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({action,...fields,revision,orderRev}),cache:'no-store'})
 if(r.status===401){sessionStorage.removeItem('session');location.reload();throw Error('Silakan masuk kembali.')}
 const data=await r.json()
 if(!r.ok)throw Error(data.error||'Gagal menyimpan. Coba lagi.')
 if(action!=='inbox'&&data.revision)revision=data.revision
 if(action!=='inbox'&&data.orderRev!==undefined)orderRev=data.orderRev
 if(data.token){token=data.token;sessionStorage.setItem('session',token)}
 if(action==='logout'||action==='reset'){sessionStorage.removeItem('session');token=''}
 return data
}

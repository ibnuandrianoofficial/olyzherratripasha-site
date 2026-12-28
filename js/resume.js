async function resume(s,source){
 const {PDFDocument,StandardFonts,rgb,PDFName}=PDFLib
 const doc=await PDFDocument.create()
 if(source){
 const pdf=await PDFDocument.load(source)
 if(pdf.getPageCount()!==1)throw Error('Unggah PDF satu halaman.')
 const [pg]=await doc.copyPages(pdf,[0]);pg.node.delete(PDFName.of('Annots'));pg.node.delete(PDFName.of('AA'));doc.addPage(pg)
 }else{
 const pg=doc.addPage([595.28,841.89]),reg=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold)
 const p=s.profile,v={...p.visibility,...p.design?.show},ib=location.hostname.startsWith('ibnu'),rows=[]
 const clean=t=>String(t||'').replace(/\s+/g,' ').trim().replace(/[^\x20-\x7E\u00A0-\u00FF–—‘’“”•…]/gu,' ')
 const row=(t,b=false,size=1,gap=0,color=false)=>{if(t)rows.push({t:clean(t),font:b?bold:reg,size,gap,color})}
 const title=t=>row(t.toUpperCase(),true,1.08,.72,true)
 const join=a=>a.filter(Boolean).join('  |  ')
 row(p.cv_name||p.nama,true,2.05,0,true)
 row(p.status,true,1.13,.1)
 row(join([v.email!==false&&p.email,!ib&&v.cvPhone!==false&&p.whatsapp,v.cvAddress!==false&&(ib?'Kabupaten Tangerang':p.lokasi)]),false,.96,.2)
 row(join([location.hostname,...['github','linkedin'].map(k=>v[k]!==false&&p[k]?.replace(/^https:\/\/(www\.)?/,''))]),false,.91)
 title('Profil');row(p.cv_summary||p.ringkasan)
 const list=k=>v[k]===false?[]:s[k].filter(x=>x.visible!==false)
 const jobs=s.experience.filter(x=>x.in_cv??(v.experience!==false&&x.visible!==false))
 if(jobs.length)title('Pengalaman')
 for(const x of jobs){row(join([x.posisi,x.instansi,x.periode]),true,1,.27);if(x.deskripsi)row(x.deskripsi);for(const y of x.pencapaian||[])row('• '+y)}
 if(list('education').length)title('Pendidikan')
 for(const x of list('education'))row(join([x.institusi,x.jurusan,x.periode]))
 if(list('projects').length){title('Portofolio');row(list('projects').map(x=>x.nama).join('  •  '))}
 if(list('skills').length){title('Keahlian');row(list('skills').map(x=>x.nama).join('  •  '));if(v.softSkills!==false)row(p.soft_skills.join('  •  '))}
 if(list('certificates').length){title('Sertifikasi');for(const x of list('certificates'))row(join([x.nama,x.lembaga,x.tanggal]))}
 let ok=false
 for(let i=120;i>=78;i--){
 const base=i/10,lines=[];let y=805
 for(const r of rows){
 const size=base*r.size;y-=base*r.gap
 const add=t=>{if(!t)return;y-=size*1.24;lines.push({text:t,x:36,y,font:r.font,size,color:r.color?rgb(.08,.24,.34):rgb(.11,.14,.17)})}
 let line=''
 for(let w of r.t.split(' ')){
 if(r.font.widthOfTextAtSize(line+' '+w,size)>522){add(line);line=''}
 while(r.font.widthOfTextAtSize(w,size)>522){let j=1;while(r.font.widthOfTextAtSize(w.slice(0,j+1),size)<=522)j++;add(w.slice(0,j));w=w.slice(j)}
 line=line?line+' '+w:w}
 add(line)}
 if(y>=35){for(const {text,...opt} of lines)pg.drawText(text,opt);ok=true;break}}
 if(!ok)throw Error('Isi CV melebihi satu halaman A4. Ringkas bagian terpanjang.')
 doc.setTitle('CV '+(p.cv_name||p.nama))}
 return doc.saveAsBase64({useObjectStreams:false})
}
if(typeof module!=='undefined')module.exports=resume

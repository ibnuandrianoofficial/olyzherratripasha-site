/**
 * ============================================================================
 * SCRIPT.JS — CORE UI, NAVIGATION, GLOBAL SEARCH & PAGE RENDERERS
 * ============================================================================
 */

'use strict';

window.AppUI = {
  esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  debounce(fn, delay = 200) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  },

  toast(msg) {
    const box = document.getElementById('toastContainer');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<i class="fa-solid fa-circle-check" style="color:var(--accent-hi);"></i><span>${this.esc(msg)}</span>`;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  },

  openModal(title, html) {
    const ov = document.getElementById('globalModal');
    const ti = document.getElementById('globalModalTitle');
    const bd = document.getElementById('globalModalBody');
    if (!ov || !ti || !bd) return;
    ti.textContent = title;
    bd.innerHTML = html;
    ov.classList.add('open');
  },

  closeModal() {
    document.getElementById('globalModal')?.classList.remove('open');
  }
};

(function () {
  const { esc, toast, openModal, closeModal, debounce } = window.AppUI;

  const initTheme = () => {
    const saved = localStorage.getItem(THEME_KEY) || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    return saved;
  };

  const renderNavbarAndFooter = (db) => {
    const p = db.profile;
    const page = document.body.dataset.page || 'home';
    const navEl = document.getElementById('siteNavbar');
    const footEl = document.getElementById('siteFooter');
    const currTheme = document.documentElement.getAttribute('data-theme') || 'dark';

    const links = [
      ['index.html', 'Beranda', 'home'],
      ['about.html', 'Tentang', 'about'],
      ['skills.html', 'Keahlian', 'skills'],
      ['experience.html', 'Pengalaman', 'experience'],
      
      ['portfolio.html', 'Portofolio', 'portfolio'],
      
      
      ['contact.html', 'Kontak', 'contact']
    ];

    if (navEl) {
      navEl.innerHTML = `
        <div class="container nav-inner">
          <a href="index.html" class="brand">
            <span class="brand-mark">Z</span>
            <span class="brand-text">
              <strong>Zyraa</strong>
              <small>${esc(p.status)}</small>
            </span>
          </a>
          <nav aria-label="Navigasi Utama">
            <ul class="nav-menu" id="navMenu">
              ${links.map(([href, label, key]) => `<li><a href="${href}" class="nav-link ${page === key || (page === 'projects' && key === 'portfolio') ? 'active' : ''}">${label}</a></li>`).join('')}
            <li class="extra"><details><summary>Lainnya</summary><div><a href="education.html">Pendidikan</a><a href="certifications.html">Sertifikasi</a><a href="blog.html">Blog</a></div></details></li>
            </ul>
          </nav>
          <div class="nav-actions">
            <button type="button" class="icon-btn" id="globalSearchBtn" title="Pencarian Global (Ctrl+K)" aria-label="Pencarian Global"><i class="fa-solid fa-magnifying-glass"></i></button>
            <button type="button" class="icon-btn" id="themeToggleBtn" title="Ganti Tema" aria-label="Ganti Tema"><i class="fa-solid ${currTheme === 'dark' ? 'fa-sun' : 'fa-moon'}"></i></button>
            <a href="CV-Zyraa.pdf" target="_blank" rel="noopener" class="btn btn-primary btn-sm" aria-label="Buka PDF CV Zyraa"><i class="fa-regular fa-file-lines"></i> <span>CV</span></a>
            <button type="button" class="icon-btn menu-toggle" aria-controls="navMenu" aria-expanded="false" id="menuToggleBtn" aria-label="Menu"><i class="fa-solid fa-bars"></i></button>
          </div>
        </div>
      `;

      document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem(THEME_KEY, next);
        document.getElementById('themeToggleBtn').innerHTML = `<i class="fa-solid ${next === 'dark' ? 'fa-sun' : 'fa-moon'}"></i>`;
      });

      document.getElementById('menuToggleBtn')?.addEventListener('click', () => {
        const expanded=document.getElementById('navMenu').classList.toggle('open')
        document.getElementById('menuToggleBtn').setAttribute('aria-expanded',expanded)
      });

      document.getElementById('globalSearchBtn')?.addEventListener('click', () => openGlobalSearch(db));
    }

    const menuMore=navEl.querySelector('.extra details')
    if(!db.certificates.length)menuMore.querySelector('a[href="certifications.html"]').remove()
    if(['education','certifications','blog'].includes(page))menuMore.querySelector('summary').classList.add('selected')
    const closeNav=()=>{document.querySelector('.extra details')?.removeAttribute('open');document.querySelector('#navMenu')?.classList.remove('open');document.querySelector('#menuToggleBtn')?.setAttribute('aria-expanded',false)}
    document.addEventListener('click',e=>{if(!e.target.closest('#navMenu,#menuToggleBtn'))closeNav()})
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav()})
    const mobileNav=document.querySelector('#navMenu')
    if(mobileNav){
      mobileNav.addEventListener('click',e=>{if(e.target.closest('a'))closeNav()})
      matchMedia('(max-width:960px)').addEventListener('change',closeNav)
    }
    if (footEl) {
      footEl.innerHTML = `<div class="container endbar">
       <a href="https://olyzherratripasha.my.id/" aria-label="olyzherratripasha.my.id"><strong>Zyraa</strong></a><a href="contact.html">Kontak</a><a href="admin.html" rel="nofollow">Admin</a>
       <button id="copyUrlBtn" aria-label="Salin tautan" title="Salin tautan"><i class="fa-regular fa-copy"></i></button>
       <button id="shareSiteBtn" aria-label="Bagikan" title="Bagikan"><i class="fa-solid fa-share-nodes"></i></button>
      </div>`;
      document.getElementById('copyUrlBtn')?.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          toast('Tautan halaman berhasil disalin!');
        } catch {
          toast('Salin URL dari address bar browser Anda.');
        }
      });

      document.getElementById('shareSiteBtn')?.addEventListener('click', async () => {
        if (navigator.share) {
          await navigator.share({ title: document.title, url: window.location.href }).catch(() => {});
        } else {
          document.getElementById('copyUrlBtn')?.click();
        }
      });
    }
  };

  const openGlobalSearch = (db) => {
    openModal('Pencarian Global (Proyek, Keahlian, Blog, Sertifikasi)', `
      <div class="form-group">
        <input type="search" id="globalSearchInput" class="form-control" placeholder="Ketik kata kunci (misal: Word, Canva, studio)..." autofocus>
      </div>
      <div id="globalSearchResults" style="display:grid;gap:10px;"></div>
    `);
    const input = document.getElementById('globalSearchInput');
    const resEl = document.getElementById('globalSearchResults');
    const runSearch = (q) => {
      const term = q.trim().toLowerCase();
      if (!term) {
        resEl.innerHTML = '<p style="color:var(--text-muted);font-size:13px;">Masukkan kata kunci untuk mencari di seluruh portofolio.</p>';
        return;
      }
      const items = [];
      if(db.profile.visibility?.cv!==false&&('cv resume riwayat hidup '+db.profile.nama).toLowerCase().includes(term))items.push({type:'CV',title:db.profile.nama,href:BASE+'CV-Zyraa.pdf?v='+currentRevision});
      for (const x of [...db.experience,...db.education])if(JSON.stringify(x).toLowerCase().includes(term))items.push({type:x.posisi?'Pengalaman':'Pendidikan',title:x.posisi||x.institusi,href:x.posisi?'experience.html':'education.html'});
      (db.projects || []).forEach(x => {
        if ((x.nama + x.deskripsi + (x.teknologi||[]).join(' ')).toLowerCase().includes(term)) {
          items.push({ type: 'Proyek', title: x.nama, href: 'portfolio.html' });
        }
      });
      (db.skills || []).forEach(x => {
        if ((x.nama + x.kategori + x.deskripsi).toLowerCase().includes(term)) {
          items.push({ type: 'Skill', title: `${x.nama} (${x.kategori})`, href: 'skills.html' });
        }
      });
      (db.blog || []).forEach(x => {
        if ((x.judul + x.kategori + x.ringkasan).toLowerCase().includes(term)) {
          items.push({ type: 'Blog', title: x.judul, href: 'blog.html' });
        }
      });
      (db.certificates || []).forEach(x => {
        if ((x.nama + x.lembaga).toLowerCase().includes(term)) {
          items.push({ type: 'Sertifikasi', title: x.nama, href: 'certifications.html' });
        }
      });
      resEl.innerHTML = items.length
        ? items.slice(0, 10).map(i => `<a href="${i.href}" ${i.type==="CV"?'target="_blank" rel="noopener"':""} class="card" style="padding:12px;display:flex;justify-content:space-between;align-items:center;"><span>${esc(i.title)}</span><span class="badge badge-accent">${esc(i.type)}</span></a>`).join('')
        : '<p style="color:var(--text-muted);">Tidak ditemukan hasil yang cocok.</p>';
    };
    runSearch('');
    input?.addEventListener('input', debounce(e => runSearch(e.target.value), 150));
  };

  const initScrollHelpers = () => {
    const bar = document.getElementById('readingProgress');
    const topBtn = document.getElementById('backToTop');
    window.addEventListener('scroll', () => {
      const h = document.documentElement;
      const pct = h.scrollHeight - h.clientHeight > 0 ? (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 : 0;
      if (bar) bar.style.width = `${pct}%`;
      if (topBtn) topBtn.classList.toggle('show', window.scrollY > 280);
    }, { passive: true });
    topBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    const obs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('visible'); obs.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
  };

  /* ── Page-Specific Renderers ── */
  const renderHome = (db) => {
    const p = db.profile;
    const vis = p.visibility || {};
    const visSkills = (db.skills || []).filter(x => x.visible !== false);
    const visProj = (db.projects || []).filter(x => x.visible !== false);
    const visExp = (db.experience || []).filter(x => x.visible !== false);
    const visCert = (db.certificates || []).filter(x => x.visible !== false);

    document.getElementById('heroAvailability').textContent = p.availability;
    document.getElementById('heroHeadline').textContent = p.nama;
    document.getElementById('heroSummary').textContent = p.ringkasan.replace(/^Saya Zyraa, lulusan [^.]+\. /,'');

    document.getElementById('heroStatus').textContent = p.status;
    document.getElementById('heroCampus').textContent = p.kampus;
document.getElementById('heroProdi').textContent=p.prodi;


    const av = document.getElementById('heroAvatar');
    if (!p.avatar || vis.photo===false) av.closest('.portrait').classList.add('hidden')
    else av.src=p.avatar
    if(p.avatar){av.style.objectPosition=(p.x??50)+'% '+(p.y??36)+'%';av.style.transformOrigin=av.style.objectPosition;av.style.transform='scale('+((p.zoom??100)/100)+')'}
    const wa = '62' + (p.whatsapp || '').replace(/[^0-9]/g, '').replace(/^0+/, '');
    document.getElementById('heroSocialLinks').innerHTML = `
      <a href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>
<a href="mailto:${esc(p.email)}" class="btn btn-outline btn-sm"><i class="fa-regular fa-envelope"></i>Email</a>

${["github","linkedin"].filter(k=>p[k]).map(k=>`<a class="btn btn-outline btn-sm" href="${esc(p[k])}">${k}</a>`).join("")}
    `;

    const track=document.querySelector('#track')
    const skills=[...new Set([...visSkills.map(x=>x.nama),...(p.roles||[])])]
    const markup=skills.map(t=>'<span>'+esc(t)+'</span>').join('')
    track.innerHTML='<div>'+markup+'</div><div aria-hidden="true">'+markup+'</div>'
    if(!skills.length || vis.skills===false)track.parentElement.hidden=true
    const pause=document.querySelector('#pause')
    function toggle(paused){
      track.style.animationPlayState=paused?'paused':'running'
      pause.textContent=paused?'▷':'Ⅱ'
      pause.setAttribute('aria-label',paused?'Lanjutkan gerakan':'Jeda gerakan')
      pause.setAttribute('aria-pressed',String(paused))
    }
    toggle(matchMedia('(prefers-reduced-motion: reduce)').matches)
    pause.onclick=()=>toggle(track.style.animationPlayState!=='paused')
    document.getElementById('heroStatsGrid').innerHTML=[
      [visProj.length,'Simulasi','portfolio.html'],[visSkills.length,'Keahlian','skills.html']
    ].filter(x=>x[0]).map(([n,title,url])=>`<a href="${url}"><strong>${n}</strong>${title}</a>`).join('')
    const homeSkills = document.getElementById('homeSkillsGrid');
    if (!visSkills.length || vis.skills === false) homeSkills.closest('section').classList.add('hidden');
    homeSkills.innerHTML = visSkills.slice(0, 6).map(s => `
      <article class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong>${esc(s.nama)}</strong>
          <span class="badge badge-accent">${esc(s.kategori)}</span>
        </div>
<div style="height:9px"></div>
        <p style="font-size:13px;color:var(--text-muted);">${esc(s.deskripsi)}</p>
      </article>
    `).join('');

    const homeProj = document.getElementById('homeProjectsGrid');
    if (!visProj.length || vis.projects === false) homeProj.closest('section').classList.add('hidden');
    homeProj.innerHTML = (visProj.some(x=>x.featured)?visProj.filter(x=>x.featured):visProj).slice(0,3).map(pr => `
      <article class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
        <div>
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
            <span class="badge badge-accent">${esc(pr.kategori)}</span>
            <span class="badge badge-green">${esc(pr.status)}</span>
          </div>
          <h3 style="font-size:17px;margin-bottom:6px;">${esc(pr.nama)}</h3>
          <p style="font-size:13.5px;color:var(--text-muted);margin-bottom:10px;">${esc(pr.deskripsi)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">${(pr.teknologi || []).slice(0, 4).map(t => `<span class="badge">${esc(t)}</span>`).join('')}</div>
        </div>
        <div style="display:flex;gap:8px;padding-top:10px;border-top:1px solid var(--border);">
          <a href="${esc(pr.demo_url || 'portfolio.html')}" class="btn btn-primary btn-sm">${pr.demo_url?"Coba simulasi":"Portofolio"}</a>
          <a href="portfolio.html#${pr.id}" class="btn btn-outline btn-sm">Lihat detail</a>
        </div>
      </article>
    `).join('');

    const homeExp = document.getElementById('homeExpList');
    if (vis.experience === false) homeExp.parentElement.classList.add('hidden');
    homeExp.innerHTML = visExp.slice(0,2).map(ex => `
      <article class="card timeline-item">
        <div class="timeline-head"><strong>${esc(ex.posisi)}</strong><span class="badge">${esc(ex.periode)}</span></div>
        <div style="color:var(--accent-hi);font-size:13px;font-weight:600;margin-bottom:4px;">${esc(ex.instansi)}</div>
        <p style="font-size:13.5px;color:var(--text-muted);">${esc(ex.deskripsi)}</p>
      </article>
    `).join('');

    const homeCert = document.getElementById('homeCertList');
    if (vis.certificates === false) homeCert.parentElement.classList.add('hidden');
    homeCert.innerHTML = visCert.slice(0, 3).map(ct => `
      <article class="card">
        <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;">
          <strong>${esc(ct.nama)}</strong>
          <span class="badge badge-accent">${esc(ct.tanggal)}</span>
        </div>
        <div style="font-size:13px;color:var(--text-muted);">${esc(ct.lembaga)} • ID: ${esc(ct.nomor)}</div>
      </article>
    `).join('');

    const homeAch = document.getElementById('homeAchievementsGrid');
    const homeTest = document.getElementById('homeTestimonialsGrid');
    if (vis.achievements === false) homeAch.classList.add('hidden');
    if (vis.testimonials === false) homeTest.classList.add('hidden');
    if (vis.achievements === false && vis.testimonials === false) homeAch.closest('section').classList.add('hidden');

    homeAch.innerHTML = (p.achievements || []).map(a => `
      <article class="card">
        <span class="badge badge-green" style="margin-bottom:8px;"><i class="fa-solid fa-trophy"></i> Pencapaian</span>
        <h3 style="font-size:16px;margin-bottom:6px;">${esc(a.judul)}</h3>
        <p style="font-size:13.5px;color:var(--text-muted);">${esc(a.keterangan)}</p>
      </article>
    `).join('');

    homeTest.innerHTML = (p.testimonials || []).map(t => `
      <blockquote class="card">
        <p style="color:var(--text-muted);font-style:italic;margin-bottom:12px;">"${esc(t.pesan)}"</p>
        <strong style="display:block;font-size:14px;">${esc(t.nama)}</strong>
        <small style="color:var(--accent-hi);">${esc(t.peran)}</small>
      </blockquote>
    `).join('');

    const faqEl = document.getElementById('homeFaqList');
    if (vis.faq === false) faqEl.closest('section').classList.add('hidden');
    faqEl.innerHTML = (p.faq || []).map((f, i) => `
      <div class="faq-item ${i === 0 ? 'open' : ''}">
        <button type="button" class="faq-q"><span>${esc(f.q.replace(/\bOly\b/g,"Zyraa"))}</span><i class="fa-solid fa-chevron-down"></i></button>
        <div class="faq-a">${esc(f.a)}</div>
      </div>
    `).join('');
    faqEl.querySelectorAll('.faq-q').forEach(btn => {
      btn.addEventListener('click', () => btn.parentElement.classList.toggle('open'));
    });
  };

  const renderAbout = (db) => {
    const p = db.profile;
    document.getElementById('aboutRingkasan').textContent = p.ringkasan;
    document.getElementById('aboutVision').textContent = p.vision;
    document.getElementById('aboutMission').innerHTML = (p.mission || []).map(x => `<li>${esc(x)}</li>`).join('');
    document.getElementById('aboutGoals').innerHTML = (p.career_goals || []).map(x => `<li>${esc(x)}</li>`).join('');
    document.getElementById('aboutHardSkills').innerHTML = (p.hard_skills || []).map(x => `<li>${esc(x)}</li>`).join('');
    document.getElementById('aboutSoftSkills').innerHTML = (p.soft_skills || []).map(x => `<li>${esc(x)}</li>`).join('');
  };

  const renderSkillsPage = (db) => {
    const skills = (db.skills || []).filter(x => x.visible !== false);
    const cats=[...new Set(skills.map(x=>x.kategori))];
    document.getElementById('skillsSummaryStats').innerHTML = cats.map(c => {
      const cnt = skills.filter(s => s.kategori === c).length;
      return `<div class="card stat-card"><strong>${cnt}</strong><span>${esc(c)} </span></div>`;
    }).join('');

    let activeCat = 'all', q = '';
    const paint = () => {
      const filtered = skills.filter(s =>
        (activeCat === 'all' || s.kategori === activeCat) &&
        (s.nama + s.deskripsi + s.kategori).toLowerCase().includes(q)
      );
      document.getElementById('skillsGrid').innerHTML = filtered.length ? filtered.map(s => `
        <article class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>${esc(s.nama)}</strong>
            <span class="badge badge-accent">${esc(s.kategori)}</span>
          </div>
${s.level ? `<div class="prog-bar"><div class="prog-fill" style="width:${Number(s.level)}%"></div></div>` : ""}



          <p style="font-size:13px;color:var(--text-muted);">${esc(s.deskripsi)}</p>
        </article>
      `).join('') : '<div class="card">Tidak ada keahlian yang cocok.</div>';
    };
    paint();
    document.querySelectorAll('#skillFilterBtns .filter-btn').forEach(b => {
      b.addEventListener('click', () => {
        document.querySelectorAll('#skillFilterBtns .filter-btn').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        activeCat = b.dataset.cat;
        paint();
      });
    });
    document.getElementById('skillSearchInput')?.addEventListener('input', debounce(e => {
      q = e.target.value.trim().toLowerCase();
      paint();
    }, 150));
  };

  const renderExperiencePage = (db) => {
    const list = (db.experience || []).filter(x => x.visible !== false);
    let cat = 'all';
    const paint = () => {
      const filtered = cat === 'all' ? list : list.filter(x => x.kategori === cat);
      document.getElementById('experienceTimeline').innerHTML = filtered.map(ex => `
        <article class="card timeline-item">
          <div class="timeline-head">
            <div>
              <h2 style="font-size:18px;">${esc(ex.posisi)}</h2>
              <div style="color:var(--accent-hi);font-weight:600;font-size:14px;">${esc(ex.instansi)} ${ex.lokasi?'— '+esc(ex.lokasi):''}</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <span class="badge badge-accent">${esc(ex.kategori)}</span>
              <span class="badge">${esc(ex.periode)}</span>
            </div>
          </div>
          <p style="color:var(--text-muted);margin-top:8px;">${esc(ex.deskripsi)}</p>
          <ul class="bullets">${(ex.pencapaian || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul>
        </article>
      `).join('');
    };
    paint();
    document.querySelectorAll('#expFilterBtns .filter-btn').forEach(b => {
      b.addEventListener('click', () => {
        document.querySelectorAll('#expFilterBtns .filter-btn').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        cat = b.dataset.cat;
        paint();
      });
    });
  };

  const renderEducationPage = (db) => {
    document.getElementById('educationTimeline').innerHTML = (db.education || []).filter(x => x.visible !== false).map(ed => `
      <article class="card timeline-item">
        <div class="timeline-head">
          <div>
            <h2 style="font-size:18px;">${esc(ed.institusi)}</h2>
            <div style="color:var(--accent-hi);font-weight:600;font-size:14px;">${esc(ed.jenjang)} — ${esc(ed.jurusan)}</div>
          </div>
          <div style="display:flex;gap:8px;">
            <span class="badge badge-green">${esc(ed.status)}</span>
            <span class="badge">${esc(ed.periode)}</span>
          </div>
        </div>
        <p style="color:var(--text-muted);margin-top:8px;">${esc(ed.deskripsi)}</p>
      </article>
    `).join('');
  };

  const renderCertificationsPage = (db) => {
    const certs = (db.certificates || []).filter(x => x.visible !== false);
    document.getElementById('certificationsGrid').innerHTML = certs.map(ct => `
      <article class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="badge badge-accent">${esc(ct.kategori)}</span>
            <span class="badge">${esc(ct.tanggal)}</span>
          </div>
          <h2 style="font-size:17px;margin-bottom:4px;">${esc(ct.nama)}</h2>
          <div style="font-size:13px;color:var(--accent-hi);margin-bottom:8px;">${esc(ct.lembaga)} • No: ${esc(ct.nomor)}</div>
          <p style="font-size:13.5px;color:var(--text-muted);">${esc(ct.deskripsi)}</p>
        </div>
        <div style="display:flex;gap:8px;padding-top:10px;border-top:1px solid var(--border);">
          <button type="button" class="btn btn-outline btn-sm" data-cert-id="${ct.id}"><i class="fa-regular fa-eye"></i> Preview</button>
          <a style="display:${ct.file_url?'inline-flex':'none'}" href="${esc(ct.file_url)}" class="btn btn-primary btn-sm" ${ct.file_url && ct.file_url !== '#' ? 'download' : ''}><i class="fa-solid fa-download"></i> Unduh</a>
        </div>
      </article>
    `).join('');
    document.querySelectorAll('[data-cert-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const ct = certs.find(x => String(x.id) === btn.dataset.certId);
        if (!ct) return;
        openModal(ct.nama, `
          <p><strong>Lembaga Penerbit:</strong> ${esc(ct.lembaga)}</p>
          <p><strong>Nomor Sertifikat:</strong> ${esc(ct.nomor)}</p>
          <p><strong>Tanggal:</strong> ${esc(ct.tanggal)}</p>
          <p style="margin-top:10px;color:var(--text-muted);">${esc(ct.deskripsi)}</p>
        `);
      });
    });
  };

  const renderContactPage = (db) => {
    const p = db.profile;
    const wa = '62' + (p.whatsapp || '').replace(/[^0-9]/g, '').replace(/^0+/, '');
    document.getElementById('contactCardsCol').innerHTML = `
      <a href="https://olyzherratripasha.my.id/" class="card"><strong>Portofolio</strong><p style="overflow-wrap:anywhere">olyzherratripasha.my.id</p></a>
      <a href="mailto:${esc(p.email)}" class="card"><strong>Email Resmi</strong><p style="color:var(--accent-hi);">${esc(p.email)}</p></a>
      <a href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener" class="card"><strong>WhatsApp</strong><p style="color:var(--accent-hi);">${esc(p.whatsapp)}</p></a>


      <div class="card"><strong>Lokasi</strong><p style="color:var(--text-muted);">${esc(p.lokasi)}</p></div>
    `;

document.getElementById('contactPageForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nama = document.getElementById('cNama').value.trim();
      const kontak = document.getElementById('cKontak').value.trim();
      const pesan = document.getElementById('cPesan').value.trim();
      if (!nama || !kontak || !pesan) return;
try{await CareerStorage.send({nama,kontak,pesan},p.email)}catch{toast('Pesan belum terkirim. Silakan hubungi melalui email.');return}
      e.target.reset();
toast(CareerStorage.live?'Pesan tersimpan di kotak masuk Zyraa.':'Lanjutkan pengiriman di aplikasi email.');
    });
  };

  /* ── Boot Application ── */
  document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    const db = await CareerStorage.init();
    filters(db);renderNavbarAndFooter(db);

    document.getElementById('globalModalClose')?.addEventListener('click', closeModal);
    document.getElementById('globalModal')?.addEventListener('click', e => {
      if (e.target === e.currentTarget) closeModal();
    });
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openGlobalSearch(db);
      } else if (e.key === 'Escape') {
        closeModal();
      }
    });

    const page = document.body.dataset.page;
    if (page === 'home') renderHome(db);
    else if (page === 'about') renderAbout(db);
    else if (page === 'skills') renderSkillsPage(db);
    else if (page === 'experience') renderExperiencePage(db);
    else if (page === 'education') renderEducationPage(db);
    else if (page === 'certifications') renderCertificationsPage(db);
    else if (page === 'contact') renderContactPage(db);

enhance(db);desk(db);applyAppearance(db); initScrollHelpers();
  });
})();
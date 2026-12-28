/**
 * ============================================================================
 * BLOG.JS — ARTIKEL IT, FILTER KATEGORI, BOOKMARK, SHARE & RELATED ARTICLES
 * ============================================================================
 */

'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('blogGrid');
  if (!grid) return;

  const { esc, debounce, openModal, toast } = window.AppUI;
  const db = await CareerStorage.init();
  const posts = (db.blog || []).filter(x => x.visible !== false);
  let activeCat = 'all';
  let query = '';

  const render = () => {
    const bookmarks = CareerStorage.getBookmarks();
    const list = posts.filter(p => {
      const catOk = activeCat === 'all'
        ? true
        : activeCat === 'bookmarked'
          ? bookmarks.includes(String(p.id))
          : p.kategori === activeCat;
      const qOk = (p.judul + p.ringkasan + p.kategori + (p.tags || []).join(' ')).toLowerCase().includes(query);
      return catOk && qOk;
    });

    grid.innerHTML = list.length ? list.map(post => {
      const saved = bookmarks.includes(String(post.id));
      return `
        <article class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span class="badge badge-accent">${esc(post.kategori)}</span>
              <span style="font-size:12px;color:var(--text-dim);">${esc(post.tanggal)} • ${esc(post.waktu_baca)}</span>
            </div>
            <h2 style="font-size:18px;margin-bottom:8px;">${esc(post.judul)}</h2>
            <p style="font-size:13.5px;color:var(--text-muted);margin-bottom:10px;">${esc(post.ringkasan)}</p>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">${(post.tags || []).map(t => `<span class="badge">#${esc(t)}</span>`).join('')}</div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-top:12px;border-top:1px solid var(--border);">
            <button type="button" class="btn btn-primary btn-sm" data-read-id="${post.id}">Baca Artikel</button>
            <div style="display:flex;gap:6px;">
              <button type="button" class="icon-btn" data-bm-id="${post.id}" title="Bookmark"><i class="${saved ? 'fa-solid' : 'fa-regular'} fa-bookmark" style="${saved ? 'color:var(--accent-hi);' : ''}"></i></button>
              <button type="button" class="icon-btn" data-share-id="${post.id}" title="Bagikan"><i class="fa-solid fa-share-nodes"></i></button>
            </div>
          </div>
        </article>
      `;
    }).join('') : '<div class="card">Tidak ada artikel yang cocok.</div>';

    grid.querySelectorAll('[data-bm-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        CareerStorage.toggleBookmark(btn.dataset.bmId);
        toast('Status bookmark diperbarui.');
        render();
      });
    });

    grid.querySelectorAll('[data-share-id]').forEach(btn => {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(window.location.href.split('#')[0]+'#'+btn.dataset.shareId);
          toast('Tautan artikel disalin ke clipboard!');
        } catch {
          toast('Gunakan tombol salin di address bar.');
        }
      });
    });

    grid.querySelectorAll('[data-read-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const post = posts.find(x => String(x.id) === btn.dataset.readId);
        if (!post) return;
        const related = posts.filter(x => x.id !== post.id).slice(0, 2);
        openModal(post.judul, `
          <div style="font-size:12.5px;color:var(--text-dim);margin-bottom:12px;">${esc(post.kategori)} • ${esc(post.tanggal)} • ${esc(post.waktu_baca)}</div>
          <div style="white-space:pre-line;color:var(--text-muted);line-height:1.7;margin-bottom:20px;">${esc(post.konten)}</div>
          <hr style="border:none;border-top:1px solid var(--border);margin-bottom:14px;">
          <h4 style="margin-bottom:8px;">Artikel Terkait</h4>
          <div style="display:grid;gap:8px;">
            ${related.map(r => `<div class="card" style="padding:10px 12px;"><strong>${esc(r.judul)}</strong><div style="font-size:12px;color:var(--accent-hi);">${esc(r.kategori)}</div></div>`).join('')}
          </div>
        `);
      });
    });
  };

  render();
  if(location.hash)Array.from(grid.querySelectorAll('[data-read-id]')).find(b=>b.dataset.readId===location.hash.slice(1))?.click();

  document.querySelectorAll('#blogFilters .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#blogFilters .filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCat = btn.dataset.cat;
      render();
    });
  });

  document.getElementById('blogSearchInput')?.addEventListener('input', debounce(e => {
    query = e.target.value.trim().toLowerCase();
    render();
  }, 150));
});

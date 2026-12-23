/* NFL Deep Dive preview — shared nav, table helpers, recent teams */
(function(){
  const page = document.body.dataset.page || '';
  const items = [
    ['home','index.html','🏠','Home'],
    ['search','search.html','🔎','Search'],
    ['coverage','coverage.html','✅','Coverage'],
    ['matchups','matchups.html','📊','Matchups'],
    ['league','league.html','📜','NFL History'],
  ];
  const bar = document.createElement('div'); bar.className='topbar';
  const here = page==='team' ? (document.getElementById('title')?.textContent || 'Team') : ({home:'NFL Deep Dive',search:'Search all teams',coverage:'Coverage & verification',league:'NFL Origins',matchups:'Matchups & Trends',coverage:'Coverage'}[page]||'NFL Deep Dive');
  bar.innerHTML = (page!=='home' ? '<a class="tb" href="index.html" aria-label="All 32 teams">← Home</a>' : '') +
    '<a class="brand" href="index.html">🏈 ' + (page==='home' ? 'NFL Deep Dive' : here.replace(/</g,'&lt;')) + '</a>' +
    (page!=='search' ? '<a class="tb" href="search.html" aria-label="Search all teams">🔎</a>' : '');
  document.body.insertBefore(bar, document.body.firstChild);
  const bn = document.createElement('nav'); bn.className='bottomnav'; bn.setAttribute('aria-label','Main');
  bn.innerHTML = items.map(([k,h,ic,l])=>'<a href="'+h+'" class="'+(k===page?'on':'')+'"><span class="ic">'+ic+'</span>'+l+'</a>').join('');
  document.body.appendChild(bn);

  // recent teams (stored only on this device)
  document.documentElement.style.scrollPaddingTop='130px';
  window.nddRecent = {
    get(){ try{ return JSON.parse(localStorage.getItem('ndd_recent')||'[]') }catch(e){ return [] } },
    add(abbr){ try{ let r=this.get().filter(x=>x!==abbr); r.unshift(abbr); localStorage.setItem('ndd_recent', JSON.stringify(r.slice(0,6))); }catch(e){} }
  };

  // wrap every table so it scrolls sideways instead of squashing; make headers tap-to-sort
  function cellVal(td){ const t=(td?.textContent||'').trim();
    const n=t.replace(/,/g,''); if(/^-?\d+(\.\d+)?$/.test(n)) return parseFloat(n);
    const m=t.match(/^(\d+)-(\d+)(?:-(\d+))?$/); if(m){ const g=+m[1]+ +m[2]+ +(m[3]||0); return g? (+m[1]+0.5*+(m[3]||0))/g : -1; }
    return t.toLowerCase(); }
  window.nddTables = function(root){
    (root||document).querySelectorAll('table').forEach(tb=>{
      if(!tb.parentElement.classList.contains('tw')){ const w=document.createElement('div'); w.className='tw'; tb.parentNode.insertBefore(w,tb); tb.parentNode===w||w.appendChild(tb); }
      const head = tb.tHead ? tb.tHead.rows[0] : tb.rows[0];
      if(!head || tb.dataset.sortable) return;
      tb.dataset.sortable='1';
      [...head.cells].forEach((th,ci)=>{
        if(th.tagName!=='TH') return;
        th.classList.add('sortable'); th.setAttribute('role','button'); th.tabIndex=0;
        const go=()=>{
          const body = tb.tBodies[0] || tb; const rows=[...body.rows].filter(r=>r!==head && r.cells.length>ci && ![...r.cells].every(c=>c.tagName==='TH'));
          const dir = th.classList.contains('desc') ? 'asc' : 'desc';
          [...head.cells].forEach(x=>x.classList.remove('asc','desc')); th.classList.add(dir);
          rows.sort((a,b)=>{ const x=cellVal(a.cells[ci]), y=cellVal(b.cells[ci]); let c = (typeof x==='number'&&typeof y==='number') ? x-y : String(x).localeCompare(String(y),undefined,{numeric:true}); return dir==='asc'?c:-c; });
          rows.forEach(r=>body.appendChild(r));
        };
        th.addEventListener('click',go); th.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault();go();} });
      });
    });
  };
  // Long source/verification notes: collapsed behind a tap on phones, full text unchanged
  window.nddSources=function(){ document.querySelectorAll('.src').forEach(el=>{ if(el.dataset.coll||el.closest('details')) return; if(el.textContent.trim().length<220) return;
      el.dataset.coll='1'; const d=document.createElement('details'); d.className='srcbox'; const sm=document.createElement('summary'); sm.textContent='Sources & verification (tap to read)';
      el.parentNode.insertBefore(d,el); d.appendChild(sm); d.appendChild(el); }); };
  document.addEventListener('DOMContentLoaded',()=>{window.nddTables(); window.nddSources();});
  // team hub renders tables asynchronously — re-scan when content changes
  const mo=new MutationObserver(()=>{ clearTimeout(window.__nddT); window.__nddT=setTimeout(()=>{window.nddTables(); window.nddSources();},150); });
  mo.observe(document.body,{childList:true,subtree:true});
})();

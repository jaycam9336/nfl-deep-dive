// Preview add-on: show staged record books (records/teams/{ABBR}/records.json) and staged ownership timelines
// without changing the existing rendering. Runs after the hub loads.
(function(){
  if(typeof abbr==='undefined' || !abbr) return;
  const E=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const vlbl=v=>{ v=String(v||''); if(/verified_multi/.test(v)) return '<span class="pill multi">✓ multi-source</span>'; if(/single/.test(v)) return '<span class="pill single">single source</span>'; return v?'<span class="pill na">'+E(v.replace(/_/g,' '))+'</span>':''; };
  const list=(rows,title)=>{ const secs=[...new Set(rows.map(r=>r.section))]; return secs.map(sc=>`<div class="card"><h3>${E(sc)}</h3>${rows.filter(r=>r.section===sc).map(r=>`<p>• ${E(r.text)} ${vlbl(r.verification)}${r.notes?`<br><small>${E(Array.isArray(r.notes)?r.notes.join(' '):r.notes)}</small>`:''}${r.sources&&r.sources.length?`<br><small class="small">Sources: ${E([].concat(r.sources).join('; '))}</small>`:''}</p>`).join('')}</div>`).join(''); };
  (async()=>{
    for(let i=0;i<40 && !document.querySelector('#records .src');i++) await new Promise(r=>setTimeout(r,150));
    let sr=null, sp=null, org=null, man={records:[],playoff_records:[]};
    try{ man=await getj('data/preview/staged_manifest.json'); }catch(e){}
    if((man.records||[]).includes(abbr)){ try{ sr=await getj(`data/${abbr}/staged/records.json`); }catch(e){} }
    if((man.playoff_records||[]).includes(abbr)){ try{ sp=await getj(`data/${abbr}/staged/playoff_records.json`); }catch(e){} }
    try{ org=await getj(`data/${abbr}/origins.json`); }catch(e){}
    if(sr && sr.records && sr.records.length){
      const vs=sr.verification_summary||{};
      const src=`<div class="src">Franchise record book.<br>Source: ${E(sr.source)}<br>${vs.total_records!=null?`Records: ${vs.total_records} • multi-source verified: ${vs.verified_multi_source} • single-source: ${vs.single_source_statmuse} • disagreements: ${vs.disagreements}<br>`:''}${sr.franchise_note?E(sr.franchise_note)+'<br>':''}Last updated: ${E(sr.last_updated_ct)}</div>`;
      const dis=(sr.disagreements||[]).length?`<div class="card"><h3>Disagreements noted by the records update</h3>${sr.disagreements.map(x=>`<p>• ${E(typeof x==='string'?x:JSON.stringify(x))}</p>`).join('')}</div>`:'';
      const body=src+dis+list(sr.records);
      const rec=document.getElementById('records');
      rec.innerHTML = rec.innerHTML + `<h3 style="padding:0 4px;color:#69be28">Franchise record book (${sr.records.length})</h3>` + body;
      const sdb=document.getElementById('statsdb');
      if(sdb){ const cats=[...new Set(sr.records.map(r=>r.section))];
        sdb.insertAdjacentHTML('beforeend', `<div class="card"><h3>Record book database (${sr.records.length}) — filter by category / text</h3><label>Category<select id="stgc"><option value="">All categories</option>${cats.map(c=>`<option>${E(c)}</option>`).join('')}</select></label><input id="stgq" placeholder="Search records…"><div id="stgcount"></div><div id="stglist"></div></div>`);
        const rs=()=>{ const c=stgc.value, q=stgq.value.toLowerCase(); const f=sr.records.filter(r=>(!c||r.section===c)&&(!q||r.text.toLowerCase().includes(q))); stgcount.innerHTML=`<b>${f.length} records</b>`; stglist.innerHTML=f.map(r=>`<p>• [${E(r.section)}] ${E(r.text)} ${vlbl(r.verification)}</p>`).join(''); };
        stgc.oninput=rs; stgq.oninput=rs; rs(); }
    }
    if(sp && sp.playoff_records && sp.playoff_records.length){
      const pl=document.getElementById('playoffs');
      pl.insertAdjacentHTML('beforeend', `<h3 style="padding:0 4px;color:#69be28">Playoff records (${sp.playoff_records.length})</h3><div class="src">Playoff records (not in the live app).<br>Source: ${E(sp.source)}<br>Last updated: ${E(sp.last_updated_ct)}</div>` + list(sp.playoff_records));
    }
    if(org && ((org.ownership_timeline||[]).length || org.founding_summary)){
      const o=document.getElementById('origins');
      let h=`<div class="card"><h3>Ownership timeline</h3>${org.founding_summary?`<p><b>Founding:</b> ${E(org.founding_summary)}</p>`:''}<p class="small">Source: ${E(org.source)}<br>Last updated: ${E(org.fetched_at_ct)}</p>`;
      const tl=org.ownership_timeline||[];
      if(tl.length){ h+=`<table><thead><tr><th>Years</th><th>Owner</th><th>How acquired</th><th>Reported price</th><th>Check</th></tr></thead><tbody>${tl.map(x=>`<tr><td>${E(x.from)}–${E(x.to===null||x.to===undefined||x.to===''?'present':x.to)}</td><td><b>${E(x.owner)}</b></td><td>${E(x.acquired_how||'')}</td><td>${E(x.reported_price||'')}</td><td><small>${E(x.verification||'')}<br>${E(x.sources||'')}</small></td></tr>`).join('')}</tbody></table>`; }
      const rn=org.relocations_and_names||[];
      if(rn.length){ h+=`<h3 style="margin-top:14px">Relocations & name changes</h3>`+rn.map(x=>`<p>• <b>${E(x.year)}</b> ${E(x.change_type||'')}: ${E(x.detail||'')} <small class="small">(${E(x.sources||'')}</small></p>`).join(''); }
      const dg=org.disagreements_and_gaps||[];
      if(dg.length){ h+=`<h3 style="margin-top:14px">Disagreements & gaps</h3>`+dg.map(x=>`<p>• ${E(typeof x==='string'?x:JSON.stringify(x))}</p>`).join(''); }
      h+='</div>';
      const anchor=[...o.querySelectorAll('h3')].find(x=>/Ownership & transactions/.test(x.textContent));
      if(anchor) anchor.insertAdjacentHTML('beforebegin', h); else o.insertAdjacentHTML('beforeend', h);
      if(window.nddTables) nddTables(o);
    }
    if(window.nddSources) nddSources();
  })();
})();

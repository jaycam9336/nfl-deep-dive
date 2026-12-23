// Preview add-on: staged older game history (before 1999). Shows the tab only if the staged file exists.
(async()=>{
  if(typeof abbr==='undefined' || !abbr) return;
  let g=null, e=null;
  try{ g=await getj(`data/${abbr}/staged_games_pre1999.json`); }catch(x){}
  try{ e=await getj(`data/${abbr}/staged_expanded.json`); }catch(x){}
  if(!g || !g.games || !g.games.length){ if(wantTab==='oldgames') showTab('depth',false); return; }
  document.getElementById('oldgamesBtn').style.display='';
  const E=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const vc=g.verification_counts||{}, wk=g.wiki_season_wl_crosscheck||{};
  const vlabel=v=>({'verified_multi_source_538_spreadspoke':'✓ multi-source (538 + Spreadspoke)','single_source_538_pre1966':'single source (538, pre-1966)','single_source_538_1987_replacement':'single source (538, 1987 replacement game)'}[v]||E(String(v||'').replace(/_/g,' ')));
  const seasons=((e&&e.seasons)||[]).filter(s=>s.year<1999);
  let h=`<div class="src">Game-by-game history.<br>Source: ${E(g.source)}<br>Coverage: ${E((g.coverage||[]).join('–'))} • ${g.total_games} games • Last updated: ${E(g.last_updated_ct)}<br>Verification counts: ${Object.entries(vc).map(([k,v])=>`${E(k.replace(/_/g,' '))}: ${v}`).join(' • ')}${wk.compared?`<br>Season W-L cross-check vs Wikipedia: ${wk.matched} of ${wk.compared} seasons match.`:''}${g.edge_cases?`<br>Edge cases: ${E(g.edge_cases)}`:''}</div>`;
  if(e&&e.all_time_record){ const a=e.all_time_record; h+=`<div class="card"><h3>All-time record (computed)</h3><p><b>Regular season:</b> ${E(a.reg)} • <b>Playoffs:</b> ${E(a.post)} • ${a.total_games} games</p>${['win_streak','home_win_streak','losing_streak','playoff_win_streak'].filter(k=>e[k]).map(k=>`<p><b>${E(k.replace(/_/g,' '))}:</b> ${e[k].games} — ${E(e[k].start)} to ${E(e[k].end)}<br><small>${E(e[k].scope)}</small></p>`).join('')}<p class="small">Source: ${E(e.source)} • Updated ${E(e.last_updated_ct)}</p></div>`; }
  if(seasons.length){ h+=`<div class="card"><h3>Season-by-season before 1999 (computed) — tap a column to sort</h3><table><thead><tr><th>Year</th><th>Reg</th><th>PF</th><th>PA</th><th>Playoffs</th><th>Home</th><th>Away</th></tr></thead><tbody>${seasons.map(s=>`<tr><td>${s.year}</td><td>${E(s.reg)}</td><td>${s.pf_reg}</td><td>${s.pa_reg}</td><td>${E(s.post)}</td><td>${E(s.home)}</td><td>${E(s.away)}</td></tr>`).join('')}</tbody></table><p class="small">Home/away here follows this section's own definitions, which can differ from the 1999+ table in Stats Database.</p></div>`; }
  const yrs=[...new Set(g.games.map(x=>x.season))].sort((a,b)=>b-a);
  h+=`<div class="card"><h3>Game-by-game before 1999 (${g.games.length}) — tap a column to sort</h3><div class="row2"><label>Season<select id="ogY"><option value="">All seasons</option>${yrs.map(y=>`<option>${y}</option>`).join('')}</select></label><label>Type<select id="ogT"><option value="">Regular + playoffs</option><option value="reg">Regular season</option><option value="post">Playoffs</option></select></label></div><input id="ogQ" placeholder="Filter opponent code, e.g. CHI"><div id="ogC"></div><table><thead><tr><th>Date</th><th>Season</th><th>Opp</th><th>Site</th><th>Result</th><th>Score</th><th>Check</th></tr></thead><tbody id="ogB"></tbody></table></div>`;
  document.getElementById('oldgames').innerHTML=h;
  const rg=()=>{ const y=ogY.value, ty=ogT.value, q=ogQ.value.trim().toUpperCase();
    const f=g.games.filter(x=>(!y||x.season==y)&&(!ty||(ty==='post'?x.playoff:!x.playoff))&&(!q||String(x.opp).includes(q)));
    ogC.innerHTML=`<b>${f.length} games</b>`;
    ogB.innerHTML=f.map(x=>`<tr><td>${E(x.date)}</td><td>${x.season}</td><td><b>${E(x.opp)}</b></td><td>${x.neutral?'Neutral':x.home?'Home':'Away'}</td><td><b>${E(x.result)}</b>${x.playoff?' <small>(playoff)</small>':''}</td><td>${x.pf}-${x.pa}</td><td><small>${vlabel(x.verification)}</small></td></tr>`).join('');
    if(window.nddTables) nddTables(document.getElementById('oldgames')); };
  [ogY,ogT,ogQ].forEach(el=>el.oninput=rg); rg();
  if(wantTab==='oldgames') showTab('oldgames',false);
})();

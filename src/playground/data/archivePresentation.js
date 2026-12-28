// Read-only catalogue presentation. Undiscovered identities never participate in search.
export function previewCompanionOwnedIds(state) {
  return state.playground.scenario==='fresh'?[]:['mossling','tidekit']
}
export function archiveMatches(entries,{category,query='',mode='All',group='All'}){
  const matches=entries.filter(entry=>
    (mode==='All'||(mode==='Discovered'?entry.discovered:!entry.discovered))&&
    (group==='All'||(entry.discovered&&entry.group===group))&&
    (entry.discovered?entry.name+' '+(entry.metadata??''):'Undiscovered entry').toLowerCase().includes(query.trim().toLowerCase()))
  const concealed=matches.filter(e=>!e.discovered)
  const visible=category==='Heroes'?matches:[...matches.filter(e=>e.discovered),...(concealed.length?[{id:'undiscovered-group',discovered:false,count:concealed.length}]:[])]
  return {matches,visible}
}

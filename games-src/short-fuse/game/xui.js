// ===================== xui.js: the add-on boxes on the page (switches, their jobs, their pieces) =====================
// Every box is off until switched on under "More"; the choice is remembered and the title names what is on.
const X_KEY='sf_boxes';
function xGet(){if(!UI.x)UI.x=lsGet(X_KEY,{});return UI.x}
function xOn(id){return !!xGet()[id]}
function jobList(){const o=[];for(let n=1;n<=66;n++)o.push(n);for(const b of XBOX)if(b.jobs&&xOn(b.id))o.push(...b.jobs);return o}
function jobStep(n,d){const l=jobList(),i=l.indexOf(n);return i<0?null:l[i+d]||null}
function xBoxes(){return XBOX.filter(b=>b.jobs&&xOn(b.id)).map(b=>[b.jobs[0],b.jobs[b.jobs.length-1],'Extra: '+b.nm])}
function xTitle(){const on=XBOX.filter(b=>xOn(b.id)).map(b=>b.nm);return on.length?`<p class="xon">Extras on: ${esc(on.join(', '))}</p>`:''}
function xSwitches(){return `<h2>${ico('plus')} Extra boxes</h2><div class="xsw">${XBOX.map(b=>`<div class="xrow"><span><b>${esc(b.nm)}</b><small>${b.jobs.length>1?'Jobs '+b.jobs[0]+' to '+b.jobs[b.jobs.length-1]:'Job '+b.jobs[0]}</small></span><button class="btn small${xOn(b.id)?' on':''}" data-a="xbox" data-x="${b.id}" data-v="${xOn(b.id)?0:1}" role="switch" aria-checked="${xOn(b.id)}" aria-label="${esc(b.nm)}">${xOn(b.id)?'On':'Off'}</button></div>`).join('')}</div>`}
function xToggle(id,v){const x=xGet(),b=XBOX.find(q=>q.id===id);if(+v)x[id]=+v;else delete x[id];lsSet(X_KEY,x);if(+v&&b.jobs){UI.setup.job=b.jobs[0]}fixSetup();sfx('select');renderStart()}

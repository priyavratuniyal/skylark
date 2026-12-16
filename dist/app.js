let saved=JSON.parse(localStorage.skylark||'[]')
topics.innerHTML=['Latest','Technology','AI','Careers','Culture'].map(t=>`<a href="#${t}">${t}</a>`).join('')
function toggle(i,el){
 saved=saved.includes(i)?saved.filter(x=>x!==i):[...saved,i]
 localStorage.skylark=JSON.stringify(saved)
 el.setAttribute('aria-pressed',saved.includes(i))
}
const mark=i=>`<button aria-label="Save story" aria-pressed="${saved.includes(i)}" onclick="toggle(${i},this)">${savedIcon.innerHTML}</button>`
function list(q=''){
 const t=location.hash.slice(1)
 grid.innerHTML=stories.map(([cat,title],i)=>{
 if(!t?i===0:t==='Saved'?!saved.includes(i):t==='Search'?!stories[i].join(' ').toLowerCase().includes(q.toLowerCase()):t!=='Latest'&&cat!==t)return ''
 return `<a href="#${i}"><img src="${i}.jpg" alt=""><b>${cat}</b><h3>${title}</h3></a>`
 }).join('')||(t==='Saved'?'Bookmark a story to save it on this device.':'No matches. Try another topic.')
}
function render(){
 topics.classList.remove('open')
 let t=location.hash.slice(1)
 scrollTo(0,0)
 if(/^[0-7]$/.test(t)){
 let [cat,title,deck,...body]=stories[t]
 page.innerHTML=`<article><div class=line><a href="#Latest">← All stories</a>${mark(+t)}</div><b>${cat} / Issue 01</b><h1>${title}</h1><aside>${deck}</aside><img src="${t}.jpg" alt="">${body.map(p=>'<p>'+p+'</p>').join('')}<hr><a href="#${(+t+1)%8}"><b>Next story →</b><h3>${stories[(+t+1)%8][1]}</h3></a></article>`
 return
 }
 if(!['Technology','Careers','Culture','AI','Search','Saved','Latest',''].includes(t)){location.hash='';return}
 page.innerHTML=(!t?`<div class=line><small>Women in technology</small><small>Issue № 01</small></div><div class=hero><div class=copy><b>✦　Cover story　 /　 AI</b><h1>Who gets to teach the <em>machines?</em></h1><p>${stories[0][2]}</p><a class=pill href="#0">Read the story　↗</a>${mark(0)}</div><a href="#0" class=cover><img src="0.jpg" alt="Cover portrait in blue light"><span class=orbit></span><span class=star>✦</span></a></div>`:'')+`<div class=line><h2>${t||'The latest'}</h2>${t?'':'<a href="#Latest">View all ↗</a>'}</div>${t==='Search'?'<input aria-label="Search articles" placeholder="Search eight stories" oninput="list(this.value)">':''}<section id=grid></section>`
 list()
}
onhashchange=render
render()

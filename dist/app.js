const $ = selector => document.querySelector(selector)
const book = $('#book')
const panel = $('#panel')
const reader = $('#reader')
const controls = $('#controls')
const compact = matchMedia('(max-width: 820px), (max-aspect-ratio: 1/1), (max-height: 530px)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const two = n => String(n).padStart(2, '0')
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`
const logo = $('#brand').innerHTML
const archive = stories.map(([category, title, deck, ...body], id) =>
  ({ id, category, title, deck, body, image: id + '.jpg', alt: '' }))
const all = [...issue, ...archive]
const isOld = s => typeof s.id === 'number'
const series = s => isOld(s) ? archive : issue
const folio = s => 4 + series(s).indexOf(s) * 4
const route = () => location.hash.slice(1)
const order = ['', 'Latest', ...issue.flatMap(s => [s.id, s.id+'-read']), 'Credits',
  'Archive', ...archive.flatMap(s => [String(s.id), s.id+'-read'])]
let saved = []
let state
let zoom = false
let query = ''
try {
  const ids = JSON.parse(localStorage.skylark || '[]')
  saved = all.filter(s => ids.includes(s.id)).map(s => s.id)
} catch { /* Private browsing can restrict storage. */ }

function button(action, label, content, extra='') {
  return `<button type="button" data-action="${action}" aria-label="${label}" title="${label}" ${extra}>${content}</button>`
}
function bookmark(s) {
  const selected = saved.includes(s.id)
  return button('save:'+s.id, selected ? 'Remove bookmark' : 'Bookmark story',
    icon('bookmark'), `class="mark" aria-pressed="${selected}"`)
}
function toggleSave(id) {
  const s = all.find(x => String(x.id) === id)
  if (saved.includes(s.id)) saved = saved.filter(key => key !== s.id)
  else saved.unshift(s.id)
  try { localStorage.skylark = JSON.stringify(saved) } catch {}
  document.querySelectorAll('[data-action="save:'+id+'"]').forEach(el => {
    el.outerHTML = bookmark(s)
  })
  if (panel.open) results()
  $('#status').textContent = saved.includes(s.id) ? 'Story saved' : 'Bookmark removed'
}
function photo(s) {
  return `<img src="${s.image}" draggable="false" alt="${s.alt}">`
}
function credit(index) {
  const [name, url] = photos[index]
  return `<a class="credit" href="${url}" target="_blank" rel="noopener">Photo · ${name} / Unsplash</a>`
}
function page(cls, content) { return `<section class="leaf ${cls}">${content}</section>` }
function openLink(href, label) {
  return `<a class="open" href="#${href}">${label}<span>${icon('arrow')}</span></a>`
}
function cover() {
  return page('cover-copy', `
    ${logo}
    <div class="rule small"><span>Volume 02</span><span>Independent magazine</span></div>
    <h1>The<br><em>Heights</em><br>Issue</h1>
    <div class="cover-foot"><p>Eight stories of women<br>reaching new heights.</p>
    ${openLink('Latest','Open issue')}</div>`) +
    page('cover-photo', `<a href="#Latest" aria-label="Open the Heights Issue">
    <img src="cover.jpg" fetchpriority="high" draggable="false" alt="A woman lifting her face against a blue sky, her hair caught in the wind">
    <span class="barcode" aria-hidden="true">SKYLARK &nbsp; 02 — 08</span></a>`)
}
const letter = `<p>How do you measure height? For a mountaineer, there’s a number on a map. For a freediver, turn the map upside down.</p>
  <p>For this issue we went looking for other units. Inches of recording tape in a composer’s hands. A seedling tall enough to survive a dry spell. Ninety-nine seconds at a yellow gate in Tennessee.</p>
  <p>Here are eight ways to measure a life. Start anywhere.</p>`
function row(s) {
  return `<li><a href="#${s.id}"><span>${two(folio(s))}</span><div>${s.title}<small>${s.category}</small></div></a></li>`
}
function contents(old) {
  const intro = old ? `<a class="mini-logo" href="#">${logo}</a>
    <img src="0.jpg" alt="Blue-lit portrait from the first issue">
    <h2>Women in <i>tech</i></h2>
    <p>Our first issue follows women working on the machinery of modern life, from the chips in your computer to the systems that decide who gets credit at work.</p>
    ${openLink('','Current issue')}` :
    `<div class="rule small">From the editor <span>02</span></div>
    <img src="letter.jpg" alt="A woman above a mountain lake, hair blowing across her face">
    <h2>Dear <i>reader,</i></h2>${letter}`
  return page('letter',intro) + page('index',`
    <div class="rule small">Skylark by her <span>Vol. ${old?'01':'02'}</span></div>
    <h1>Contents</h1>
    <ol>${(old?archive:issue).map(row).join('')}</ol>
    <div class="index-links small">
    ${old?'<a href="#Latest">The Heights Issue</a>':'<a href="#Credits">Photo credits</a><a href="#Archive">Issue 01</a>'}
    </div>`)
}
function credits() {
  return page('closing',`<img src="letter.jpg" alt="Windblown hair above a mountain lake">
    <div>${icon('bird')}<h2>Until<br><i>next time.</i></h2></div>`) +
    page('index credits',`<div class="rule small">Skylark by her <span>36</span></div>
    <h1>Photography</h1><p>All photographs via Unsplash. Images illustrate the themes of the stories. Featured people are not pictured.</p>
    <ol>${photos.map(([name,url],i)=>`<li><a target="_blank" rel="noopener" href="${url}"><span>${i<2?['Cover','Letter'][i]:two(folio(issue[i-2]))}</span>${name}</a></li>`).join('')}</ol>
    <div class="index-links small"><a href="#">Back to cover</a><a href="#Archive">Explore Issue 01</a></div>`)
}

// Each opening has its own type treatment and photographic composition.
const headlines = {
  everest:'One place<br>left on<br><i>Everest</i>',
  valaida:'The trouble<br>with<br><i>“Little<br>Louis”</i>',
  deep:'A second life at<br><i>101</i><br>metres',
  seedling:'Pay me<br>when the<br><i>tree lives</i>',
  fossils:'A brief history<br>of prehistoric<br><i>poo</i>',
  tape:'The future<br>came on<br><i>sticky tape</i>',
  papad:'The<br>boardroom<br>was a<br><i>rooftop</i>',
  barkley:'The race<br>where you<br><i>tear up<br>books</i>'
}
const quotes = [
  'That chain of paperwork belongs in the photograph too.',
  'There is only one mouth available.',
  'Every metre down incurred a debt of one metre up.',
  'A tree planting makes a handsome photograph.',
  'A cabinet of separate specimens begins to look like a food web.',
  'A beat can fall off the desk.',
  'A bag may be the smallest annual report you can hold in one hand.',
  'A whole historic finish could fit in the difference between two pockets.'
]
function intro(s, mobile) {
  const number = folio(s)
  const title = page('title-page', `
    <div class="running small"><a href="#${isOld(s)?'Archive':'Latest'}">${two(number)} &nbsp; / &nbsp; ${s.category}</a>${bookmark(s)}</div>
    <h1 aria-label="${s.title}">${headlines[s.id] || s.title}</h1>
    <div class="deck"><p>${s.deck}</p>${mobile ? '' : openLink(s.id+'-read','Read story')}</div>`)
  const art = page('plate', `${photo(s)}${isOld(s)?'':credit(issue.indexOf(s)+2)}`)
  return mobile || series(s).indexOf(s)%2===0 ? title+art : art+title
}
function paragraphs(s, from, to) {
  return s.body.slice(from,to).map((p,i) => i+from===s.heading ? `<h2>${p}</h2>` : `<p>${p}</p>`).join('')
}
function source(s) {
  return s.source ? `<aside><a href="${s.source[1]}" target="_blank" rel="noopener">Source · ${s.source[0]}</a></aside>` : ''
}
function following(s) {
  const next = series(s)[series(s).indexOf(s)+1]
  if (next) return openLink(next.id,'Next story')
  return isOld(s) ? openLink('','Back to cover') : openLink('Credits','Credits')
}
function textSpread(s) {
  const n = folio(s)+2
  let cut = 1
  while(cut < s.body.length-1 && s.body.slice(0,cut).join('').length < s.body.join('').length*.385) cut++
  if (cut-1 === s.heading) cut--
  if (s.id === 'everest') cut = 3
  const quote = quotes[issue.indexOf(s)]
  return page('prose',`
    <div class="running small"><a href="#${s.id}">${s.title}</a>${bookmark(s)}</div>
    <div class="copy opening">${paragraphs(s,0,cut)}</div>
    ${quote?`<blockquote>“${quote}”</blockquote>`:''}
    <div class="foot small">${two(n)}<span>Skylark by her</span></div>`) +
    page('prose',`
    <div class="running small">${s.category} <span>Issue ${isOld(s)?'01':'02'}</span></div>
    <div class="copy">${paragraphs(s,cut)}${source(s)}</div>
    <div class="foot">${following(s)}<span class="small">${two(n+1)}</span></div>`)
}
function mobileStory(s) {
  return intro(s,true) + `<div class="copy opening">${paragraphs(s,0)}${source(s)}${following(s)}</div>`
}

function showPanel(type) {
  const search = type==='Search'
  panel.dataset.kind = type
  panel.innerHTML = `<div class="panel-head"><h2 id="panel-title">${search?'Search':'Saved stories'}</h2>
    ${button('close','Close',icon('close'))}</div>
    ${search?'<input type="search" placeholder="Search both issues" aria-label="Search both issues">':''}
    <div id="results"></div>`
  if (search) {
    const input = $('input')
    input.value = query
    input.oninput = () => { query=input.value; results() }
  }
  results()
  panel.showModal()
  if (search) $('input').focus()
}
function results() {
  const search = panel.dataset.kind==='Search'
  const items = search ? all.filter(s => [s.title,s.category,s.deck,...s.body].join(' ').toLowerCase().includes(query.trim().toLowerCase())) :
    saved.map(id=>all.find(s=>s.id===id))
  $('#results').innerHTML = items.map(s=>`<div class="result"><a href="#${s.id}">
    <small>Vol. ${isOld(s)?'01':'02'} · ${s.category}</small>${s.title}</a>${bookmark(s)}</div>`).join('') ||
    `<p>${search?'No results. Try another topic.':'Tap the bookmark on a story to keep it here on this device.'}</p>`
}
panel.addEventListener('click',event=>{
  if (event.target.closest('a')) panel.close()
  if (event.target===panel) {
    const r=panel.getBoundingClientRect()
    if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) panel.close()
  }
})
function navigate(key) {
  if (route() === key) reader.scrollTop = 0
  else location.hash=key
}
function turn(step) {
  if (panel.open) return
  const i = state.keys.indexOf(state.key)
  if (step<0 && !i) return
  navigate(state.keys[i+step] ?? '')
}
function toolbar() {
  const {key,s,reading,old,mobile,keys} = state
  const n = s && folio(s)+(reading?2:0)
  const label = s ? (mobile ? 'p. '+two(n) : two(n)+' — '+two(n+1)) :
    key==='Credits' ? 'Credits' : key==='Archive'?'Vol. 01':key?'Contents':'Cover'
  const index = keys.indexOf(key)
  const progress = old ? (index-keys.indexOf('Archive')+1)/(keys.length-keys.indexOf('Archive')) :
    (index+1)/keys.indexOf('Archive')
  controls.innerHTML = `
    <div class="left-tools"><a class="contents" href="#${key==='Latest'||key==='Archive'?'':old?'Archive':'Latest'}" aria-label="${key==='Latest'||key==='Archive'?'Cover':'Contents'}">
      ${icon('lines')}<span>${key==='Latest'||key==='Archive'?'Cover':'Contents'}</span></a>
      <a class="archive" href="#${old?'Latest':'Archive'}">${old?'Issue 02':'Archive'}</a></div>
    <div class="nav-center">
      ${button('prev','Previous page',icon('arrow'),index?'':'disabled')}
      <div class="location"><span>${label}</span><div class="track" style="--progress:${progress*100}%"></div></div>
      ${button('next',index===keys.length-1?'Return to cover':'Next page',icon('arrow'))}
    </div>
    <div class="tools">
      ${button('Search','Search',icon('search'))}
      ${button('Saved','Saved stories',icon('bookmark'))}
      ${button('zoom',zoom?'Book view':'Large text view',zoom?'Aa−':'Aa+', 'aria-pressed="'+zoom+'"')}
      ${document.fullscreenEnabled ? button('screen','Toggle full screen',icon(document.fullscreenElement?'shrink':'expand')):''}
    </div>`
}

function flip(previous, forward) {
  const side = forward ? 'lastElementChild':'firstElementChild'
  const back = forward ? 'firstElementChild':'lastElementChild'
  const turning = document.createElement('div')
  turning.className='turn '+(forward?'forward':'back')
  turning.inert=true
  const face=previous[side]
  const reverse=book.firstElementChild[back].cloneNode(true)
  const under=previous[back]
  under.classList.add('under')
  if (!forward) under.classList.add('right')
  face.classList.add('face')
  reverse.classList.add('reverse')
  turning.append(face,reverse)
  book.append(under,turning)
  under.inert=true
  const rotation=turning.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+(forward?-180:180)+'deg)'}],
    {duration:560,easing:'cubic-bezier(.25,.55,.27,1)'})
  rotation.onfinish=()=>{under.remove();turning.remove()}
}

function render(animate=true) {
  const raw = route()
  if (['Saved','Search'].includes(raw)) {
    history.replaceState(null,'','#')
    render(false)
    showPanel(raw)
    return
  }
  const story = all.find(s=>String(s.id)===raw.replace(/-read$/,''))
  const mobile = compact.matches || zoom
  const keys = mobile ? order.filter(k=>!k.endsWith('-read')) : order
  const reading = !!story && !mobile && raw.endsWith('-read')
  const key = story ? String(story.id)+(reading?'-read':'') : order.includes(raw)?raw:
    archive.some(s=>s.category===raw)?'Archive':'Latest'
  const old = story ? isOld(story) : key==='Archive'
  const previous=book.firstElementChild
  const before=state
  state={key,s:story,reading,mobile,old,keys}
  if(panel.open) panel.close()
  const title = story?.title || ({Latest:'Contents',Archive:'Women in tech',Credits:'Photography'})[key] || 'The Heights Issue'
  document.title = title + ' — Skylark by her'
  const type = !key?'cover':story?(reading?'reading':'feature'):key==='Credits'?'end':'contents-spread'
  const markup = story ? (mobile?mobileStory(story):reading?textSpread(story):intro(story,false)) :
    !key?cover():key==='Credits'?credits():contents(old)
  reader.className=mobile?'single':'desktop'
  book.className=type + (old?' old':'')
  book.dataset.story=story?.id??''
  book.innerHTML=`<div class="spread">${markup}</div>`
  reader.scrollTop=0
  toolbar()
  $('#status').textContent=title+(reading?', article text':'')
  if (!previous || !animate || reduced.matches || before.mobile!==mobile) return
  const forward = keys.indexOf(key)>keys.indexOf(before.key)
  if (mobile) {
    book.animate([{opacity:.3,transform:'translateX('+(forward?6:-6)+'%)'},{opacity:1,transform:'none'}],{duration:245})
  } else flip(previous,forward)
}

document.addEventListener('click', e=>{
  const action = e.target.closest('button')?.dataset.action
  if (!action) return
  if (action.startsWith('save:')) toggleSave(action.slice(5))
  if (action==='Search'||action==='Saved') showPanel(action)
  if (action==='close') panel.close()
  if (action==='next'||action==='prev') turn(action==='next'?1:-1)
  if (action==='zoom') { zoom=!zoom; render(false) }
  if (action==='screen') {
    if (document.fullscreenElement) document.exitFullscreen()
    else document.documentElement.requestFullscreen().catch(()=>{})
  }
})
document.addEventListener('keydown', e=>{
  if (panel.open || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
    e.preventDefault()
    turn(e.key==='ArrowRight'?1:-1)
  }
})
let start
reader.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
reader.addEventListener('touchend',e=>{
  if (!start || e.touches.length) return
  const dx=e.changedTouches[0].clientX-start.clientX
  const dy=e.changedTouches[0].clientY-start.clientY
  if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.8) turn(dx<0?1:-1)
  start=null
},{passive:true})
window.onhashchange=()=>render()
compact.addEventListener('change',()=>render(false))
document.addEventListener('fullscreenchange',toolbar)
render(false)

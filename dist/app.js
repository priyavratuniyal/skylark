const $ = selector => document.querySelector(selector)
const page = $('#page')
const nav = $('#nav')
const menu = $('#menu')
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`
const archive = stories.map(([category, title, deck, ...body], id) =>
  ({ id, category, title, deck, body, image: id + '.jpg', alt: '' }))
const all = [...issue, ...archive]
const features = [issue[0], issue[2], issue[1], issue[7]]
const topics = ['The Issue', 'Adventure', 'Culture', 'Sport', 'Planet', 'Society', 'Archive']
nav.innerHTML = topics.map((name, i) => `<a href="#${i ? name : ''}">${name}</a>`).join('')
let slide = 0
let view = 'tiles'
let saved = []
let query = ''
try {
  const stored = JSON.parse(localStorage.skylark || '[]')
  saved = all.filter(s => stored.includes(s.id)).map(s => s.id)
  if (localStorage.skylarkView === 'lines') view = 'lines'
} catch { /* Browsers with storage disabled can use session-only saves. */ }

const two = n => String(n).padStart(2, '0')
const route = () => location.hash.slice(1)
const isOld = story => typeof story.id === 'number'
const picture = (s, loading = 'lazy') =>
  `<img src="${s.image}" alt="${s.alt}" loading="${loading}" data-id="${s.id}">`
const mark = s => `<button class="mark" data-save="${s.id}" aria-pressed="${saved.includes(s.id)}"
  aria-label="Save story: ${s.title}">${icon('bookmark')}</button>`

function toggleSave(button) {
  const story = all.find(s => String(s.id) === button.dataset.save)
  if (saved.includes(story.id)) saved = saved.filter(id => id !== story.id)
  else saved.unshift(story.id)
  try { localStorage.skylark = JSON.stringify(saved) } catch {}
  button.setAttribute('aria-pressed', saved.includes(story.id))
  $('#library').classList.toggle('full', !!saved.length)
  if (route() === 'Saved') fill()
}

function setMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
  menu.innerHTML = icon(open ? 'close' : 'lines')
}
menu.onclick = () => setMenu(!nav.classList.contains('open'))
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false) })
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false)
  if (e.target.closest('a[href="#"]')) { slide = 0; if (!route()) showCover(0) }
  const button = e.target.closest('button')
  if (!button) return
  if (button.dataset.save != null) toggleSave(button)
  if (button.dataset.step) showCover(+button.dataset.step)
  if (button.dataset.view) {
    view = button.dataset.view
    try { localStorage.skylarkView = view } catch {}
    fill()
  }
})

const stamp = `<svg class="stamp" viewBox="0 0 120 120" aria-label="Women reaching new heights" role="img">
  <circle cx="60" cy="60" r="59" fill="var(--lime)"/>
  <path id="ring" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1 -86 0" fill="none"/>
  <text><textPath href="#ring" textLength="269">WOMEN REACHING ✳ NEW HEIGHTS ✳ </textPath></text>
  <path d="M26 51Q45 53 57 61L40 28Q58 37 68 55Q74 46 82 49L93 53L81 55Q67 75 35 87L51 68Z"/>
</svg>`

function showCover(step) {
  slide = (slide + step + features.length) % features.length
  const s = features[slide]
  const title = s.split ? s.title.replace(s.split, '<br>' + s.split) : s.title
  $('#cover-copy').innerHTML = `${picture(s,'eager')}
    <div class="headline frame">
      <div class="kicker"><span>Issue 02</span> ${slide ? s.category : 'Cover story'}</div>
      <h1><a href="#${s.id}">${title}</a></h1>
      <p>${s.deck}</p>
      <a class="cta" href="#${s.id}">Read story ${icon('arrow')}</a>
    </div>`
  $('#progress').innerHTML = `${two(slide+1)} <i style="--n:${(slide+1)*100/features.length}%"></i> ${two(features.length)}`
}

function cover() {
  page.innerHTML = `<section class="hero" aria-label="Featured stories" aria-roledescription="carousel">
    <div id="cover-copy" aria-live="polite"></div>${stamp}
    <div class="pager"><span id="progress"></span>
      <button aria-label="Previous feature" data-step="-1">${icon('arrow')}</button>
      <button aria-label="Next feature" data-step="1">${icon('arrow')}</button>
    </div></section>`
  showCover(0)
  const hero = $('.hero')
  let start
  hero.ontouchstart = e => { start = e.touches[0] }
  hero.ontouchend = e => {
    const end = e.changedTouches[0]
    const dx = end.clientX - start.clientX
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)*1.5)
      showCover(dx < 0 ? 1 : -1)
  }
}

function fill() {
  const key = route()
  let items = issue
  if (!key) items = issue.slice(1)
  else if (key === 'Archive') items = archive
  else if (key === 'Saved') items = saved.map(id => all.find(s => s.id === id))
  else if (key === 'Search') items = all.filter(s =>
    [s.title, s.category, s.deck, ...s.body].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  else if (key !== 'Latest') items = all.filter(s => s.category === key)
  const grid = $('#grid')
  grid.className = view
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view))
  grid.innerHTML = items.map(s => `<div class="card">
    <a href="#${s.id}"><div class="art">${picture(s)}</div>
    <div class="info"><div class="label">${s.category} · Issue ${isOld(s)?'01':'02'}</div>
    <h3>${s.title}</h3><p>${s.deck}</p></div></a>${mark(s)}</div>`).join('') ||
    `<p class="empty">${key === 'Saved' ? 'Use the bookmark icon to save stories on this device.' : 'No matches. Try another name or topic.'}</p>`
}

function listing(key) {
  const label = {Archive:'Issue 01 — Women in tech', Latest:'The Heights Issue', Saved:'Saved stories',
    Search:'Search Skylark'}[key] || key || 'The Edit'
  if (!key) cover()
  const section = document.createElement('section')
  section.className = 'collection frame'
  section.innerHTML = `<div class="bar">
    <h2>${icon('burst')}${label}</h2>
    <div class="switch">
      <button data-view="tiles" aria-label="Grid view">${icon('tiles')}</button>
      <button data-view="lines" aria-label="List view">${icon('lines')}</button>
    </div></div>
    ${key === 'Search' ? '<input type="search" placeholder="Search both issues by name, story or topic" aria-label="Search all stories">' : ''}
    <div id="grid"></div>
    <a class="end" href="#${key==='Archive'?'Latest':'Archive'}">${key==='Archive'?'Explore Issue 02':'Explore Issue 01 — Women in tech'} ${icon('arrow')}</a>`
  page.append(section)
  if (key === 'Search') {
    const input = $('input')
    input.value = query
    input.oninput = () => { query = input.value; fill() }
    input.focus({preventScroll:true})
  }
  fill()
}

function article(s) {
  const previous = isOld(s)
  const series = previous ? archive : issue
  const next = series[(series.indexOf(s)+1) % series.length]
  page.innerHTML = `<article class="frame">
    <div class="article-top"><a href="#${previous?'Archive':'Latest'}">${icon('arrow')} Issue ${previous?'01':'02'}</a>${mark(s)}</div>
    <div class="intro"><div><span class="label">${s.category}</span>
      <h1>${s.title}</h1><p>${s.deck}</p></div>
      <figure>${picture(s,'eager')}${previous?'':'<figcaption>AI-generated editorial illustration</figcaption>'}</figure>
    </div>
    <div class="body">
      ${s.body.map((p,i) => i===s.heading ? `<h2>${p}</h2>` : `<p>${p}</p>`).join('')}
      ${s.source ? `<aside>Source <a href="${s.source[1]}" target="_blank" rel="noopener">${s.source[0]} ↗</a></aside>` : ''}
      <a class="next" href="#${next.id}"><span class="label">Read next →</span>${next.title}</a>
    </div></article>`
}

function render() {
  setMenu(false)
  const key = route()
  const story = all.find(s => String(s.id) === key)
  if (!story && key && !['Latest','Archive','Saved','Search', ...all.map(s => s.category)].includes(key)) {
    location.replace('#')
    return
  }
  document.title = (story?.title || key || 'Women reaching new heights') + ' — Skylark by her'
  $('#library').classList.toggle('full', !!saved.length)
  const active = story ? (isOld(story)?'Archive':story.category) : key === 'Latest' ? '' : key
  nav.querySelectorAll('a').forEach(a => {
    if (a.hash.slice(1) === active) a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  })
  page.replaceChildren()
  if (story) article(story)
  else listing(key)
  window.scrollTo(0,0)
}
window.onhashchange = render
render()

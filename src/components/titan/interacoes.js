import { esquecerConsentimento } from '@/lib/analytics/consentimento'
import catalog from './equipment.json'

export function iniciar(root) {
const control = new AbortController()
const cleanups = []
function observar(...args) {
 const observer=new IntersectionObserver(...args)
 cleanups.push(()=>observer.disconnect())
 return observer
}

const $ = (selector,container = root)=>container.querySelector(selector)
const $$ = (selector,container = root)=>Array.from(container.querySelectorAll(selector))
const listen = (el,type,fn,options={})=>el?.addEventListener(type,fn,{...options,signal:control.signal})
const normalized = str=>str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
listen($('#revise-cookies'), 'click', esquecerConsentimento)
const current = root.dataset.slug
const getItem = slug=>catalog.find(c=>c.slug===slug)
const noMotion=matchMedia('(prefers-reduced-motion: reduce)')
const header=$('#header'), hamburger=$('#hamburger'), more=$('#equip-toggle'), mega=$('#equip-menu')
const navAnchors=$$('.navlink').map(a=>[a, a.hash?document.getElementById(a.hash.substring(1)):a===more?$('#equipamentos'):null]).filter(v=>v[1]&&root.classList.contains('home'))
function onScroll(){
 header.classList.toggle('solid',scrollY>18)
 const pos=header.clientHeight+120
 navAnchors.forEach(([a,el])=>{
  const box=el.getBoundingClientRect()
  a.classList.toggle('active',box.top<=pos&&box.bottom>pos)
 })
}
onScroll()

function equipMenu(open){
 mega.hidden=!open
 more.setAttribute('aria-expanded',String(open))
}
function mobileMenu(open){
 root.classList.toggle('menu-visible',open)
 hamburger.setAttribute('aria-expanded',String(open))
 hamburger.setAttribute('aria-label',open?'Fechar menu':'Abrir menu')
 if(!open)equipMenu(false)
}
listen(hamburger,'click',()=>mobileMenu(hamburger.getAttribute('aria-expanded')!=='true'))
listen(more,'click',()=>equipMenu(mega.hidden))
listen(document,'click',ev=>{
 if(ev.target.closest('a')||!header.contains(ev.target))mobileMenu(false)
})
listen(document,'keydown',ev=>{
 if(ev.key!=='Escape')return
 if(!mega.hidden){equipMenu(false);more.focus()}
 else if(root.classList.contains('menu-visible')){mobileMenu(false);hamburger.focus()}
})
listen(header,'focusout',ev=>{
 if(ev.relatedTarget&&!header.contains(ev.relatedTarget))mobileMenu(false)
})
listen(matchMedia('(max-width:1040px)'),'change',()=>mobileMenu(false))
const gallery=$('.gallery')
if(gallery){
 const dots=$$('[data-goto]'), frames=$$('.scene'), spot=$('.spotlight')
 let index=0
 function move(to){
  index=(to+dots.length)%dots.length
  gallery.dataset.slide=index
  frames.forEach((s,k)=>{
   s.classList.toggle('visible',k===index)
   s.setAttribute('aria-hidden',k!==index)
   dots[k].setAttribute('aria-pressed',k===index)
  })
  spot.href=dots[index].dataset.url
  $('#focus-name').textContent=dots[index].getAttribute('aria-label')
 }
 dots.forEach((button,k)=>listen(button,'click',()=>move(k)))
 $$('[data-advance]').forEach(button=>listen(button,'click',()=>move(index+Number(button.dataset.advance))))
 listen($('.switch'),'keydown',ev=>{
  if(['ArrowLeft','ArrowRight'].includes(ev.key)){
   ev.preventDefault();move(index+(ev.key==='ArrowRight'?1:-1));dots[index].focus()
  }
 })
 let sx=0,sy=0
 listen($('.hero'),'touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true})
 listen($('.hero'),'touchend',e=>{
  const {clientX:x,clientY:y}=e.changedTouches[0]
  if(Math.abs(x-sx)>55&&Math.abs(y-sy)<Math.abs(x-sx)*.55)move(index+(sx>x?1:-1))
 },{passive:true})

}
const aliases={'cadeira-odontologica':'cadeira dentista','pecas-de-mao':'alta rotacao caneta contra angulo micromotor turbina','ultrassom-profilaxia':'ultrassom profilaxia jato','bomba-de-vacuo':'succao sugador','raio-x':'raio x raios x radiografia','autoclave':'esterilizacao esterilizador','lavadora-ultrassonica':'cuba'}
const match=(name,slug,query)=>normalized(name+' '+(aliases[slug]||'')).includes(normalized(query))
if($('#equipamentos')){
 const filters=$$('[data-filter]'), search=$('#find'), cards=$$('.catalog .card'), expand=$('#expand')
 const compact=matchMedia('(max-width:700px)'), mid=matchMedia('(min-width:701px) and (max-width:1040px)')
 let filter='Todos', expanded=false, timer
 function update(){
  const limit=compact.matches||mid.matches?6:8
  const matches=cards.filter(el=>(filter==='Todos'||el.dataset.group===filter)&&match(getItem(el.dataset.key).name,el.dataset.key,search.value))
  const cut=!expanded&&!search.value&&filter==='Todos'
  cards.forEach(el=>{el.hidden=!matches.includes(el)||(cut&&matches.indexOf(el)>=limit)})
  filters.forEach(el=>el.setAttribute('aria-pressed',el.dataset.filter===filter))
  expand.hidden=matches.length<=limit||!!search.value
  expand.textContent=expanded?'Mostrar menos':'Ver todos os '+cards.length+' equipamentos'
  expand.setAttribute('aria-expanded',expanded)
  $('.no-results').hidden=matches.length>0
  $('#count').textContent=matches.length===1?'1 equipamento encontrado':matches.length+' equipamentos encontrados'
 }
 filters.forEach(el=>listen(el,'click',()=>{clearTimeout(timer);if(filter!==el.dataset.filter||search.value)track('equipment_filter_used',{group:el.dataset.filter});filter=el.dataset.filter;expanded=false;search.value='';update()}))
 listen(search,'input',()=>{filter='Todos';expanded=false;update();clearTimeout(timer);if(search.value.trim())timer=setTimeout(()=>track('equipment_filter_used',{source:'busca'}),500)})
 listen(expand,'click',()=>{
  expanded=!expanded;update()
  if(!expanded)$('#equipamentos').scrollIntoView()
  else cards[compact.matches||mid.matches?6:8]?.querySelector('a').focus({preventScroll:true})
 })
 listen(compact,'change',update);listen(mid,'change',update);update()
}
$$('.scan').forEach(btn=>listen(btn,'click',()=>{
 const open=btn.parentElement.classList.toggle('x-mode')
 btn.setAttribute('aria-pressed',open)
 $('span',btn).textContent=open?'Ver foto':'Ver raio X'
}))
$$('.questions').forEach(list=>$$('details',list).forEach(d=>listen(d,'toggle',()=>{
 if(d.open)$$('details',list).filter(e=>e!==d).forEach(e=>{e.open=false})
})))
// Apenas dados enumerados são liberados para medição. Nenhum pixel ou SDK é carregado.
const measured=new Set(['whatsapp_click','whatsapp_jeferson','whatsapp_jackson','equipment_selected','equipment_filter_used','triage_started','triage_completed','infrastructure_quote_requested','simulator_used','email_clicked','phone_clicked'])
function track(event,{equipment,source,group}={}){
 if(!measured.has(event)) return
 const safe={event}
 if(getItem(equipment)||['outro','infraestrutura'].includes(equipment))safe.equipment=equipment
 if(['simulador','infraestrutura','equipamento','site','triagem','contato','catalogo','busca','menu','destaque'].includes(source))safe.source=source
 if(['Todos','Esterilização','Ar e sucção','Consultório','Clínico e laboratório'].includes(group))safe.group=group
 const detail=Object.freeze(safe)
 window.dispatchEvent(new CustomEvent('jb:analytics',{detail}))
 if(window.jbAnalyticsConsent===true&&Array.isArray(window.dataLayer)) window.dataLayer.push({...safe})
}
listen(document,'click',ev=>{
 const a=ev.target.closest('a[href]')
 if(!a)return
 if(a.hostname==='wa.me'){
  // O nome de quem atende vem do próprio link (painel), não de um número fixo no código.
  const name=(a.dataset.name||'').toLocaleLowerCase('pt-BR')
  track('whatsapp_click',{source:a.dataset.source})
  if(name)track('whatsapp_'+name,{source:a.dataset.source})
 }else if(a.protocol==='mailto:')track('email_clicked')
 else if(a.protocol==='tel:')track('phone_clicked')
 else if(a.matches('.inspect,.card-help,.spotlight,#equip-menu a,.caption a:not([data-request])')){
  const equipment=a.closest('[data-key]')?.dataset.key||a.pathname.split('/')[1]
  if(getItem(equipment))track('equipment_selected',{equipment,source:a.matches('.spotlight')?'destaque':a.closest('#equip-menu')?'menu':'catalogo'})
 }
})
if($('#patients')){
 const axes=$$('.axis').map(el=>({range:$('[type=range]',el),field:$('[type=number]',el)}))
 const total=$('#total'), chart=$('#day-chart'),formula=$('#formula')
 let previous=36, touched=false
 function calculate(){
  const [p,d]=axes.map(row=>row.range.valueAsNumber)
  const n=p*d
  const valid=axes.every(row=>row.field.validity.valid)
  total.value=valid?n.toLocaleString('pt-BR'):'—'
  if(valid&&n!==previous&&!noMotion.matches)total.animate?.([{transform:'translateY(5px)',opacity:.6},{transform:'none',opacity:1}],{duration:200,easing:'ease-out'})
  previous=n
  $('.result span').textContent=!valid?'Revise os números acima.':n===1?'consulta potencialmente afetada':'consultas potencialmente afetadas'
  formula.textContent=!valid?'Use números inteiros de 1 a 100 pacientes e de 1 a 30 dias.':p+' '+(p===1?'paciente':'pacientes')+' por dia × '+d+(d===1?' dia':' dias')
  chart.hidden=!valid
  if(!valid)return
  while(chart.childElementCount>d)chart.lastElementChild.remove()
  while(chart.childElementCount<d)chart.append(document.createElement('b'))
  chart.style.setProperty('--amount',Math.sqrt(p/100))
  axes.forEach(({range})=>range.style.setProperty('--fill',100*(+range.value-1)/(+range.max-1)+'%'))
 }
 for(const {range,field} of axes){
  listen(range,'input',()=>{field.value=range.value;calculate()})
  listen(field,'input',()=>{if(field.validity.valid)range.value=field.value;calculate()})
  for(const input of [field,range])listen(input,'change',()=>{
   if(!touched&&axes.every(a=>a.field.validity.valid)){touched=true;track('simulator_used')}
  })
 }
 calculate()
}

function choiceEvents(group){
 const buttons=$$('button',group)
 buttons.forEach(button=>listen(button,'click',()=>{
  const was=button.getAttribute('aria-pressed')==='true'
  buttons.forEach(b=>b.setAttribute('aria-pressed',b===button&&!was))
 }))
}
const inline=$('.inline-choice')
if(inline)choiceEvents(inline)
if('IntersectionObserver' in window&&!noMotion.matches){
 const observer=observar(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.remove('pre');observer.unobserve(entry.target)}
 }),{rootMargin:'0px 0px 40px'})
 $$('.section>.wrap').forEach(el=>{
  if(el.getBoundingClientRect().top>innerHeight){
   el.classList.add('reveal','pre')
   observer.observe(el)
  }
 })
}

const pointing=matchMedia('(hover:hover) and (pointer:fine)')
$$('.workshot').forEach(box=>{
 listen(box,'pointermove',ev=>{
  if(!pointing.matches||noMotion.matches||ev.target.closest('button,#explorer')||box.classList.contains('exploring')||box.classList.contains('x-mode')){
   box.classList.remove('lens-active')
   return
  }
  const r=box.getBoundingClientRect()
  box.style.setProperty('--px',ev.clientX-r.left+'px')
  box.style.setProperty('--py',ev.clientY-r.top+'px')
  box.classList.add('lens-active')
 })
 listen(box,'pointerleave',()=>box.classList.remove('lens-active'))
})
// Motion is decorative. Reading and navigation never depend on it.
const light=()=>noMotion.matches||navigator.connection?.saveData||navigator.deviceMemory<=2
const quick=$('.quick'), lead=$('#inicio,.detail'), contact=$('#contato'),progress=$('.reading')
const plumbing=$('.office img'), stages=$$('.timeline li')
const infraSection=$('#infraestrutura'),inlineActions=$$('.process .btn,.infra .btn,.simulator .btn,.evaluation .btn,.caption .btn')
function updateQuick(height){
 if(!quick)return
 const hidden=innerWidth>700||lead.getBoundingClientRect().bottom>header.offsetHeight+55||contact.getBoundingClientRect().top<height+30||
  inlineActions.some(action=>{
   const r=action.getBoundingClientRect()
   return r.height>0&&r.bottom>header.offsetHeight&&r.top<height
  })
 if(quick.hidden!==hidden)quick.hidden=hidden
 if(!hidden&&infraSection){
  const r=infraSection.getBoundingClientRect(),visit=r.top<height*.62&&r.bottom>height*.38
  const action=$('a',quick),slug=visit?'infraestrutura':''
  if(action.dataset.request!==slug){
   action.dataset.request=slug
   action.lastChild.textContent=visit?'Solicitar visita técnica':'Solicitar assistência'
  }
 }
}
function viewPosition(){
 const top=scrollY, height=innerHeight
 progress.style.transform='scaleX('+Math.min(1,top/Math.max(1,document.documentElement.scrollHeight-height))+')'
 updateQuick(height)
 stages.forEach(el=>el.classList.toggle('passed',el.getBoundingClientRect().top<height*.82))
 if(gallery)gallery.style.translate=light()||innerWidth<701?'none':'0 '+Math.min(top*.1,78)+'px'
 if(plumbing){
  const box=plumbing.parentElement.getBoundingClientRect()
  if(light())plumbing.style.transform='none'
  else if(box.top<height&&box.bottom>0)plumbing.style.transform='scale(1.09) translateY('+((height/2-box.top-box.height/2)/(height+box.height)*7)+'%)'
 }
}
let ticking=false
function invalidate(){
 if(!ticking)requestAnimationFrame(()=>{ticking=false;if(!control.signal.aborted){onScroll();viewPosition()}})
 ticking=true
}
for(const event of ['scroll','resize','pageshow','load'])listen(window,event,invalidate,{passive:true})
if('ResizeObserver'in window){
 const resize=new ResizeObserver(invalidate)
 resize.observe(root)
 cleanups.push(()=>resize.disconnect())
}
listen(noMotion,'change',invalidate)
viewPosition()
if($('.view-3d')){
 const toggle=$('.view-3d'), box=$('#explorer'), model=$('#model'),status=$('.model-status')
 let dispose
 cleanups.push(()=>dispose?.())
 function reset(failed){
  dispose?.()
  dispose=null
  model.replaceChildren()
  box.hidden=true
  $('.product').classList.remove('exploring')
  toggle.setAttribute('aria-expanded','false')
  toggle.textContent='Explorar em 3D'
  status.textContent=failed?'3D indisponível neste dispositivo. A foto e o raio X continuam disponíveis.':'Foto do equipamento'
  status.classList.toggle('sr',!failed)
 }
 listen(model,'modelerror',()=>reset(true))
 listen(toggle,'click',async()=>{
  if(!box.hidden){reset(false);return}
  toggle.disabled=true
  toggle.textContent='Carregando…'
  status.classList.add('sr')
  status.textContent='Carregando modelo'
  try{
   const {mount}=await import('./autoclave.js')
   if(control.signal.aborted)return
   box.hidden=false
   $('.product').classList.remove('lens-active')
   $('.product').classList.add('exploring')
   dispose=await mount(model)
   if(control.signal.aborted){dispose?.();return}
   toggle.textContent='Voltar à foto'
   status.textContent='Modelo carregado. Arraste para girar ou selecione uma vista.'
   toggle.setAttribute('aria-expanded','true')
  }catch{reset(true)}
  finally{toggle.disabled=false;toggle.focus({preventScroll:true})}
 })
}

// Deslocamento pequeno e limitado à área visual. O teclado e o toque continuam com controles explícitos.
if(gallery){
 const hero=$('.hero')
 listen(hero,'pointermove',ev=>{
  if(light()||!pointing.matches)return
  const r=hero.getBoundingClientRect()
  gallery.style.setProperty('--drift-x',(ev.clientX/r.width-.5)*17+'px')
  gallery.style.setProperty('--drift-y',((ev.clientY-r.top)/r.height-.5)*15+'px')
 })
 listen(hero,'pointerleave',()=>{
  gallery.style.removeProperty('--drift-x')
  gallery.style.removeProperty('--drift-y')
 })
}
$$('.card').forEach(card=>listen(card,'pointermove',ev=>{
 if(light()||!pointing.matches)return
 const rect=card.getBoundingClientRect()
 card.style.setProperty('--turn-x',(.5-(ev.clientY-rect.top)/rect.height)*5+'deg')
 card.style.setProperty('--turn-y',((ev.clientX-rect.left)/rect.width-.5)*6+'deg')
}))

;(() => {
  const dialog = $('#assist')
  if (!dialog) return
  const one = selector => $(selector, dialog)
  const all = selector => $$(selector, dialog)
  const title = one('#modal-title'), back = one('.back'), search = one('#pick-search')
  const form = one('#identification'), notes = one('#other'), draft = one('#draft')
  const wa = one('#wa-triage'), copy = one('.copy')
  const panels = ['pick', 'symptoms', 'identification', 'review']
  const extras = {
    outro: {
      slug: 'outro', name: 'Outro equipamento',
      symptoms: ['Não liga', 'Não aquece', 'Vazamento', 'Faz barulho', 'Apresenta erro', 'Não funciona corretamente']
    },
    infraestrutura: {
      slug: 'infraestrutura', name: 'Infraestrutura de água e esgoto',
      symptoms: ['Consultório novo', 'Reforma ou adaptação', 'Instalação de equipamento', 'Pontos de água', 'Rede de esgoto', 'Outro projeto']
    }
  }
  const photoChoices = all('[data-eq]')
  const value = selector => one(selector).value.trim()
  const announce = (name, params) => {
    if (typeof track === 'function') track(name, params)
  }
  let selected, issue, direct, source, step, started, completed, quote, previous, recipient, trigger
  const infrastructure = () => selected === extras.infraestrutura
  const fromInline = eq => eq && eq.slug === current && inline
    ? $('[aria-pressed="true"]', inline)?.textContent.trim() : ''
  const findItem = slug => getItem(slug) || (Object.hasOwn(extras, slug) ? extras[slug] : null)

  function filter() {
    const query = search.value.trim()
    let count = 0
    photoChoices.forEach(button => {
      const key = button.dataset.eq
      button.hidden = key !== 'outro' && !match(button.textContent, key, query)
      if (!button.hidden && key !== 'outro') count++
    })
    one('#pick-count').textContent = count ? (count === 1 ? 'Uma opção encontrada.' : count + ' opções encontradas.') :
      'Nenhum resultado. Selecione Outro equipamento.'
    one('#pick-results').scrollTop = 0
  }

  function stage(no) {
    step = no
    const infra = infrastructure()
    const labels = ['Equipamento', infra ? 'Projeto' : 'Problema', infra ? 'Local' : 'Identificação', 'Atendimento']
    const headings = ['Qual é o equipamento?', infra ? 'O que você precisa instalar ou adaptar?' : 'Qual é o problema?',
      infra ? 'Onde será a visita?' : 'Detalhes do equipamento', 'Com quem quer falar?']
    panels.forEach((id, index) => { one('#' + id).hidden = no !== index + 1 })
    back.hidden = no === 1 || (direct && !started)
    one('.restart').hidden = !direct || started
    one('#step-label').textContent = direct ? 'Contato direto' : no + ' de 4 · ' + labels[no - 1]
    one('.t-progress').hidden = direct
    all('.t-progress span').forEach((part, index) => part.classList.toggle('t-filled', index < no))
    title.textContent = headings[no - 1]
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    title.focus({preventScroll: true})
  }

  function choose(eq, useInline = false) {
    if (selected !== eq) {
      selected = eq
      issue = ''
      form.reset()
      notes.setCustomValidity('')
      resetReview()
    }
    const infra = infrastructure()
    const choices = Array.from(new Set([...eq.symptoms, ...(infra ? [] : ['Manutenção preventiva', 'Outro problema'])]))
    const initial = useInline && fromInline(eq)
    if (initial && choices.includes(initial)) issue = initial
    one('#prompt').textContent = infra ? 'Água e esgoto para consultórios. O orçamento depende de uma visita técnica.' : eq.name
    const group = one('.t-options')
    group.replaceChildren()
    choices.forEach(text => {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = text
      button.setAttribute('aria-pressed', String(issue === text))
      listen(button, 'click', () => {
        issue = text
        $$('button', group).forEach(b => b.setAttribute('aria-pressed', String(b === button)))
        identify()
      })
      group.append(button)
    })
    if (initial && issue) identify()
    else stage(2)
  }

  function identify() {
    const infra = infrastructure()
    const custom = issue === 'Outro problema'
    one('#equipment-id').hidden = infra
    one('#t-unknown').hidden = selected !== extras.outro
    one('#t-location').hidden = !infra
    one('#t-summary').textContent = selected.name + ' · ' + issue
    one('#t-detail-label').textContent = custom ? 'Descreva o problema' : 'Observação'
    one('#t-detail-hint').hidden = custom
    notes.placeholder = infra ? 'O que a equipe precisa avaliar?' : custom ? 'O que você percebeu no aparelho?' : 'Quando começou? Há mais algum sinal?'
    notes.required = custom
    notes.setCustomValidity('')
    stage(3)
  }

  function messageBody() {
    if (direct) return selected ? 'Preciso de assistência técnica para ' + selected.name + '.' :
      'Vim pelo site e gostaria de falar com a equipe técnica da JB.'
    const lines = []
    if (infrastructure()) {
      lines.push('Gostaria de solicitar uma visita técnica para o orçamento de água e esgoto do consultório.',
        'Projeto: ' + issue)
      if (value('#t-city')) lines.push('Local: ' + value('#t-city'))
    } else {
      const equipment = selected === extras.outro ? value('#t-device') || selected.name : selected.name
      lines.push('Preciso de assistência técnica.',
        'Equipamento: ' + equipment,
        'Problema: ' + (issue === 'Outro problema' ? value('#other') : issue),
        'Marca: ' + (value('#t-brand') || 'não informada'),
        'Modelo: ' + (value('#t-model') || 'não informado'))
      if (value('#serial')) lines.push('Código ou série: ' + value('#serial'))
    }
    if (issue !== 'Outro problema' && value('#other')) lines.push('Observação: ' + value('#other'))
    return lines.join('\n')
  }

  function updateLink() {
    const message = draft.value.trim()
    const invalid = !message
    one('#t-empty').hidden = !invalid
    draft.setAttribute('aria-invalid', String(invalid))
    copy.disabled = invalid
    copy.removeAttribute('data-status')
    $('span', copy).textContent = 'Copiar'
    if (invalid) {
      wa.removeAttribute('href')
    delete wa.dataset.whatsapp
    delete wa.dataset.equipamento
      wa.setAttribute('aria-disabled', 'true')
      return
    }
    // A character limit may split the final emoji in a pasted message.
    const safe = message.toWellFormed ? message.toWellFormed() : message.replace(/[\ud800-\udfff]/gu, '\uFFFD')
    wa.dataset.whatsapp = direct ? 'contato' : 'diagnostico'
    wa.dataset.equipamento = selected?.slug || ''
    wa.href = 'https://wa.me/' + wa.dataset.number + '?text=' + encodeURIComponent(safe)
    wa.removeAttribute('aria-disabled')
  }

  function resetReview() {
    all('[data-tech]').forEach(el => { el.checked = false })
    one('#t-message').hidden = true
    one('#t-review-hint').hidden = false
    previous = recipient = draft.value = ''
    wa.removeAttribute('href')
    delete wa.dataset.whatsapp
    delete wa.dataset.equipamento
    wa.removeAttribute('data-number')
    wa.removeAttribute('data-name')
  }

  function prepare(input) {
    const text = messageBody()
    const name = input.dataset.tech
    const greeting = 'Olá, ' + name + '!'
    if (previous !== text) {
      draft.value = greeting + '\n' + text
    } else if (recipient !== name) {
      // Keep edits when the visitor changes the technician.
      const oldGreeting = 'Olá, ' + recipient + '!'
      draft.value = greeting + (draft.value.startsWith(oldGreeting)
        ? draft.value.slice(oldGreeting.length) : '\n' + draft.value)
    }
    previous = text
    recipient = name
    wa.dataset.name = name
    wa.dataset.number = input.value
    wa.dataset.source = direct ? 'contato' : 'triagem'
    wa.setAttribute('aria-label', 'Abrir WhatsApp de ' + name + ' em nova aba')
    one('#t-message').hidden = false
    one('#t-review-hint').hidden = true
    updateLink()
    if (!direct && !completed) {
      completed = true
      announce('triage_completed', {equipment: selected.slug, source})
    }
  }

  function start(button) {
    mobileMenu(false)
    trigger = button
    direct = button.hasAttribute('data-contact')
    selected = direct ? getItem(current) : null
    const preset = findItem(button.dataset.request)
    source = button.dataset.source === 'simulador' ? 'simulador' : preset?.slug === 'infraestrutura' ? 'infraestrutura' : current ? 'equipamento' : 'site'
    started = !direct
    completed = quote = false
    issue = search.value = ''
    filter()
    form.reset()
    resetReview()
    if (direct) return stage(4)
    announce('triage_started', {source})
    if (preset) choose(preset, true)
    else stage(1)
  }

  $$('[data-request], [data-contact]').forEach(button => listen(button, 'click', event => {
    event.preventDefault()
    if (!dialog.open) start(button)
  }))
  photoChoices.forEach(button => listen(button, 'click', () => {
    const item = findItem(button.dataset.eq)
    if (!item) return
    if (item !== selected && item !== extras.infraestrutura) announce('equipment_selected', {equipment: item.slug, source: 'triagem'})
    choose(item)
  }))
  listen(search, 'input', filter)
  listen(one('.skip-pick'), 'click', () => {
    direct = true
    resetReview()
    stage(4)
  })
  listen(one('.restart'), 'click', () => {
    direct = false
    started = true
    resetReview()
    announce('triage_started', {source})
    if (selected) choose(selected, true)
    else stage(1)
  })
  listen(notes, 'input', () => notes.setCustomValidity(''))
  listen(form, 'submit', event => {
    event.preventDefault()
    if (notes.required && !notes.value.trim()) {
      notes.setCustomValidity('Descreva o que você percebeu no equipamento.')
      notes.reportValidity()
      return
    }
    const checked = one('[data-tech]:checked')
    if (checked) prepare(checked)
    stage(4)
  })
  all('[data-tech]').forEach(input => listen(input, 'change', () => {
    if (input.checked) prepare(input)
  }))
  listen(draft, 'input', updateLink)
  listen(wa, 'click', event => {
    if (!wa.hasAttribute('href')) {
      event.preventDefault()
      draft.focus()
    } else if (!direct && infrastructure() && !quote && !event.defaultPrevented) {
      quote = true
      announce('infrastructure_quote_requested', {source: 'triagem'})
    }
  })
  listen(copy, 'click', async () => {
    const text = draft.value
    try {
      await navigator.clipboard.writeText(text)
      if (text !== draft.value || !dialog.open) return
      copy.dataset.status = 'success'
      $('span', copy).textContent = 'Copiado'
    } catch {
      if (text !== draft.value || !dialog.open) return
      draft.focus()
      draft.select()
      copy.dataset.status = 'info'
      $('span', copy).textContent = 'Selecionado'
    }
  })
  listen(back, 'click', () => {
    if (direct) {
      direct = false
      selected = null
      resetReview()
      stage(1)
    } else if (step === 4) identify()
    else stage(step - 1)
  })
  listen(one('.exit'), 'click', () => dialog.close())
  listen(dialog, 'click', event => {
    if (event.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close()
  })
  listen(dialog, 'close', () => {
    if (dialog.open) return
    selected = null
    issue = search.value = ''
    form.reset()
    resetReview()
    if (trigger?.getClientRects().length) trigger.focus({preventScroll: true})
  })
})();

// Galeria de filmes sem som. Mantém um vídeo ativo e carrega somente quando visível.
;(()=>{
 const film=$('.film')
 if(!film)return
 const movies=$$('video',film), buttons=$$('[data-film]'), view=$('.film-screen')
 const play=$('.play',film),progress=$('input',film),status=$('.film-info')
 let active=movies[0], visible=false, automatic=!light(), dragging=false, resumed=false, frameID
 cleanups.push(()=>{visible=false;cancelAnimationFrame(frameID);active.pause()})
 function repaint(){
  if(!isFinite(active.duration))return
  const pct=active.currentTime/active.duration
  progress.value=Math.round(pct*1000)
  progress.setAttribute('aria-valuetext',Math.round(100*pct)+'%')
  progress.style.setProperty('--elapsed',pct*100+'%')
  if(!active.paused&&visible)frameID=requestAnimationFrame(repaint)
 }
 function controls(){
  cancelAnimationFrame(frameID)
  play.setAttribute('aria-label',active.paused?'Reproduzir vídeo':'Pausar vídeo')
  $('path',play).setAttribute('d',active.paused?'M6 3 21 12 6 21Z':'M5 4h5v16H5zM14 4h5v16h-5z')
  repaint()
 }
 function request(){
  if(!active.poster)active.poster=active.dataset.poster
  if(!active.getAttribute('src'))active.src=active.dataset.video
  active.muted=true
 }
 function run(){
  const clip=active
  request()
  clip.play().catch(err=>{
   if(clip!==active||err.name==='AbortError')return
   controls()
  })
 }
 function visibility(){
  if(document.hidden||!visible){active.pause();return}
  if(!active.poster)active.poster=active.dataset.poster
  if(automatic&&!dragging)run()
 }
 if('IntersectionObserver'in window){
  observar(([entry])=>{
   visible=entry.isIntersecting&&entry.intersectionRatio>=.12
   visibility()
  },{threshold:[0,.12]}).observe(view)
 }else{visible=true;automatic=false;visibility()}
 listen(document,'visibilitychange',visibility)
 listen(noMotion,'change',()=>{automatic=!light();if(!automatic)active.pause();visibility()})
 for(const clip of movies){
  for(const event of ['playing','pause','loadeddata','seeked'])listen(clip,event,()=>{
   if(clip===active){if(event==='playing'||event==='loadeddata')status.textContent='';controls()}
  })
  listen(clip,'waiting',()=>{if(clip===active&&!dragging)status.textContent='Carregando vídeo…'})
  listen(clip,'error',()=>{if(clip===active){status.textContent='Vídeo indisponível. Use a ficha para ver a foto e os detalhes.';controls()}})
 }
 buttons.forEach((btn,index)=>listen(btn,'click',()=>{
  if(active===movies[index]){
   const caption=$('#caption-'+index)
   caption.hidden=!caption.hidden
   btn.setAttribute('aria-expanded',String(!caption.hidden))
   return
  }
  active.pause();active.hidden=true;active=movies[index];active.hidden=false
  buttons.forEach((b,j)=>{
   b.setAttribute('aria-expanded',j===index)
   $( '#caption-'+j).hidden=index!==j
  })
  active.poster=active.dataset.poster
  status.textContent=''
  progress.value=0;progress.style.setProperty('--elapsed','0%')
  if(active.readyState)active.currentTime=0
  controls();visibility()
  const pos=view.getBoundingClientRect()
  if(pos.top<header.clientHeight-20||pos.bottom>innerHeight-34)view.scrollIntoView({block:'center'})
 }))
 listen(play,'click',()=>{
  automatic=active.paused
  if(automatic)run()
  else active.pause()
 })
 function seek(pct){
  request()
  const clip=active
  const change=()=>{
   if(clip!==active)return
   clip.currentTime=Math.max(0,Math.min(clip.duration-.04,pct*clip.duration))
   repaint()
  }
  if(clip.readyState)change()
  else{clip.preload='auto';listen(clip,'loadedmetadata',change,{once:true})}
 }
 listen(progress,'input',()=>{
  const pct=progress.valueAsNumber/1000
  automatic=false;active.pause();seek(pct)
 })
 let startX,offset
 listen(view,'pointerdown',ev=>{
  if(ev.button!==0||dragging)return
  view.setPointerCapture(ev.pointerId)
  startX=ev.clientX;offset=active.readyState?active.currentTime/active.duration:0
  resumed=!active.paused;dragging=true;active.pause()
 })
 listen(view,'pointermove',ev=>{
  if(!dragging||!view.hasPointerCapture(ev.pointerId))return
  seek((offset+(ev.clientX-startX)/view.clientWidth+2)%1)
 })
 function stop(ev){
  if(!dragging)return
  dragging=false
  const tap=Math.abs(ev.clientX-startX)<5&&ev.type==='pointerup'
  automatic=tap?!resumed:resumed&&!light()
  if(automatic)run()
 }
 for(const event of ['pointercancel','pointerup','lostpointercapture'])listen(view,event,stop)
})()

return () => {
 control.abort()
 for (const cleanup of cleanups) cleanup()
}
}

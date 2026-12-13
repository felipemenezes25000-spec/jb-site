// Os templates recebem os dados editoriais versionados com o site e a identidade
// pública da JB (painel → `empresaDasConfiguracoes`). Não interpolar dados de
// formulários, parâmetros de URL ou conteúdo externo. Todo valor vindo do painel
// passa por `esc` antes de entrar no HTML.
import 'server-only'
import { SITE_URL as site } from '@/lib/seo'
import { SETTING_DEFAULTS } from '@/lib/settings'
import {
 empresaDasConfiguracoes,
 entidadeDaEmpresa,
 idDaEmpresa,
 nomesDosAtendentes,
} from '@/lib/empresa-publica'
import equipment from './equipment.json'
import conteudo from './conteudo-equipamentos.json'
import legal from './legal.json'
import {makeModal} from './modal.mjs'
import {paginasInstitucionais} from './institucional.mjs'
import biblioteca from '@/conteudo/perguntas-editoriais.json'
import { publicadas, ROTAS_FIXAS, rotasQuePublicamPerguntas } from '@/lib/perguntas-editoriais'

/* Perguntas da biblioteca editorial: só as publicadas, que passaram pelos
   portões de @/lib/perguntas-editoriais (revisor, data real, sem bloqueio). */
const ROTAS_COM_PERGUNTAS = rotasQuePublicamPerguntas([...ROTAS_FIXAS, ...equipment.map(e=>'/'+e.slug)])
const PERGUNTAS_PUBLICADAS = publicadas(biblioteca, ROTAS_COM_PERGUNTAS)

const esc = input => String(input ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const groups = ['Esterilização','Ar e sucção','Consultório','Clínico e laboratório']
const icons = {
 pin:'<path d="M20 10c0 5.4-8 12-8 12S4 15.4 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
 time:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
 check:'<path d="m5 12 5 5L20 7"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 close:'<path d="m5 5 14 14M5 19 19 5"/>',
 next:'<path d="m9 5 7 7-7 7"/>',
 prev:'<path d="m15 5-7 7 7 7"/>',
 down:'<path d="m5 9 7 7 7-7"/>',
 menu:'<path d="M3 6.7h18M3 12h18M3 17.3h18"/>',
 phone:'<path d="M5.5 3h3l2.1 5.1-2.4 2.3a16 16 0 0 0 5.4 5.4l2.3-2.4 5.1 2.1v3a2.7 2.7 0 0 1-3 2.6C10.7 20.2 3.8 13.3 2.9 6A2.7 2.7 0 0 1 5.5 3Z"/>',
 whats:'<path d="M21.7 11.8a9.6 9.6 0 0 1-14.2 8.4L2 21.7l1.5-5.3a9.6 9.6 0 1 1 18.2-4.6Z"/><path fill="currentColor" stroke="none" d="M8.6 6.9c.27 0 .46.04.62.41l1 2.32c.14.32.11.49-.09.78l-.75.91c-.18.21-.14.39 0 .65a8.2 8.2 0 0 0 3.76 3.17c.27.12.41.06.59-.16.23-.29.84-1.02 1.03-1.32.18-.29.38-.26.66-.16l2.35 1.13c.31.14.51.21.52.42.04.58-.15 1.4-.5 1.85-.39.52-1.42 1.11-2.2 1.12-1 .02-2.42-.46-3.38-.92a12.7 12.7 0 0 1-5.06-4.53c-.4-.57-1.08-1.67-1.08-2.84 0-1.14.53-1.99.97-2.39.37-.35.77-.44 1.56-.44Z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 tools:'<path d="M20.8 6.5a5.7 5.7 0 0 1-7.1 7.1l-6.9 7a2.4 2.4 0 1 1-3.4-3.4l7-6.9a5.7 5.7 0 0 1 7.1-7.1l-3.8 3.9.5 2.7 2.7.5Z"/>',
 shield:'<path d="M12 1.8C9 4 6.5 4.8 3.7 5.2v6.2c0 5.4 3.8 8.9 8.3 10.8 4.5-1.9 8.3-5.4 8.3-10.8V5.2C17.5 4.8 15 4 12 1.8Z"/><path d="m8.4 11.6 2.6 2.6 4.9-5.1"/>',
 badge:'<path d="M10.6 2.5a2.2 2.2 0 0 1 2.8 0l1.4 1.1 1.9-.1c1.2 0 2.2.8 2.4 2l.3 1.8 1.5 1.2a2.5 2.5 0 0 1 .7 2.8l-.8 1.8.4 1.8a2.4 2.4 0 0 1-1.4 2.6l-1.8.8-.9 1.6a2.4 2.4 0 0 1-2.7 1.1l-2.4-.6-2.4.6a2.4 2.4 0 0 1-2.7-1.1L6 18.3l-1.8-.8a2.4 2.4 0 0 1-1.4-2.6l.4-1.8-.8-1.8a2.5 2.5 0 0 1 .7-2.8l1.5-1.2.3-1.8c.2-1.2 1.2-2 2.4-2l1.9.1Z"/><path d="m8.6 11.6 2.3 2.4 4.6-4.7"/>',
 calendar:'<rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M7 2v5m10-5v5M3 10h18m-13 5 2.5 2.5 5-5"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 scan:'<path d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M2 12h20"/>',
 mail:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
 building:'<path d="M2 21h20M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M9 21v-5h6v5M9 8h6m-6 4h6"/>',
 headset:'<path d="M3 14v-2a9 9 0 0 1 18 0v5c0 3-1.5 4.5-5 4.5h-4"/><rect x="3" y="11" width="5" height="7" rx="2"/><rect x="16" y="11" width="5" height="7" rx="2"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
}
const i = name=>`<svg class="ic ic-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`
const whats = (n,p,msg='Vim pelo site e gostaria de falar sobre assistência técnica odontológica.') => `https://wa.me/${p}?text=${encodeURIComponent('Olá, '+n+'! '+msg)}`
const talk = (label='Solicitar assistência',target='',icon='whats',css='primary')=>`<a href="#contato" data-request="${target}" class="btn ${css}">${i(icon)}${label}</a>`
const eyebrow = txt=>`<div class="eyebrow">${txt}</div>`
const slides = [['manutencao','Peças de mão','pecas-de-mao','Técnico examinando o rolamento de uma turbina odontológica com uma pinça'],['cadeira','Cadeira odontológica','cadeira-odontologica','Cadeira com equipo e refletor odontológico'],['esterilizacao','Autoclave','autoclave','Autoclave com a câmara de esterilização aberta']]
const editorial={
 autoclave:['bancada','Manutenção de autoclave na bancada'],
 'bomba-de-vacuo':['succao','Inspeção de uma conexão da bomba de vácuo'],
 'cadeira-odontologica':['consultorio','Cadeira e equipo instalados no consultório'],
 'pecas-de-mao':['manutencao-m','Inspeção do rolamento de uma caneta de alta rotação']
}
const card=eq=>{
 const [photo,alt]=editorial[eq.slug]||['equip/'+eq.slug,eq.name]
 return `<article class="card" data-group="${eq.group}" data-key="${eq.slug}">
 <a class="inspect" href="/${eq.slug}" aria-label="Ver detalhes de ${eq.name}">
 <div class="photo ${editorial[eq.slug]?'editorial':''}"><img width="480" height="360" loading="lazy" decoding="async" src="/assets/${photo}.webp" alt="${alt}">${eq.slug==='autoclave'?'<span class="three-label">3D</span>':''}</div>
 <div class="card-label"><h3>${eq.name}</h3><span>${i('plus')}</span></div></a>
 <a class="card-help" data-request="${eq.slug}" href="#contato" aria-label="Pedir assistência para ${eq.name}">${i('whats')}Pedir assistência</a></article>`
}
const catalog = `<section id="equipamentos" class="section catalog"><div class="wrap">
 <div class="catalog-top"><div>${eyebrow('Equipamentos')}<h2>Qual aparelho precisa<br><em>de assistência?</em></h2></div>
 <label class="search">${i('search')}<input type="search" id="find" autocomplete="off" placeholder="Buscar equipamento" aria-label="Buscar equipamento"></label></div>
 <div class="filters" role="group" aria-label="Filtrar por categoria">${['Todos',...groups].map((group,n)=>`<button data-filter="${group}" aria-pressed="${!n}">${group}</button>`).join('')}</div>
 <div class="catalog-list">${equipment.map(card).join('')}</div><p class="no-results" hidden>Nenhum equipamento encontrado. Tente outro nome ou fale com um técnico.</p>
 <div class="catalog-actions"><button class="btn outline" id="expand" hidden>Ver todos os equipamentos</button><button class="link" data-request="outro">Não encontrei meu equipamento</button></div><span id="count" class="sr" aria-live="polite"></span>
</div></section>`
const accordion = (entries,first=false)=>`<div class="questions">${entries.map(([q,a],n)=>`<details ${first&&n===0?'open':''}><summary>${q}${i('plus')}</summary><p>${a}</p></details>`).join('')}</div>`
const num=n=>String(n+1).padStart(2,'0')
const films=[
 ['rolamento','pecas-de-mao','Rolamento da turbina','O rolamento permite que o rotor da caneta de alta rotação gire. Ruído diferente, vibração ou perda de força são sinais que merecem avaliação.','Ver peças de mão'],
 ['compressor','compressor','Compressor odontológico','O compressor fornece ar para os instrumentos da clínica. Informe se a pressão caiu em uma única cadeira ou em várias salas.','Ver compressor'],
 ['autoclave','autoclave','Autoclave','Se o ciclo for interrompido, anote a etapa e a mensagem do painel. Na ficha da autoclave, você também pode girar o modelo em três dimensões.','Explorar autoclave em 3D']
]
const motion=(eq=null)=>{
 const start=eq?films.findIndex(f=>f[1]===eq.slug):0
 if(start<0)return ''
 const movies=eq?[films[start]]:films
 return `<section class="film" id="movimento" aria-label="Galeria de equipamentos em movimento">
 <div class="wrap film-grid"><div class="film-text">
 ${eyebrow('Galeria 3D')}<h2>${eq?films[start][2]:'Equipamentos em movimento.'}</h2>
 <div class="film-picks">${movies.map(([,slug,title,copy,link],n)=>`<div class="roll">
 ${eq?'':`<button aria-controls="caption-${n}" aria-expanded="${n===0}" data-film="${n}"><span>${num(n)}</span>${title}<span class="film-mark" aria-hidden="true"></span></button>`}
 <div class="caption" id="caption-${n}" ${n?'hidden':''}><p>${eq?.slug==='autoclave'?'Informe a etapa em que o ciclo parou e se houve ruído, vazamento ou mensagem no painel. Uma foto da frente do aparelho pode ajudar a identificar o modelo.':copy}</p>${eq?talk('Pedir assistência',eq.slug,'whats','primary'):`<a href="/${slug}">${link}</a>`}</div></div>`).join('')}</div>
 </div>
 <div class="film-view">
 <div class="film-screen">${movies.map(([src,,title],n)=>`<video muted loop playsinline preload="none" width="960" height="680" aria-label="Ilustração 3D em movimento de ${title.toLocaleLowerCase('pt-BR')}" data-poster="/media/${src}.webp" data-video="/media/${src}.mp4" ${n?'hidden':''}></video>`).join('')}</div>
 <div class="film-controls"><button class="play" type="button" aria-label="Reproduzir vídeo"><svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M6 3 21 12 6 21Z"/></svg></button>
 <input type="range" min="0" max="1000" value="0" aria-label="Posição do vídeo">
 <small>Arraste para explorar</small></div>
 <span class="film-info" role="status"></span>
 </div></div></section>`
}
const infrastructureSteps=['Solicitação de visita','Organização das informações','Visita técnica ao local','Levantamento dos pontos','Elaboração do orçamento','Aprovação e execução']
const slider=(id,label,max,value)=>`<div class="axis"><label for="${id}-number">${label}</label><input type="number" id="${id}-number" min="1" max="${max}" step="1" inputmode="numeric" value="${value}" required>
<input id="${id}" type="range" aria-label="${label}" min="1" max="${max}" value="${value}"></div>`
const calc = `<section id="simulador" class="section simulator"><div class="wrap split">
 <div>${eyebrow('Simulador de agenda')}<h2>Quantas consultas uma parada <em>pode afetar?</em></h2><p>Informe quantos pacientes dependem do equipamento por dia e escolha um período para simular.</p></div>
 <div class="calculator">
 ${slider('patients','Pacientes por dia',100,12)}
 ${slider('days','Dias de parada',30,3)}
 <div class="result"><output for="patients days patients-number days-number" id="total" aria-live="polite">36</output><span>consultas potencialmente afetadas</span></div>
 <div id="day-chart" aria-hidden="true"></div><p id="formula">12 pacientes por dia × 3 dias</p>
 <p>Estimativa operacional. O cálculo não prevê impacto financeiro nem prazo de reparo.</p>
 ${talk('Solicitar assistência','','whats','outline').replace('data-request','data-source="simulador" data-request')}</div></div></section>`
const view3d=`<button class="view-3d" aria-expanded="false" aria-controls="explorer">Explorar em 3D</button>
<div id="explorer" hidden><div id="model"></div><p>Modelo ilustrativo, sem escala</p></div><span class="model-status sr" role="status"></span>`
const keyword=e=>conteudo[e.slug]?.keyword||e.name.toLocaleLowerCase('pt-BR')
const tituloDoEquipamento=e=>(['compressor','cadeira-odontologica','equipo','pecas-de-mao','mocho'].includes(e.slug)?'Manutenção de ':'Conserto de ')+keyword(e)+' em São Paulo | JB'
const descricaoDoEquipamento=e=>conteudo[e.slug]?.description||('Assistência técnica para '+keyword(e)+' em São Paulo e região. '+e.intro.split('?')[0].split('.')[0].slice(0,130)+(e.intro.split('.')[0].includes('?')?'?':'.')+' Fale com a JB.')
const maiuscula=texto=>texto.charAt(0).toLocaleUpperCase('pt-BR')+texto.slice(1)

/* Tudo o que depende da identidade da JB é montado aqui, uma vez por
   combinação de configurações. Telefone, nomes, endereço, horário, ano de
   início e credenciais vêm do painel; o resto é editorial versionado. */
function montarSite(E, extras) {
 const brand = esc(E.nome)
 const email = E.email ? esc(E.email) : ''
 const staff = E.atendentes.map(a=>[a.nome,a.numero,a.exibicao])
 const pessoas = esc(nomesDosAtendentes(E))
 const area = esc(E.area||'São Paulo e região')
 const cidade = esc(E.endereco?.cidade||'São Paulo')
 const desde = E.desde?esc(E.desde):''
 const evoxx = E.credenciais.find(c=>c.marca==='EVOXX')
 const evoxxPagina = evoxx?'/assistencia-autorizada-evoxx':''
 const horario = E.horario?esc(E.horario):''
 const logo = `<a class="brand" aria-label="${brand} · Início" href="/"><img alt="JB" width="900" height="499" src="/assets/jb-logo.png"><span>Soluções<br>Odontológicas</span></a>`
 const faq = [
  ['A JB atende no meu consultório?', `Sim, em ${area}. Dependendo do aparelho e da falha, a equipe combina uma visita à clínica ou organiza com você a retirada e a devolução para o serviço na bancada da JB.`],
  ['Vocês trabalham com todas as marcas?', `Sim. A JB atende equipamentos odontológicos de todas as marcas${evoxx?' e é assistência técnica autorizada EVOXX':''}. Informar a marca e o modelo ajuda a equipe a preparar a avaliação.`],
  ['Quanto custa o conserto?', 'O preço depende do diagnóstico, da mão de obra e das peças necessárias. A equipe informa previamente eventuais custos de visita, avaliação e deslocamento. Qualquer troca de peça exige a aprovação do orçamento.'],
  ['O que devo enviar pelo WhatsApp?', 'Diga qual é o equipamento e o que você percebeu. Se tiver uma foto do painel ou um vídeo curto do problema, envie junto. Evite imagens com pacientes, prontuários ou dados pessoais.'],
  ['Qual é o horário de atendimento?', horario?`${horario}. Fora desse período, você pode deixar uma mensagem no WhatsApp para a equipe ver no próximo expediente.`:'Você pode deixar uma mensagem no WhatsApp a qualquer hora, e a equipe responde no próximo expediente.'],
  ['Preciso me cadastrar para pedir assistência?', `Você pode falar diretamente com ${pessoas}. Basta escolher o contato, revisar a mensagem e enviá-la no WhatsApp. A equipe confirma o atendimento com você.`],
  ['A JB instala a infraestrutura de água e esgoto?', 'Sim. A equipe prepara os pontos de água e esgoto para consultórios novos, reformas e instalação de equipamentos. O orçamento é elaborado após uma visita técnica ao local.']
 ]
 const header = (slug)=>`<a class="skip" href="#conteudo">Pular para o conteúdo</a><header id="header">
<div class="wrap headbar">${logo}
<nav id="navigation" aria-label="Navegação principal">
 <a href="/#inicio" class="navlink ${!slug?'active':''}">Início</a>
 <div class="drop">
 <button class="navlink ${equipment.some(c=>c.slug===slug)?'active':''}" id="equip-toggle" aria-expanded="false" aria-controls="equip-menu">Equipamentos ${i('down')}</button>
 <div class="mega" id="equip-menu" hidden><div class="wrap"><div class="menu-top"><strong>Equipamentos</strong><a href="/#equipamentos">Ver catálogo completo</a></div><div class="menu-cols">${groups.map(gr=>`<div><h3>${gr}</h3>${equipment.filter(eq=>eq.group===gr).map(eq=>`<a href="/${eq.slug}">${eq.name}</a>`).join('')}</div>`).join('')}</div></div></div></div>
 <a class="navlink gallery-link" href="/#movimento">Galeria 3D</a>
 <a class="navlink${slug==='infraestrutura-odontologica'?' active':''}" href="/infraestrutura-odontologica">Infraestrutura</a>
 <a class="navlink" href="/#como-funciona">Como funciona</a>
 <a class="navlink" href="/#duvidas">Dúvidas</a>
 <a class="navlink only-small" href="#contato">Contato</a>
</nav>
<div class="head-actions"><a href="#contato" class="btn line head-cta" aria-label="Fale conosco" data-contact>${i('whats')}<span><span class="long-call">Fale conosco</span><span class="short-call">Contato</span></span></a>
<button id="hamburger" class="only-small" aria-expanded="false" aria-label="Abrir menu" aria-controls="navigation">${i('menu')}${i('close')}</button></div>
</div><div class="reading" aria-hidden="true"></div></header>`
 const trustItems=[
  desde&&['shield',`Desde ${desde}`,'Experiência em manutenção','/sobre'],
  ['tools','Orçamento prévio','Antes da troca de peças','/orcamento'],
  evoxx&&['badge','Autorizada EVOXX','Ver credenciamento',evoxxPagina],
  ['pin',area,'Na clínica ou na bancada','#contato']
 ].filter(Boolean)
 const trust = `<section class="trust" id="autorizada" aria-label="Diferenciais da JB"><div class="wrap trustrow">${trustItems.map(([icon,title,detail,href])=>`<a href="${href}">${i(icon)}<div><strong>${title}</strong><span>${detail}</span></div></a>`).join('')}</div></section>`
 const hero = `<section id="inicio" class="hero" aria-label="Assistência técnica odontológica">
 <div class="gallery" data-slide="0" aria-label="Equipamentos em destaque" role="region" aria-roledescription="carrossel">
 ${slides.map(([src,,,alt],n)=>`<picture class="scene scene-${n} ${n===0?'visible':''}" aria-hidden="${!!n}"><source media="(max-width: 700px)" srcset="/assets/${src}-m.webp"><img src="/assets/${src}.webp" width="${n?1672:1717}" height="${n?941:916}" ${n?'fetchpriority="low"':'fetchpriority="high"'} alt="${alt}"></picture>`).join('')}
 <div class="vignette"></div>
 </div>
 <div class="wrap hero-inner">
  <div class="hero-text">
   <h1><span class="eyebrow">Assistência técnica odontológica em ${cidade}</span> Seu consultório<br><em>não pode parar.</em></h1>
   <p>Manutenção de equipamentos odontológicos de todas as marcas em ${area.replace('São Paulo','São&nbsp;Paulo')}.</p>
   <div class="actions"><a href="#contato" data-request="" class="btn primary" aria-label="Solicitar assistência técnica">${i('whats')}<span class="long-call">Solicitar assistência técnica</span><span class="short-call">Pedir assistência</span></a><a href="#equipamentos" class="btn line" aria-label="Ver equipamentos">${i('grid')}<span class="long-call">Ver equipamentos</span><span class="short-call">Equipamentos</span></a></div>
  </div>
  <div class="hero-base"><div class="switch" role="group" aria-label="Mudar foto">
   <button class="round" data-advance="-1" aria-label="Equipamento anterior">${i('prev')}</button><button class="round" data-advance="1" aria-label="Próximo equipamento">${i('next')}</button>
   <div class="indicators">${slides.map((s,j)=>`<button data-goto="${j}" data-url="/${s[2]}" aria-label="${s[1]}" aria-pressed="${j===0}"></button>`).join('')}</div>
  </div>
  <a class="spotlight" href="/pecas-de-mao" aria-live="polite"><span class="pulse">${i('plus')}</span><span id="focus-name">Peças de mão</span></a>
  </div>
 </div>
</section>`
 const features = [
  ['Contato',`Conte a ${pessoas} qual é o aparelho e o que você notou.`],
  ['Triagem técnica','A equipe identifica o modelo e combina a avaliação na clínica ou na bancada.'],
  ['Avaliação e orçamento','O técnico investiga a falha e detalha os serviços, as peças e os valores.'],
  ['Aprovação','Você decide se quer seguir com o reparo. Nenhuma peça é trocada sem sua aprovação.'],
  ['Execução do serviço','A JB realiza o reparo conforme a proposta que você aprovou.'],
  ['Testes e registro','O técnico testa o equipamento e registra o serviço no histórico do aparelho.']
 ]
 const process = `<section class="section process" id="como-funciona"><div class="wrap split">
 <div class="journey-photo">
 <div class="workshot"><img loading="lazy" width="1600" height="1100" src="/assets/bancada.webp" alt="Técnico examinando uma autoclave na bancada da oficina"><img loading="lazy" width="1600" height="1100" class="xray" src="/assets/raiox/bancada.webp" alt=""><button type="button" aria-pressed="false" class="scan">${i('scan')}<span>Ver raio X</span></button></div>
 <p>Na clínica ou na bancada da JB</p><p>O tipo de equipamento e a falha determinam o local do atendimento. Se o serviço precisar da bancada, combinamos a retirada e a devolução com você.</p></div>
 <div>${eyebrow('Como funciona')}<h2>Do primeiro contato <em>ao reparo.</em></h2><ol class="timeline">${features.map(([label,copy],n)=>`<li><span aria-hidden="true">${num(n)}</span><h3>${label}</h3><p>${copy}</p></li>`).join('')}</ol>${talk('Iniciar triagem','','headset')}<a class="link" href="/orcamento">Como funciona o orçamento</a></div>
</div></section>`
 const infra = `<section class="section infra" id="infraestrutura"><div class="wrap infra-grid">
 <div>${eyebrow('Infraestrutura hidráulica')}<h2>Água e esgoto para o <em>seu consultório.</em></h2>
 <p>A JB prepara os pontos de água e a rede de esgoto para a instalação de equipamentos odontológicos. Atendemos clínicas novas, reformas e adaptações de salas em uso.</p>
 <ol class="stages">${infrastructureSteps.map((label,n)=>`<li><span aria-hidden="true">${num(n)}</span>${label}</li>`).join('')}</ol>
 <p class="visit-note">${i('calendar')}<strong>O orçamento depende de uma visita técnica ao local.</strong></p>
 ${talk('Solicitar visita técnica','infraestrutura','whats')}<a class="link" href="/infraestrutura-odontologica">Saiba mais sobre a infraestrutura</a></div>
 <div class="office"><img width="1000" height="1250" loading="lazy" src="/assets/hidraulica.webp" alt="Pontos de água e tubulações na área de instalação da cadeira odontológica"></div>
 </div></section>`
 const about=`<section class="section about" id="sobre"><div class="wrap split">
 <div>${eyebrow('Sobre a JB')}<h2>Experiência técnica <em>${desde?`desde ${desde}.`:'em equipamentos odontológicos.'}</em></h2><p>Em ${area}, você fala diretamente com ${pessoas} para cuidar de equipamentos odontológicos de todas as marcas.</p>
 <ul>${['Orçamento antes da troca de peças','Histórico dos serviços realizados','Atendimento direto com os responsáveis'].map(s=>`<li>${i('shield')}${s}</li>`).join('')}</ul><a class="link" href="/sobre">Conheça a JB</a></div>
 ${evoxx?`<div class="verified">${i('badge')}<h3>Assistência autorizada EVOXX</h3><p>A autorização da JB é específica para a EVOXX. Consulte a lista oficial do fabricante e procure por J.B Soluções Odontológicas em São Paulo.</p><a class="link" target="_blank" rel="noopener noreferrer" href="${esc(evoxx.fonte)}">Ver credenciamento na EVOXX</a></div>`:''}
 </div></section>`
 const questions = (entries)=>`<section class="section faq" id="duvidas"><div class="wrap faq-grid">
 <div>${eyebrow('Dúvidas frequentes')}<h2>Antes de chamar a JB</h2><a class="link" href="#contato" data-contact>${i('whats')}Falar com a equipe</a></div>
 ${accordion(entries)}</div></section>`
 const contactLinks = staff.map(([n,p,num])=>`<a href="${whats(n,p)}" data-source="contato" data-whatsapp="contato" data-name="${esc(n)}" data-number="${p}" target="_blank" rel="noopener noreferrer">${i('whats')}<span>${esc(n)}<small>${esc(num)}</small></span></a>`).join('')
 const contact = `<section id="contato" class="section contact"><div class="wrap"><div>${eyebrow('Contato')}<h2>Fale com <em>um técnico.</em></h2>${horario?`<p>${horario}.</p>`:''}</div><div class="technicians">${contactLinks}</div></div></section>`
 const enderecoHtml = E.endereco?`<a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent([E.endereco.logradouro.split(',').slice(0,2).join(''),E.endereco.bairro,E.endereco.cidade,E.endereco.uf].filter(Boolean).join(' '))}">${esc(E.endereco.logradouro)}<br>${esc([E.endereco.bairro,[E.endereco.cidade,E.endereco.uf].filter(Boolean).join(' – ')].filter(Boolean).join(', '))}</a>`:''
 const editoriais = [extras.central&&['/central-tecnica','Central Técnica'],extras.cases&&['/cases','Cases técnicos']].filter(Boolean)
 const footer = `<footer><div class="wrap">
 <div class="footer-main"><div>${logo}<p>Assistência técnica odontológica em ${area}${desde?` desde ${desde}`:''}.</p></div>
 <div><h3>Atendimento</h3><a href="/sobre">Sobre a JB</a><a href="/#movimento">Galeria 3D</a><a href="/#equipamentos">Equipamentos</a><a href="/infraestrutura-odontologica">Infraestrutura</a><a href="/#como-funciona">Como funciona</a><a href="/orcamento">Orçamento e garantia</a><a href="/#simulador">Simulador de agenda</a><a href="/#duvidas">Dúvidas frequentes</a>${editoriais.map(([href,label])=>`<a href="${href}">${label}</a>`).join('')}</div>
 <div><h3>Endereço e contato</h3>${enderecoHtml}${staff.map(([name,num,display])=>`<a href="tel:+${num}">Ligar para ${esc(name)} · ${esc(display)}</a>`).join('')}${email?`<a class="mail" href="mailto:${email}">${email}</a>`:''}<a href="/contato">Todos os contatos</a>${evoxx?`<a href="${evoxxPagina}">Assistência autorizada EVOXX</a>`:''}</div>
 </div><div class="footer-base"><span>© 2026 ${brand}</span><div><a href="/privacidade">Privacidade</a><a href="/termos">Termos de uso</a><!--medicao--></div></div>
 </div></footer>`
 const modal = makeModal({equipment,i,staff})
 const resumo = eq => {
  const texto = conteudo[eq.slug]
  if(!texto?.answer)return ''
  return `<section class="section resumo" aria-labelledby="resumo-${eq.slug}"><div class="wrap split">
 <div>${eyebrow('Assistência técnica')}<h2 id="resumo-${eq.slug}">${maiuscula(esc(keyword(eq)))} em ${cidade}</h2><p>${esc(texto.answer)}</p></div>
 <div><h3>Sinais que pedem avaliação</h3><ul>${eq.symptoms.map(s=>`<li>${i('check')}${esc(s)}</li>`).join('')}</ul>${texto.safety?`<h3>Quando interromper o uso</h3><p>${esc(texto.safety)}</p>`:''}</div>
 </div></section>`
 }
 const detail = eq => `<section class="section detail"><div class="wrap">
 <nav class="crumbs" aria-label="Caminho"><a href="/">Início</a>${i('next')}<a href="/#equipamentos">Equipamentos</a>${i('next')}<span>${eq.short}</span></nav>
 <div class="split"><div class="equipment-intro">${eyebrow(eq.group)}<h1>${eq.name}</h1><p>${eq.intro}</p><h2>O que aconteceu?</h2>
  <div class="choices inline-choice">${eq.symptoms.map(sym=>`<button aria-pressed="false">${sym}</button>`).join('')}</div>
  ${talk('Solicitar assistência',eq.slug)}<small>A escolha do sintoma é opcional.</small>
 </div>
 <div class="workshot product"><img src="/assets/equip/${eq.slug}.webp" width="1000" height="1000" alt="${eq.name}"><img class="xray" src="/assets/raiox/${eq.slug}.webp" width="640" height="640" alt=""><button aria-pressed="false" class="scan">${i('scan')}<span>Ver raio X</span></button>${eq.slug==='autoclave'?view3d:''}</div>
 </div></div></section>${trust}${resumo(eq)}
 <section class="section prep"><div class="wrap split"><div>${eyebrow('Triagem')}<h2>O que ajuda na avaliação?</h2></div><div><p>${eq.note}</p><p>Descreva apenas o que já observou. Evite abrir o equipamento ou tentar reproduzir a falha. Siga o manual do fabricante e aguarde a orientação do técnico.</p><a href="#contato" class="link" data-contact>Contatar a equipe</a></div></div></section>
 <section class="section evaluation"><div class="wrap">${eyebrow('Atendimento técnico')}<h2>Como funciona a <em>avaliação?</em></h2>
 <ol>${[['Conte o que aconteceu', 'Escolha o sintoma e informe a marca e o modelo, se souber. Revise a mensagem e envie pelo WhatsApp.'],['Combine a avaliação','A equipe define com você se o diagnóstico será na clínica ou na bancada da JB e informa os custos previstos.'],['Confira o orçamento','Você aprova a proposta antes da troca de peças. Depois do reparo, o técnico testa o aparelho e registra o serviço.']].map(([title,text],n)=>`<li><span>${num(n)}</span><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol>
 ${talk('Pedir assistência para '+eq.short,eq.slug)}<a class="link" href="/orcamento">Como funciona o orçamento</a></div></section>
 ${motion(eq)}<section class="section related"><div class="wrap">${eyebrow('Outros equipamentos')}<h2>A <em>JB</em> também atende</h2><div class="catalog-list">${equipment.filter(e=>e.slug!==eq.slug).sort((a,b)=>Number(b.group===eq.group)-Number(a.group===eq.group)).slice(0,4).map(card).join('')}</div><a class="link" href="/#equipamentos">Ver catálogo completo</a></div></section>`
 const textoLegal = txt=>esc(txt)
  .replaceAll('{{endereco}}',esc(E.endereco?[E.endereco.logradouro,E.endereco.bairro,E.endereco.cidade,E.endereco.uf].filter(Boolean).join(', '):'São Paulo, SP'))
  .replaceAll('{{email}}',email?`<a class="link" href="mailto:${email}">${email}</a>`:'os canais de atendimento')
 const policy = (slug,heading)=>`<section class="section legal"><div class="wrap"><div class="crumbs"><a href="/">Início</a>${i('next')}${heading}</div>${eyebrow(brand)}<h1>${heading}</h1><div class="law-grid"><nav aria-label="Nesta página">${legal[slug].map(([title],k)=>`<a href="#item-${k}">${title}</a>`).join('')}</nav><article>${legal[slug].map(([title,txt],k)=>`<h2 id="item-${k}">${title}</h2><p>${textoLegal(txt)}</p>`).join('')}</article></div></div></section>`

 const idEmpresa = idDaEmpresa(site)
 const servicoInfra = {'@id':site+'/infraestrutura-odontologica#servico',nome:'Infraestrutura hidráulica para consultórios odontológicos',url:site+'/infraestrutura-odontologica'}
 const org = entidadeDaEmpresa(E, site, {
  servicos:[...equipment.map(e=>({id:site+'/'+e.slug+'#servico',nome:'Assistência técnica para '+e.name.toLocaleLowerCase('pt-BR'),url:site+'/'+e.slug})),{id:servicoInfra['@id'],nome:servicoInfra.nome,url:servicoInfra.url}],
  assuntos:[...equipment.map(e=>e.name),'Infraestrutura hidráulica para consultórios odontológicos']
 })
 const perguntas = extras.perguntas ?? PERGUNTAS_PUBLICADAS
 const paragrafos = texto=>texto.split(/\n\s*\n/).map(t=>`<p>${esc(t)}</p>`).join('')
 const blocoDePerguntas = (rota, titulo) => {
  const itens = perguntas.filter(q=>q.rota===rota)
  if(!itens.length||rota==='/perguntas-frequentes')return ''
  const id = 'perguntas-'+(rota.slice(1)||'inicio')
  return `<section class="section perguntas" aria-labelledby="${id}"><div class="wrap">${eyebrow('Perguntas e respostas')}<h2 id="${id}">${titulo}</h2><div class="respostas">${itens.map(q=>`<article id="${esc(q.ancora)}"><h3>${esc(q.pergunta)}</h3>${paragrafos(q.resposta)}</article>`).join('')}</div></div></section>`
 }
 const pages=[]
 function page(slug,title,desc,content,entries=[],opts={}){
  const {eq=null,kind='institucional',tipo='WebPage',trilha=[],grafo=[],imagem=null,quick=false}=opts
  const url=site+'/'+slug
  const trilhaCompleta=slug?[['Início',site+'/'],...trilha,[eq?.name||title.split(' | ')[0],url]]:[]
  const image=imagem?site+imagem:site+'/assets/'+(eq?'equip/'+eq.slug:'manutencao')+'.webp'
  const webpage={'@type':tipo,'@id':url+'#pagina',url,name:title,description:desc,inLanguage:'pt-BR',isPartOf:{'@id':site+'/#site'},
   primaryImageOfPage:{'@type':'ImageObject',url:image},
   ...(slug?{breadcrumb:{'@id':url+'#trilha'}}:{about:{'@id':idEmpresa}}),
   ...(eq?{about:{'@id':url+'#servico'}}:{})}
  const graph=[org,{'@type':'WebSite','@id':site+'/#site',url:site+'/',name:E.nome,inLanguage:'pt-BR',publisher:{'@id':idEmpresa}},webpage]
  if(!slug)graph.push({'@type':'Service','@id':servicoInfra['@id'],name:servicoInfra.nome,description:faq[6][1],url:servicoInfra.url,provider:{'@id':idEmpresa},areaServed:E.area})
  if(slug)graph.push({'@type':'BreadcrumbList','@id':url+'#trilha',itemListElement:trilhaCompleta.map(([name,item],n)=>({'@type':'ListItem',position:n+1,name,item}))})
  if(entries.length)graph.push({'@type':'FAQPage','@id':url+'#duvidas',mainEntity:entries.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))})
  if(eq)graph.push({'@type':'Service','@id':url+'#servico',name:'Assistência técnica para '+eq.name.toLocaleLowerCase('pt-BR'),description:desc,serviceType:'Manutenção de equipamentos odontológicos',areaServed:E.area,provider:{'@id':idEmpresa},url,image})
  graph.push(...grafo)
  const tituloDasPerguntas = eq?`Dúvidas sobre ${keyword(eq)}`:'Perguntas sobre este assunto'
  const body=`${header(slug)}<main id="conteudo">${content}${blocoDePerguntas('/'+slug,tituloDasPerguntas)}${entries.length?questions(entries):''}${contact}</main>${footer}${!slug||eq||quick?`<div class="quick" hidden>${talk('Solicitar assistência',eq?.slug||'')}</div>`:''}${modal}`
  pages.push({slug,title,desc,url,image,alt:eq?.name||opts.alt||slides[0][3],isEquipment:!!eq,kind:slug?kind:'home',
   schema:{'@context':'https://schema.org','@graph':JSON.parse(JSON.stringify(graph,(k,v)=>v===undefined||v===''?undefined:v))},body})
 }
 page('','Assistência técnica odontológica em São Paulo | JB Soluções','Manutenção de equipamentos odontológicos de todas as marcas em São Paulo e região. Assistência autorizada EVOXX. Fale pelo WhatsApp com Jeferson ou Jackson.',hero+trust+catalog+motion()+process+infra+calc+about,faq)
 for(const e of equipment)page(e.slug,tituloDoEquipamento(e),descricaoDoEquipamento(e),detail(e),[...e.faq,faq[0],faq[2],faq[4]],{eq:e,kind:'equipamento',trilha:[['Equipamentos',site+'/#equipamentos']]})
 for(const p of paginasInstitucionais({E,i,eyebrow,talk,esc,num,faq,evoxx,area,cidade,pessoas,horario,desde,email,idEmpresa,servicoInfra,infrastructureSteps,totalEquipamentos:equipment.length}))
  page(p.slug,p.title,p.desc,p.content,p.entries,{kind:'institucional',tipo:p.tipo,grafo:p.grafo,imagem:p.imagem,alt:p.alt,quick:true})
 const faqPublicada = perguntas.filter(q=>q.rota==='/perguntas-frequentes')
 if(faqPublicada.length)page('perguntas-frequentes','Perguntas frequentes sobre a assistência técnica | JB','Respostas sobre contato, horário, envio de equipamentos, orçamento, documentos e pós-serviço da JB Soluções Odontológicas, assistência técnica em São Paulo.',
  `<section class="section detail inst"><div class="wrap"><nav class="crumbs" aria-label="Caminho"><a href="/">Início</a>${i('next')}<span>Perguntas frequentes</span></nav>${eyebrow('Atendimento')}<h1>Perguntas frequentes</h1><p class="inst-lead">Contato, horário, envio de equipamentos, documentos e pós-serviço. As respostas técnicas sobre cada aparelho ficam na página dele.</p></div></section>`,
  faqPublicada.map(q=>[q.pergunta,q.resposta]),{kind:'institucional',quick:true})
 for(const [slug,title,desc] of [['privacidade','Política de privacidade','Como a JB trata os dados recebidos durante as solicitações de assistência e como entrar em contato sobre privacidade.'],['termos','Termos de uso','Regras de uso do site e condições de atendimento, avaliação, orçamento e garantia dos serviços da JB.']])page(slug,title+' | '+E.nome,desc,policy(slug,title),[],{kind:'legal'})
 return pages
}

const EMPRESA_PADRAO = empresaDasConfiguracoes(SETTING_DEFAULTS)
const EXTRAS_PADRAO = {central:false,cases:false,perguntas:PERGUNTAS_PUBLICADAS}
const padrao = montarSite(EMPRESA_PADRAO, EXTRAS_PADRAO)
let memoria = {chave:JSON.stringify([EMPRESA_PADRAO, EXTRAS_PADRAO]),pages:padrao}
function paginasDe(E = EMPRESA_PADRAO, extras = EXTRAS_PADRAO) {
 const chave = JSON.stringify([E, extras])
 if (memoria.chave !== chave) memoria = {chave, pages: montarSite(E, {...EXTRAS_PADRAO, ...extras})}
 return memoria.pages
}

/** Página com os dados padrão da JB: título, descrição e imagem para os metadados. */
export function dadosPagina(slug) {
 const page = padrao.find(p => p.slug === slug)
 if (!page) throw new Error('Página desconhecida da JB')
 return page
}

/** Como `dadosPagina`, mas `null` para rota que só existe com conteúdo publicado. */
export function dadosPaginaOuNulo(slug) {
 return padrao.find(p => p.slug === slug) ?? null
}

/** Página montada com a identidade vinda do painel; `null` quando a rota não existe. */
export function paginaDoSite(slug, empresa, extras) {
 return paginasDe(empresa, extras).find(p => p.slug === slug) ?? null
}

/** Rotas públicas indexáveis do renderizador, na ordem de navegação. Base do sitemap e do llms.txt. */
export function paginasPublicas() {
 return padrao.map(({slug, url, title, desc, kind}) => ({slug, url, title, desc, kind}))
}

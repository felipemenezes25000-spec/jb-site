// Páginas institucionais do site público, no desenho do Titan.
//
// Cada página responde a uma pergunta própria (quem é a JB, como falar com ela,
// como funciona o orçamento, infraestrutura, credenciamento EVOXX) e só usa
// fatos que o site já publica com confirmação: termos de uso, regras de
// orçamento, infraestrutura com visita antes do preço, a lista oficial da EVOXX
// e os dados do painel. Nada de preço, prazo, SLA, equipe ou cidade inventados.
//
// Rotas que ainda dependem de dado do dono (equipe técnica, regiões, marcas
// atendidas, preventiva) ficam documentadas em docs/seo/ROADMAP.md, sem página.

export function paginasInstitucionais(ctx) {
 const {E,i,eyebrow,talk,esc,num,faq,evoxx,area,cidade,pessoas,horario,desde,email,idEmpresa,servicoInfra,infrastructureSteps,totalEquipamentos} = ctx

 const abertura = ({rotulo,chamada,titulo,texto,acoes,imagem,largura,altura,alt,produto=false}) => `<section class="section detail inst"><div class="wrap">
 <nav class="crumbs" aria-label="Caminho"><a href="/">Início</a>${i('next')}<span>${rotulo}</span></nav>
 <div class="split"><div class="equipment-intro">${eyebrow(chamada)}<h1>${titulo}</h1><p>${texto}</p><div class="actions">${acoes}</div></div>
 <div class="workshot inst-foto${produto?' product':''}"><img src="${imagem}" width="${largura}" height="${altura}" fetchpriority="high" alt="${alt}"></div>
 </div></div></section>`
 const cartoes = (itens, lista = 'ul') => `<${lista}>${itens.map(([titulo,texto],n)=>`<li><span>${num(n)}</span><h3>${titulo}</h3><p>${texto}</p></li>`).join('')}</${lista}>`
 const fatos = itens => `<ul class="fatos">${itens.map(([icone,titulo,texto])=>`<li>${i(icone)}<div><strong>${titulo}</strong>${texto}</div></li>`).join('')}</ul>`
 const linhaDoTempo = itens => `<ol class="timeline">${itens.map(([titulo,texto],n)=>`<li><span aria-hidden="true">${num(n)}</span><h3>${titulo}</h3><p>${texto}</p></li>`).join('')}</ol>`
 const endereco = E.endereco ? esc([E.endereco.logradouro,E.endereco.bairro,[E.endereco.cidade,E.endereco.uf].filter(Boolean).join(' – ')].filter(Boolean).join(', ')) : ''
 const whatsapps = E.atendentes.map(a=>`${esc(a.nome)}: <a href="tel:+${a.numero}">${esc(a.exibicao)}</a>`).join('<br>')
 const contatoDireto = `${talk('Falar com a equipe','', 'whats')}`

 const paginas = []

 /* ------------------------------------------------------------------ Sobre */
 paginas.push({
  slug:'sobre',
  title:'Sobre a JB Soluções Odontológicas | Assistência técnica em SP',
  desc:'Desde 2011, a JB faz assistência técnica de equipamentos odontológicos de todas as marcas em São Paulo e região, com atendimento direto pelo WhatsApp.',
  tipo:['WebPage','AboutPage'], imagem:'/assets/bancada.webp', alt:'Técnico examinando uma autoclave na bancada da oficina',
  content: abertura({
   rotulo:'Sobre a JB', chamada:'Sobre a JB',
   titulo:`Assistência técnica odontológica${desde?` desde ${desde}`:''}`,
   texto:`A ${esc(E.nome)} cuida da manutenção e do conserto de equipamentos odontológicos de todas as marcas em ${area}. Quem chama fala direto com ${pessoas}, os responsáveis pelo atendimento.`,
   acoes: contatoDireto+`<a class="link" href="/#equipamentos">Ver equipamentos atendidos</a>`,
   imagem:'/assets/bancada.webp', largura:1600, altura:1100, alt:'Técnico examinando uma autoclave na bancada da oficina'
  })+`
 <section class="section evaluation"><div class="wrap">${eyebrow('O que a JB faz')}<h2>Três frentes, <em>um atendimento.</em></h2>
 ${cartoes([
  ['Assistência técnica',`Avaliação, manutenção e conserto de ${totalEquipamentos} tipos de equipamento, da autoclave ao articulador, na clínica ou na bancada. <a class="link" href="/#equipamentos">Ver a lista</a>`],
  ['Infraestrutura hidráulica','Pontos de água e rede de esgoto para clínicas novas, reformas e instalação de equipamentos, com visita técnica antes do orçamento. <a class="link" href="/infraestrutura-odontologica">Infraestrutura</a>'],
  evoxx?['Assistência autorizada EVOXX','A JB está na rede de assistência técnica autorizada da EVOXX. Para as outras marcas, atende como assistência independente. <a class="link" href="/assistencia-autorizada-evoxx">Credenciamento</a>']:['Todas as marcas','A JB atende equipamentos odontológicos de todas as marcas. Informar marca e modelo ajuda a preparar a avaliação.']
 ])}</div></section>
 <section class="section about"><div class="wrap split">
 <div>${eyebrow('Como a JB trabalha')}<h2>Combinado antes, <em>registrado depois.</em></h2>
 <ul>${['Orçamento antes da troca de peças','Histórico dos serviços realizados','Atendimento direto com os responsáveis','Avaliação na clínica ou na bancada, conforme o equipamento'].map(s=>`<li>${i('shield')}${s}</li>`).join('')}</ul>
 <a class="link" href="/orcamento">Como funciona o orçamento</a></div>
 <div>${fatos([
  E.endereco&&['pin','Endereço',`<br>${endereco}`],
  ['time','Área e horário',`<br>${area}${horario?`. ${horario}`:''}.`],
  E.atendentes.length&&['whats','WhatsApp',`<br>${whatsapps}`],
  email&&['mail','E-mail',`<br><a href="mailto:${email}">${email}</a>`]
 ].filter(Boolean))}</div>
 </div></section>`,
  entries:[
   ['Desde quando a JB atende?', desde?`A JB faz assistência técnica de equipamentos odontológicos desde ${desde}, em ${area}.`:`A JB faz assistência técnica de equipamentos odontológicos em ${area}.`],
   faq[1], faq[0], faq[5]
  ],
  grafo:[]
 })

 /* ---------------------------------------------------------------- Contato */
 paginas.push({
  slug:'contato',
  title:'Contato e WhatsApp da JB Soluções Odontológicas',
  desc:'Fale com a JB pelo WhatsApp com Jeferson ou Jackson, de segunda a sexta, das 8h às 18h30. Assistência técnica odontológica em São Paulo e região.',
  tipo:['WebPage','ContactPage'], imagem:'/assets/consultorio.webp', alt:'Cadeira e equipo instalados no consultório',
  content: abertura({
   rotulo:'Contato', chamada:'Contato',
   titulo:'Fale com a JB',
   texto:`O atendimento é pelo WhatsApp, direto com ${pessoas}${horario?` (${horario.charAt(0).toLocaleLowerCase('pt-BR')+horario.slice(1)})`:''}. A JB atende ${area}, na clínica ou na bancada.`,
   acoes: talk('Iniciar triagem','','headset')+`<a class="link" href="#contato" data-contact>Escolher o técnico</a>`,
   imagem:'/assets/consultorio.webp', largura:1200, altura:900, alt:'Cadeira e equipo instalados no consultório'
  })+`
 <section class="section prep"><div class="wrap split">
 <div>${eyebrow('Antes de escrever')}<h2>O que mandar na <em>primeira mensagem.</em></h2>
 <p>Diga qual é o equipamento, a marca e o modelo, se souber, e o que você percebeu. Uma foto do painel ou um vídeo curto ajudam. Evite imagens com pacientes, prontuários ou dados pessoais.</p>
 <p>A triagem do site monta essa mensagem para você. Ela não substitui a avaliação técnica: a equipe confirma o atendimento pelo WhatsApp.</p></div>
 <div>${fatos([
  E.atendentes.length&&['whats','WhatsApp',`<br>${whatsapps}`],
  horario&&['time','Horário',`<br>${horario}`],
  email&&['mail','E-mail',`<br><a href="mailto:${email}">${email}</a>`],
  E.endereco&&['pin','Endereço',`<br>${endereco}`],
  ['building','Área de atendimento',`<br>${area}, na clínica ou na bancada da JB`]
 ].filter(Boolean))}</div>
 </div></section>`,
  entries:[faq[3], faq[4], faq[5], faq[0]],
  grafo:[]
 })

 /* -------------------------------------------------------------- Orçamento */
 paginas.push({
  slug:'orcamento',
  title:'Orçamento de assistência técnica odontológica | JB',
  desc:'Como a JB monta o orçamento: diagnóstico, peças, mão de obra e custos de visita informados antes. Nenhuma peça é trocada sem a sua aprovação.',
  tipo:'WebPage', imagem:'/assets/manutencao.webp', alt:'Técnico examinando o rolamento de uma turbina odontológica com uma pinça',
  content: abertura({
   rotulo:'Orçamento', chamada:'Orçamento',
   titulo:'Como funciona o orçamento',
   texto:'O valor do conserto depende do diagnóstico, da mão de obra e das peças necessárias. A JB informa antes os custos de visita, avaliação e deslocamento, e nenhuma peça é trocada sem a sua aprovação.',
   acoes: talk('Pedir avaliação','','whats')+`<a class="link" href="/termos">Ler os termos de uso</a>`,
   imagem:'/assets/manutencao.webp', largura:1717, altura:916, alt:'Técnico examinando o rolamento de uma turbina odontológica com uma pinça'
  })+`
 <section class="section evaluation"><div class="wrap">${eyebrow('O que entra no valor')}<h2>O preço sai do <em>diagnóstico.</em></h2>
 ${cartoes([
  ['Diagnóstico e mão de obra','O técnico investiga a causa da falha e detalha o serviço necessário. Sem diagnóstico não há preço de conserto.'],
  ['Peças','Quando o reparo exige troca, a proposta mostra cada peça. A troca só acontece depois da sua aprovação.'],
  ['Visita, avaliação e deslocamento','Podem ter custo mesmo quando você decide não fazer o reparo, desde que informados antes da execução.']
 ])}</div></section>
 <section class="section process"><div class="wrap split">
 <div>${eyebrow('Do pedido à aprovação')}<h2>Você decide <em>antes do reparo.</em></h2>
 <p>Toda proposta discrimina os itens, os valores e o prazo de validade. A aprovação ou a recusa pode ser feita pelo WhatsApp, por telefone ou por e-mail, e a equipe registra a sua decisão antes de começar.</p>
 ${talk('Iniciar triagem','','headset')}</div>
 <div>${linhaDoTempo([
  ['Triagem','Você conta o equipamento e a falha. A equipe combina a avaliação na clínica ou na bancada.'],
  ['Avaliação','O técnico investiga a causa e informa se há custo de visita, avaliação ou deslocamento.'],
  ['Proposta','Itens, valores e prazo de validade, por escrito.'],
  ['Aprovação','Você aprova ou recusa. Sem aprovação, nenhuma peça é trocada.'],
  ['Execução e registro','O reparo segue a proposta aprovada, o aparelho é testado e o serviço fica no histórico do equipamento.']
 ])}</div>
 </div></section>
 <section class="section prep" id="garantia"><div class="wrap split">
 <div>${eyebrow('Garantia')}<h2>O que vale <em>depois do reparo.</em></h2></div>
 <div><p>Aplica-se a garantia legal prevista no Código de Defesa do Consumidor. Quando houver garantia contratual adicional, o prazo consta no orçamento ou na ordem de serviço.</p>
 <p>Siga as orientações do fabricante sobre uso, manutenção preventiva e condições elétricas e hidráulicas da instalação.</p>
 <p class="visit-note">${i('calendar')}<strong>Infraestrutura de água e esgoto tem regra própria: o orçamento só sai depois da visita técnica ao local.</strong></p>
 <a class="link" href="/infraestrutura-odontologica">Infraestrutura hidráulica</a></div>
 </div></section>`,
  entries:[
   faq[2],
   ['A visita técnica é cobrada?','A visita, o diagnóstico e o deslocamento podem ter custo mesmo sem reparo, desde que a equipe informe antes da execução.'],
   ['O orçamento inclui peças e mão de obra?','Sim. A proposta discrimina os itens, os valores e o prazo de validade. A troca de peças exige a sua aprovação prévia.'],
   ['Posso recusar o orçamento?','Sim. Você pode aprovar ou recusar pelo WhatsApp, por telefone ou por e-mail. A equipe registra a sua decisão antes de iniciar o serviço.'],
   ['Qual é a garantia do conserto?','Vale a garantia legal do Código de Defesa do Consumidor. Quando houver garantia contratual adicional, o prazo aparece no orçamento ou na ordem de serviço.']
  ],
  grafo:[]
 })

 /* --------------------------------------------------------- Infraestrutura */
 paginas.push({
  slug:'infraestrutura-odontologica',
  title:'Infraestrutura hidráulica para consultório odontológico | JB',
  desc:'Pontos de água e rede de esgoto para consultórios odontológicos novos, reformas e instalação de equipamentos em São Paulo. Orçamento após visita técnica.',
  tipo:'WebPage', imagem:'/assets/hidraulica.webp', alt:'Pontos de água e tubulações na área de instalação da cadeira odontológica',
  content: abertura({
   rotulo:'Infraestrutura', chamada:'Infraestrutura hidráulica',
   titulo:'Água e esgoto para consultório odontológico',
   texto:`A JB prepara os pontos de água e a rede de esgoto para a instalação de equipamentos odontológicos em ${area}. Atende clínicas novas, reformas e adaptações de salas em uso.`,
   acoes: talk('Solicitar visita técnica','infraestrutura','whats')+`<a class="link" href="#infraestrutura">Ver as etapas</a>`,
   imagem:'/assets/hidraulica.webp', largura:1000, altura:1250, alt:'Pontos de água e tubulações na área de instalação da cadeira odontológica'
  })+`
 <section class="section evaluation"><div class="wrap">${eyebrow('Quando chamar')}<h2>Antes de instalar, <em>prepare a sala.</em></h2>
 ${cartoes([
  ['Consultório novo','Pontos de água e esgoto planejados para os equipamentos que vão ocupar a sala.'],
  ['Reforma ou adaptação','Adequação de salas em uso, com a equipe avaliando o que já existe no local.'],
  ['Instalação de equipamento','Preparação da estrutura para receber cadeira, equipo e demais equipamentos que precisam de água ou esgoto.']
 ])}</div></section>
 <section class="section infra" id="infraestrutura"><div class="wrap infra-grid">
 <div>${eyebrow('Etapas')}<h2>Da visita <em>à execução.</em></h2>
 <ol class="stages">${infrastructureSteps.map((label,n)=>`<li><span aria-hidden="true">${num(n)}</span>${label}</li>`).join('')}</ol>
 <p class="visit-note">${i('calendar')}<strong>O orçamento depende de uma visita técnica ao local. A JB não passa preço fechado de infraestrutura sem vistoria.</strong></p>
 ${talk('Solicitar visita técnica','infraestrutura','whats')}</div>
 <div class="verified"><h3>O que ajuda a preparar a visita</h3><p>Informe o endereço da clínica, quais equipamentos serão instalados e se a sala é nova, está em reforma ou já está em uso. Fotos dos pontos existentes ajudam a equipe a organizar o levantamento.</p><p>Para o conserto dos equipamentos em si, veja a <a class="link" href="/#equipamentos">lista de equipamentos atendidos</a>.</p></div>
 </div></section>`,
  entries:[
   faq[6],
   ['Vocês passam o preço da infraestrutura pelo WhatsApp?','Não. O orçamento de infraestrutura é elaborado depois da visita técnica ao local, com o levantamento dos pontos de água e esgoto.'],
   ['A JB atende salas que já estão em uso?','Sim. A JB atende clínicas novas, reformas e adaptações de salas em uso. A visita técnica mostra o que precisa ser feito em cada caso.']
  ],
  grafo:[{'@type':'Service','@id':servicoInfra['@id'],name:servicoInfra.nome,serviceType:'Infraestrutura hidráulica e de esgoto para consultórios odontológicos',description:'Preparação de pontos de água e rede de esgoto para a instalação de equipamentos odontológicos em clínicas novas, reformas e adaptações. Orçamento após visita técnica ao local.',url:servicoInfra.url,provider:{'@id':idEmpresa},areaServed:E.area}]
 })

 /* ---------------------------------------------------------------- EVOXX */
 if (evoxx) paginas.push({
  slug:'assistencia-autorizada-evoxx',
  title:'Assistência técnica autorizada EVOXX em São Paulo | JB',
  desc:'A JB Soluções Odontológicas faz parte da rede de assistência técnica autorizada EVOXX em São Paulo. Confira na lista oficial do fabricante e peça assistência.',
  tipo:'WebPage', imagem:'/assets/equip/autoclave.webp', alt:'Autoclave odontológica',
  content: abertura({
   rotulo:'Assistência autorizada EVOXX', chamada:'Credenciamento',
   titulo:'Assistência técnica autorizada EVOXX',
   texto:`A ${esc(E.nome)} faz parte da rede de assistência técnica autorizada da EVOXX em ${cidade}. A confirmação está na lista oficial do fabricante, onde a JB aparece com o endereço e os telefones de atendimento.`,
   acoes: `<a class="btn primary" target="_blank" rel="noopener noreferrer" href="${esc(evoxx.fonte)}">${i('badge')}Ver a lista oficial da EVOXX</a>`+talk('Pedir assistência','','whats','line'),
   imagem:'/assets/equip/autoclave.webp', largura:1000, altura:1000, alt:'Autoclave odontológica', produto:true
  })+`
 <section class="section prep"><div class="wrap split">
 <div>${eyebrow('O que isso significa')}<h2>Autorizada pela EVOXX, <em>multimarcas no resto.</em></h2></div>
 <div><p>A autorização da JB é específica para a EVOXX. Para equipamentos de outras marcas, a JB presta assistência técnica como empresa independente, sem vínculo oficial com o fabricante.</p>
 <p>Em qualquer caso, informe a marca, o modelo e a falha. A equipe combina a avaliação na clínica ou na bancada e apresenta o orçamento antes de trocar peças.</p></div>
 </div></section>
 <section class="section evaluation"><div class="wrap">${eyebrow('Como conferir')}<h2>Verifique qualquer <em>credenciamento.</em></h2>
 ${cartoes([
  ['Procure a lista oficial','Fabricantes publicam a rede autorizada no próprio site. Prefira essa fonte a selos e logotipos em sites de terceiros.'],
  ['Confira os dados','Compare nome, cidade e telefone da assistência com o que aparece na lista do fabricante.'],
  ['Na dúvida, pergunte ao fabricante','O canal oficial da marca confirma se a assistência continua autorizada e para quais linhas de produto.']
 ], 'ol')}
 <a class="link" target="_blank" rel="noopener noreferrer" href="${esc(evoxx.fonte)}">Lista oficial de assistências EVOXX em São Paulo</a></div></section>`,
  entries:[
   ['A JB é assistência técnica autorizada EVOXX?','Sim. A JB Soluções Odontológicas está na rede de assistência técnica autorizada da EVOXX, e a confirmação fica na lista oficial publicada pelo fabricante.'],
   ['A JB atende equipamentos de outras marcas?','Sim. A JB atende equipamentos odontológicos de todas as marcas. A autorização de fabricante, porém, é específica da EVOXX.'],
   ['Como confirmar se uma assistência é autorizada?','Consulte a lista oficial no site do fabricante e compare nome, cidade e telefone. Se tiver dúvida, fale com o canal oficial da marca.']
  ],
  grafo:[]
 })

 return paginas
}

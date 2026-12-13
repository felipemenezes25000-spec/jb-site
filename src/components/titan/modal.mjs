export function makeModal({ equipment, i, staff }) {
  const text = input => String(input).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const rows = equipment.map(({ name, slug }) =>
    `<button type="button" data-eq="${text(slug)}"><img loading="lazy" width="46" height="46" alt="" src="/assets/equip/${text(slug)}.webp"><span>${text(name)}</span></button>`
  ).join('')
  const people = staff.map(([name, number, phone]) =>
    `<label class="t-person"><input type="radio" name="t-person" value="${text(number)}" data-tech="${text(name)}" autocomplete="off"><span class="t-person-info">${i('whats')}<span>${text(name)}<small>${text(phone)}</small></span></span></label>`
  ).join('')
  return `<dialog id="assist" aria-labelledby="modal-title" aria-describedby="step-label">
  <div class="t-head">
    <div class="t-bar">
      <button type="button" class="back" aria-label="Voltar à etapa anterior" hidden><span>Voltar</span></button>
      <span id="step-label">Triagem técnica</span>
      <button type="button" class="round exit" aria-label="Fechar atendimento">${i('close')}</button>
    </div>
    <div class="t-progress" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
  </div>
  <div class="modal-body">
    <h2 id="modal-title" tabindex="-1" autofocus>Qual é o equipamento?</h2>
    <div class="panel" id="pick">
      <label class="search">${i('search')}<input type="search" id="pick-search" aria-label="Buscar equipamento" aria-controls="pick-results" placeholder="Buscar equipamento" autocomplete="off" enterkeyhint="search"></label>
      <p class="sr" id="pick-count" role="status"></p>
      <div class="pick-list" id="pick-results">
        ${rows}
        <button type="button" data-eq="outro">${i('tools')}<span>Outro equipamento</span></button>
        <button type="button" data-eq="infraestrutura">${i('building')}<span>Infraestrutura de água e esgoto</span></button>
      </div>
      <button type="button" class="link skip-pick">${i('headset')} Falar direto com um técnico</button>
    </div>
    <div class="panel" id="symptoms" hidden>
      <p class="t-context" id="prompt"></p>
      <div class="t-options"></div>
    </div>
    <form class="panel" autocomplete="off" id="identification" hidden>
      <p class="t-context" id="t-summary"></p>
      <div id="equipment-id">
        <label class="field" id="t-unknown" hidden>Nome do equipamento <span>(opcional)</span>
          <input type="text" id="t-device" placeholder="Como você chama o aparelho?" maxlength="70">
        </label>
        <div class="t-pair">
          <label class="field">Marca <span>(opcional)</span><input type="text" id="t-brand" maxlength="50" placeholder="Fabricante"></label>
          <label class="field">Modelo <span>(opcional)</span><input type="text" id="t-model" maxlength="60" placeholder="Modelo"></label>
        </div>
        <label class="field">Código de erro ou série <span>(opcional)</span><input type="text" id="serial" maxlength="60" autocapitalize="off" spellcheck="false" placeholder="Código ou número de série"></label>
      </div>
      <label class="field" id="t-location" hidden>Cidade e bairro <span>(opcional)</span><input type="text" id="t-city" maxlength="80" placeholder="Local do consultório"></label>
      <label class="field" for="other"><span id="t-detail-label">Observação</span> <span id="t-detail-hint">(opcional)</span></label>
      <textarea id="other" rows="2" maxlength="360" aria-describedby="t-privacy"></textarea>
      <small id="t-privacy">Evite incluir dados pessoais ou informações de pacientes.</small>
      <button class="btn primary to-review" type="submit">Escolher técnico</button>
    </form>
    <div class="panel" id="review" hidden>
      <fieldset class="t-people"><legend class="sr">Escolha um técnico para revisar a mensagem</legend>${people}</fieldset>
      <p id="t-review-hint">Selecione um técnico para revisar a mensagem antes de abrir o WhatsApp.</p>
      <div id="t-message" hidden>
        <div class="t-draft-head">
          <label class="field" for="draft">Sua mensagem</label>
          <button type="button" class="link copy" aria-live="polite">${i('copy')}<span>Copiar</span></button>
        </div>
        <textarea id="draft" autocomplete="off" maxlength="1200" rows="7" aria-describedby="t-confirm t-empty"></textarea>
        <small id="t-empty" role="alert" hidden>Escreva uma mensagem para continuar.</small>
        <small id="t-confirm">Você pode editar o texto aqui. O envio é confirmado no WhatsApp.</small>
        <a class="btn primary" target="_blank" rel="noopener noreferrer" id="wa-triage">${i('whats')} Abrir WhatsApp</a>
      </div>
      <button type="button" class="link restart" hidden>${i('tools')} Iniciar triagem</button>
    </div>
  </div>
</dialog>`
}

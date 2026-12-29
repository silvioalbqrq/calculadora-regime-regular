/**
 * Aplicação Principal da Calculadora RTC - Regime Regular
 */

import {
  CST_DESCRICOES,
  CLASSIFICACOES_TRIBUTARIAS,
  MUNICIPIOS_PADRAO,
  round2,
  formatMoeda,
  formatPercent,
  calcularBaseUnificada,
  processarOperacaoCompleta,
  gerarXmlNFe
} from './rtc-engine.js';

// Estado global da aplicação
let operacao = {
  id: '6194602ea71cbf9431c236de4409d920',
  versao: '1.0.0',
  dhFatoGerador: '2027-03-10T10:00:00-03:00',
  uf: 'RS',
  municipio: 4314902,
  tipoEnteGov: 'GERAL',
  aliquotasNominais: {
    cbs: 10.40,
    ibsEstadual: 0.05,
    ibsMunicipal: 0.05
  },
  itens: []
};

// Exemplo de 4 itens baseado no repositório Serpro, com CBS de 2027 atualizada para 10,40% em 29/12/2026 (Resolução do Senado nº 61/2026)
const ITENS_EXEMPLO_OFICIAL = [
  {
    numero: 1,
    descricao: 'Arroz da Cesta Básica Nacional (100% redução)',
    ncm: '10063021',
    cst: '200',
    cClassTrib: '200003',
    baseCalculo: 100.00,
    quantidade: 20,
    unidade: 'KG',
    aliquotasNominais: { cbs: 10.40, ibsEstadual: 0.05, ibsMunicipal: 0.05 },
    impostoSeletivo: { ativo: false }
  },
  {
    numero: 2,
    descricao: 'Cerveja e Chopp (com Imposto Seletivo)',
    ncm: '22030000',
    cst: '000',
    cClassTrib: '000001',
    baseCalculo: 165.00,
    quantidade: 12,
    unidade: 'LT',
    aliquotasNominais: { cbs: 10.40, ibsEstadual: 0.05, ibsMunicipal: 0.05 },
    impostoSeletivo: {
      ativo: true,
      cst: '000',
      cClassTrib: '000001',
      baseCalculo: 150.00,
      aliquotaAdValorem: 10.00,
      aliquotaAdRem: 0.00,
      impostoInformado: 15.00
    }
  },
  {
    numero: 3,
    descricao: 'Serviço de Educação Infantil/Básica (60% redução)',
    nbs: '122011200',
    cst: '200',
    cClassTrib: '200028',
    baseCalculo: 1200.00,
    quantidade: 1,
    unidade: 'UN',
    aliquotasNominais: { cbs: 10.40, ibsEstadual: 0.05, ibsMunicipal: 0.05 },
    impostoSeletivo: { ativo: false }
  },
  {
    numero: 4,
    descricao: 'Carne bovina in natura (60% redução)',
    ncm: '02013000',
    cst: '200',
    cClassTrib: '200035',
    baseCalculo: 80.00,
    quantidade: 5,
    unidade: 'KG',
    aliquotasNominais: { cbs: 10.40, ibsEstadual: 0.05, ibsMunicipal: 0.05 },
    impostoSeletivo: { ativo: false }
  }
];

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  setupTabs();
  setupGlobalControls();
  setupBaseUnificada();
  carregarExemplo();
  recalcularTudo();
});

// Configuração das Abas
function setupTabs() {
  const tabs = document.querySelectorAll('.tab-btn');
  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetPane = document.getElementById(targetId);
      if (targetPane) targetPane.classList.add('active');
    });
  });
}

// Configuração dos Controles Globais da Operação
function setupGlobalControls() {
  const opData = document.getElementById('op-data');
  const opUf = document.getElementById('op-uf');
  const opMunSelect = document.getElementById('op-municipio-select');
  const opMunCustom = document.getElementById('op-municipio-custom');
  const opEnte = document.getElementById('op-ente');
  const opAliqCBS = document.getElementById('op-aliq-cbs');
  const opAliqIbsUf = document.getElementById('op-aliq-ibs-uf');
  const opAliqIbsMun = document.getElementById('op-aliq-ibs-mun');
  const opUfOutroInput = document.getElementById('op-uf-outro');

  // --- NOVO: Toggle "Outra UF" ---
  function atualizarInputUfOutro() {
    if (!opUfOutroInput) return;
    if (opUf.value === 'OUTRO') {
      opUfOutroInput.style.display = 'block';
      opUfOutroInput.value = '';
    } else {
      opUfOutroInput.style.display = 'none';
    }
  }
  opUf.addEventListener('change', atualizarInputUfOutro);
  // Executa ao carregar caso já venha "OUTRO" selecionado
  atualizarInputUfOutro();

  const atualizarGlobais = () => {
    operacao.dhFatoGerador = opData.value ? `${opData.value}:00:00-03:00` : new Date().toISOString();
    operacao.uf = opUf.value === 'OUTRO' ? (opUfOutroInput?.value || 'RS') : opUf.value;
    operacao.tipoEnteGov = opEnte.value;
    operacao.aliquotasNominais.cbs = Number(opAliqCBS.value || 0);
    operacao.aliquotasNominais.ibsEstadual = Number(opAliqIbsUf.value || 0);
    operacao.aliquotasNominais.ibsMunicipal = Number(opAliqIbsMun.value || 0);

    if (opMunSelect.value === 'custom') {
      opMunCustom.style.display = 'block';
      operacao.municipio = Number(opMunCustom.value || 0);
    } else {
      opMunCustom.style.display = 'none';
      operacao.municipio = Number(opMunSelect.value);
    }

    recalcularTudo();
  };

  [opData, opUf, opMunSelect, opMunCustom, opEnte, opAliqCBS, opAliqIbsUf, opAliqIbsMun].forEach(input => {
    if (input) input.addEventListener('input', atualizarGlobais);
  });

  document.getElementById('btn-replicar-aliquotas')?.addEventListener('click', () => {
    operacao.itens.forEach(it => {
      it.aliquotasNominais = {
        cbs: operacao.aliquotasNominais.cbs,
        ibsEstadual: operacao.aliquotasNominais.ibsEstadual,
        ibsMunicipal: operacao.aliquotasNominais.ibsMunicipal
      };
    });
    renderizarItens();
    recalcularTudo();
    alert('Alíquotas replicadas com sucesso em todos os itens!');
  });

  document.getElementById('btn-adicionar-item')?.addEventListener('click', () => {
    const novoNum = operacao.itens.length + 1;
    operacao.itens.push({
      numero: novoNum,
      descricao: `Item ${novoNum} - Mercadoria Geral`,
      ncm: '09024000',
      cst: '000',
      cClassTrib: '000001',
      baseCalculo: 100.00,
      quantidade: 1,
      unidade: 'UN',
      aliquotasNominais: { ...operacao.aliquotasNominais },
      impostoSeletivo: { ativo: false }
    });
    renderizarItens();
    recalcularTudo();
  });

  document.getElementById('btn-limpar-itens')?.addEventListener('click', () => {
    if (confirm('Deseja realmente limpar todos os itens da operação?')) {
      operacao.itens = [];
      renderizarItens();
      recalcularTudo();
    }
  });

  document.getElementById('btn-carregar-exemplo')?.addEventListener('click', () => {
    carregarExemplo();
    recalcularTudo();
  });

  document.getElementById('btn-exportar-json')?.addEventListener('click', exportarJson);
  document.getElementById('btn-copiar-xml')?.addEventListener('click', copiarXml);
  document.getElementById('btn-baixar-xml')?.addEventListener('click', baixarXml);
  document.getElementById('btn-copiar-payload-json')?.addEventListener('click', copiarJsonPayload);
  document.getElementById('btn-testar-api')?.addEventListener('click', testarConexaoApi);
}

function carregarExemplo() {
  operacao.itens = JSON.parse(JSON.stringify(ITENS_EXEMPLO_OFICIAL));
  renderizarItens();
}

// Renderização dos cards de itens
function renderizarItens() {
  const container = document.getElementById('itens-container');
  if (!container) return;
  container.innerHTML = '';

  operacao.itens.forEach((item, index) => {
    item.numero = index + 1;
    const itemCard = document.createElement('div');
    itemCard.className = 'item-card';
    itemCard.id = `item-card-${item.numero}`;

    const isIS = item.impostoSeletivo && item.impostoSeletivo.ativo;
    const classConfig = CLASSIFICACOES_TRIBUTARIAS.find(c => c.codigo === item.cClassTrib);
    const redPercent = item.cst === '200' ? (classConfig ? classConfig.reducao : 60) : 0;

    itemCard.innerHTML = `
      <div class="item-card-header" onclick="toggleItemCollapse(${item.numero})">
        <div class="item-header-info">
          <span class="item-badge-num">#${item.numero}</span>
          <span class="item-header-title">${escapeHtml(item.descricao || `Item ${item.numero}`)}</span>
          <span class="item-tag">CST ${item.cst || '000'}</span>
          <span class="item-tag">${item.ncm ? `NCM: ${item.ncm}` : `NBS: ${item.nbs || '-'}`}</span>
          ${redPercent > 0 ? `<span class="item-tag reduction">Redução ${redPercent}%</span>` : ''}
          ${isIS ? `<span class="item-tag seletivo">Com Imposto Seletivo</span>` : ''}
        </div>
        <div style="display:flex; align-items:center; gap:0.5rem;" onclick="event.stopPropagation()">
          <button class="btn btn-secondary btn-sm" onclick="duplicarItem(${item.numero})" title="Duplicar Item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          </button>
          <button class="btn btn-outline-danger btn-sm" onclick="removerItem(${item.numero})" title="Excluir Item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      </div>

      <div class="item-card-body">
        <div class="grid-3">
          <div class="form-group" style="grid-column: span 2;">
            <label class="form-label">Descrição do Produto ou Serviço</label>
            <input type="text" class="form-control" value="${escapeHtml(item.descricao || '')}" onchange="atualizarItemCampo(${item.numero}, 'descricao', this.value)">
          </div>
          <div class="form-group">
            <label class="form-label">Tipo de Identificação</label>
            <div style="display:flex; gap:0.5rem;">
              <select class="form-control" style="width:90px;" onchange="alternarTipoNcmNbs(${item.numero}, this.value)">
                <option value="NCM" ${item.ncm ? 'selected' : ''}>NCM</option>
                <option value="NBS" ${item.nbs ? 'selected' : ''}>NBS</option>
              </select>
              <input type="text" class="form-control" value="${escapeHtml(item.ncm || item.nbs || '')}" placeholder="Código numérico" onchange="atualizarCodigoNcmNbs(${item.numero}, this.value)">
            </div>
          </div>
        </div>

        <div class="grid-4">
          <div class="form-group">
            <label class="form-label">CST (IBS / CBS)</label>
            <select class="form-control" onchange="atualizarItemCampo(${item.numero}, 'cst', this.value)">
              <option value="000" ${item.cst === '000' ? 'selected' : ''}>000 - Tributação integral</option>
              <option value="200" ${item.cst === '200' ? 'selected' : ''}>200 - Alíquota reduzida (ex: cesta básica, saúde)</option>
              <option value="400" ${item.cst === '400' ? 'selected' : ''}>400 - Isenção</option>
              <option value="410" ${item.cst === '410' ? 'selected' : ''}>410 - Imunidade e não incidência</option>
              <option value="510" ${item.cst === '510' ? 'selected' : ''}>510 - Diferimento (referência; regra própria)</option>
              <option value="550" ${item.cst === '550' ? 'selected' : ''}>550 - Suspensão (referência; regra própria)</option>
              <option value="620" ${item.cst === '620' ? 'selected' : ''}>620 - Tributação Monofásica (referência; regra própria)</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Classificação (cClassTrib)</label>
            <select class="form-control" onchange="atualizarItemCampo(${item.numero}, 'cClassTrib', this.value)">
              ${CLASSIFICACOES_TRIBUTARIAS.map(ct => `
                <option value="${ct.codigo}" ${item.cClassTrib === ct.codigo ? 'selected' : ''}>
                  ${ct.codigo} (${ct.reducao > 0 ? `Redução ${ct.reducao}%` : 'Padrão'}) - ${ct.descricao.substring(0, 42)}...
                </option>
              `).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Base de Cálculo Informada (R$)</label>
            <input type="number" step="0.01" class="form-control" value="${item.baseCalculo}" onchange="atualizarItemCampo(${item.numero}, 'baseCalculo', Number(this.value))">
          </div>
          <div class="form-group">
            <label class="form-label">Quantidade e Unidade</label>
            <div style="display:flex; gap:0.5rem;">
              <input type="number" step="0.01" class="form-control" value="${item.quantidade}" style="flex:1;" onchange="atualizarItemCampo(${item.numero}, 'quantidade', Number(this.value))">
              <input type="text" class="form-control" value="${escapeHtml(item.unidade || 'UN')}" style="width:75px;" placeholder="UN" onchange="atualizarItemCampo(${item.numero}, 'unidade', this.value)">
            </div>
          </div>
        </div>
      </div>

      <!-- Seção do Imposto Seletivo -->
      <div class="switch-group">
        <label class="switch">
          <input type="checkbox" ${isIS ? 'checked' : ''} onchange="toggleImpostoSeletivo(${item.numero}, this.checked)">
          <span class="slider"></span>
        </label>
        <span style="font-weight:600; font-size:0.88rem; color:${isIS ? 'var(--purple)' : 'var(--text-main)'};">
          Incidência de Imposto Seletivo (IS) neste item
        </span>
        <small style="color:var(--text-muted);">(Bebidas alcoólicas, cigarros, veículos, etc. Conforme LC 214/2025)</small>
      </div>

      ${isIS ? `
        <div class="seletivo-panel">
          <div style="font-weight:700; color:var(--purple); margin-bottom:0.6rem; font-size:0.88rem;">
            Parâmetros do Imposto Seletivo (CST e Alíquotas)
          </div>
          <div class="grid-4">
            <div class="form-group">
              <label class="form-label">CST do Imposto Seletivo</label>
              <select class="form-control" onchange="atualizarISCampo(${item.numero}, 'cst', this.value)">
                <option value="000" ${item.impostoSeletivo.cst === '000' ? 'selected' : ''}>000 - Tributado com Imposto Seletivo</option>
                <option value="100" ${item.impostoSeletivo.cst === '100' ? 'selected' : ''}>100 - Imunidade do IS</option>
                <option value="550" ${item.impostoSeletivo.cst === '550' ? 'selected' : ''}>550 - Suspensão</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Alíquota Ad Valorem (%)</label>
              <input type="number" step="0.01" class="form-control" value="${item.impostoSeletivo.aliquotaAdValorem || 0}" onchange="atualizarISCampo(${item.numero}, 'aliquotaAdValorem', Number(this.value))">
            </div>
            <div class="form-group">
              <label class="form-label">Alíquota Ad Rem (R$/Unidade)</label>
              <input type="number" step="0.01" class="form-control" value="${item.impostoSeletivo.aliquotaAdRem || 0}" onchange="atualizarISCampo(${item.numero}, 'aliquotaAdRem', Number(this.value))">
            </div>
            <div class="form-group">
              <label class="form-label">IS Informado / Já Retido (R$)</label>
              <input type="number" step="0.01" class="form-control" value="${item.impostoSeletivo.impostoInformado || 0}" onchange="atualizarISCampo(${item.numero}, 'impostoInformado', Number(this.value))">
            </div>
          </div>
          <p style="font-size:0.78rem; color:#6b21a8; margin-top:0.35rem;">
            <strong>Regra Oficial do Serpro:</strong> A base de cálculo da CBS e do IBS incorporará automaticamente o valor do Imposto Seletivo apurado: <code>vBC = Base - IS_Informado + IS_Calculado</code>.
          </p>
        </div>
      ` : ''}

      <!-- Memória de Cálculo Dinâmica do Item -->
      <div id="memoria-item-${item.numero}" class="calculation-box">
        Carregando memória de cálculo...
      </div>
    `;

    container.appendChild(itemCard);
  });
}

// Manipulação de Itens
window.toggleItemCollapse = function(numero) {
  const card = document.getElementById(`item-card-${numero}`);
  if (card) card.classList.toggle('collapsed');
};

window.duplicarItem = function(numero) {
  const item = operacao.itens.find(i => i.numero === numero);
  if (!item) return;
  const novoItem = JSON.parse(JSON.stringify(item));
  novoItem.numero = operacao.itens.length + 1;
  novoItem.descricao = `${novoItem.descricao} (Cópia)`;
  operacao.itens.push(novoItem);
  renderizarItens();
  recalcularTudo();
};

window.removerItem = function(numero) {
  operacao.itens = operacao.itens.filter(i => i.numero !== numero);
  renderizarItens();
  recalcularTudo();
};

window.atualizarItemCampo = function(numero, campo, valor) {
  const item = operacao.itens.find(i => i.numero === numero);
  if (!item) return;
  item[campo] = valor;
  recalcularTudo();
};

window.alternarTipoNcmNbs = function(numero, tipo) {
  const item = operacao.itens.find(i => i.numero === numero);
  if (!item) return;
  if (tipo === 'NCM') {
    item.ncm = item.nbs || '10063021';
    delete item.nbs;
  } else {
    item.nbs = item.ncm || '122011200';
    delete item.ncm;
  }
  renderizarItens();
  recalcularTudo();
};

window.atualizarCodigoNcmNbs = function(numero, codigo) {
  const item = operacao.itens.find(i => i.numero === numero);
  if (!item) return;
  if (item.nbs) item.nbs = codigo;
  else item.ncm = codigo;
  recalcularTudo();
};

window.toggleImpostoSeletivo = function(numero, ativo) {
  const item = operacao.itens.find(i => i.numero === numero);
  if (!item) return;
  if (!item.impostoSeletivo) item.impostoSeletivo = {};
  item.impostoSeletivo.ativo = ativo;
  if (ativo && !item.impostoSeletivo.cst) {
    item.impostoSeletivo.cst = '000';
    item.impostoSeletivo.cClassTrib = '000001';
    item.impostoSeletivo.aliquotaAdValorem = 10.0;
    item.impostoSeletivo.aliquotaAdRem = 0.0;
  }
  renderizarItens();
  recalcularTudo();
};

window.atualizarISCampo = function(numero, campo, valor) {
  const item = operacao.itens.find(i => i.numero === numero);
  if (!item || !item.impostoSeletivo) return;
  item.impostoSeletivo[campo] = valor;
  recalcularTudo();
};

// --- NOVO: Função para obter UF efetiva (considerando "Outra UF") ---
function getUfEfetiva() {
  return operacao.uf === 'OUTRO' ? (document.getElementById('op-uf-outro')?.value || 'RS') : operacao.uf;
}

// Recálculo Completo e Atualização da Interface
function recalcularTudo() {
  const resultado = processarOperacaoCompleta(operacao);

  // 1. Atualizar KPIs do Topo
  document.getElementById('kpi-vbc').textContent = formatMoeda(resultado.totais.baseCalculo);
  document.getElementById('kpi-vis').textContent = formatMoeda(resultado.totais.impostoSeletivo);
  document.getElementById('kpi-vcbs').textContent = formatMoeda(resultado.totais.cbs);
  document.getElementById('kpi-vibs-uf').textContent = formatMoeda(resultado.totais.ibsEstadual);
  document.getElementById('kpi-vibs-mun').textContent = formatMoeda(resultado.totais.ibsMunicipal);
  document.getElementById('kpi-vtotal').textContent = formatMoeda(resultado.totais.totalTributos);

  const percentualCarga = resultado.totais.baseCalculo > 0
    ? ((resultado.totais.totalTributos / resultado.totais.baseCalculo) * 100).toFixed(2)
    : '0.00';
  document.getElementById('kpi-percentual-total').textContent = `Carga média estimada: ${percentualCarga}%`;

  // 2. Atualizar memórias de cálculo individuais nos cards
  resultado.itens.forEach(it => {
    const memEl = document.getElementById(`memoria-item-${it.nObj}`);
    if (memEl) {
      const g = it.tribCalc.IBSCBS.gIBSCBS;
      let html = `<p><strong>Memória de Cálculo (Item ${it.nObj}):</strong></p>`;
      if (it.tribCalc.IS) {
        html += `<p style="color:#6d28d9;">• <strong>Imposto Seletivo:</strong> ${it.tribCalc.IS.memoriaCalculo}</p>`;
      }
      html += `<p>• <strong>Base Efetiva CBS/IBS:</strong> ${formatMoeda(it.vBC)} (Base Informada ${formatMoeda(it.baseCalculoOriginal)}${it.valorIS > 0 ? ` + IS ${formatMoeda(it.valorIS)}` : ''})</p>`;
      html += `<p>• <strong>CBS Federal:</strong> ${g.gCBS.memoriaCalculo}</p>`;
      html += `<p>• <strong>IBS Estadual (UF):</strong> ${g.gIBSUF.memoriaCalculo}</p>`;
      html += `<p>• <strong>IBS Municipal:</strong> ${g.gIBSMun.memoriaCalculo}</p>`;
      html += `<p style="font-weight:600; margin-top:0.4rem;">Total de Tributos deste Item: ${formatMoeda(it.valorTotalTributos)}</p>`;
      memEl.innerHTML = html;
    }
  });

  // 3. Atualizar Tabela Resumo Sintética
  const tbody = document.getElementById('tabela-resumo-tbody');
  if (tbody) {
    if (resultado.itens.length === 0) {
      tbody.innerHTML = `<tr><td colspan="10" style="text-align:center; color:var(--text-muted); padding:2rem;">Nenhum item na operação. Clique em "Adicionar Item" ou "Carregar Exemplo Oficial".</td></tr>`;
    } else {
      tbody.innerHTML = resultado.itens.map(it => `
        <tr>
          <td><strong>#${it.nObj}</strong></td>
          <td>${escapeHtml(it.descricao || '')}</td>
          <td><span class="item-tag">CST ${it.tribCalc.IBSCBS.CST}</span></td>
          <td><code>${it.tribCalc.IBSCBS.cClassTrib}</code></td>
          <td>${formatMoeda(it.vBC)}</td>
          <td style="color:${it.valorIS > 0 ? 'var(--purple)' : 'inherit'}; font-weight:${it.valorIS > 0 ? '600' : 'normal'};">
            ${formatMoeda(it.valorIS)}
          </td>
          <td>${formatMoeda(it.valorCBS)}</td>
          <td>${formatMoeda(it.valorIBS)}</td>
          <td style="font-weight:700; color:var(--primary);">${formatMoeda(it.valorTotalTributos)}</td>
          <td><span class="badge-official" style="font-size:0.7rem;">${it.estadoItem}</span></td>
        </tr>
      `).join('');
    }
  }

  // 4. Gerar e Atualizar XML Fiscal
  const xmlGerado = gerarXmlNFe(resultado);
  const xmlOutput = document.getElementById('xml-output');
  if (xmlOutput) {
    xmlOutput.textContent = xmlGerado;
  }

  // 5. Atualizar JSON da Operação Oficial
  const jsonOperacaoEl = document.getElementById('json-operacao-output');
  if (jsonOperacaoEl) {
    jsonOperacaoEl.textContent = JSON.stringify(resultado.saidaOficial, null, 2);
  }
}

// Configuração e Cálculo da Base Unificada
function setupBaseUnificada() {
  const buAno = document.getElementById('bu-ano');
  const buModelo = document.getElementById('bu-modelo');
  const buNatureza = document.getElementById('bu-natureza');
  const buInputs = document.querySelectorAll('.bu-input');

  const atualizarBaseUnificada = () => {
    const ano = Number(buAno.value);
    const modelo = Number(buModelo.value);
    const natureza = buNatureza.value;

    const componentes = {};
    buInputs.forEach(inp => {
      const tag = inp.id.replace('bu-', '');
      componentes[tag] = Number(inp.value || 0);
    });

    const res = calcularBaseUnificada({
      anoFatoGerador: ano,
      tipoDocumento: modelo,
      natureza,
      componentes
    });

    document.getElementById('bu-res-rg').textContent = formatMoeda(res.baseRG);
    document.getElementById('bu-res-is').textContent = formatMoeda(res.baseIS);
    document.getElementById('bu-res-sn').textContent = formatMoeda(res.baseSN);

    const avisosContainer = document.getElementById('bu-avisos-container');
    if (avisosContainer) {
      if (res.avisos.length > 0) {
        avisosContainer.innerHTML = res.avisos.map(aviso => `
          <div class="alert alert-warning">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            <div><strong>Aviso de Vigência / Regra Fiscal:</strong> ${escapeHtml(aviso)}</div>
          </div>
        `).join('');
      } else {
        avisosContainer.innerHTML = `
          <div class="alert alert-success">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            <div>Todos os componentes informados estão ativos e compõem as bases regularmente para o ano e modelo selecionados.</div>
          </div>
        `;
      }
    }
  };

  [buAno, buModelo, buNatureza].forEach(el => el?.addEventListener('change', atualizarBaseUnificada));
  buInputs.forEach(el => el.addEventListener('input', atualizarBaseUnificada));

  document.getElementById('btn-exemplo-base-unificada')?.addEventListener('click', () => {
    buAno.value = '2027';
    buModelo.value = '55';
    buNatureza.value = 'BEM';
    document.getElementById('bu-vProd').value = '1000.00';
    document.getElementById('bu-vFrete').value = '50.00';
    document.getElementById('bu-vSeg').value = '20.00';
    document.getElementById('bu-vOutro').value = '10.00';
    document.getElementById('bu-vDesc').value = '50.00';
    document.getElementById('bu-vIS').value = '30.00';
    document.getElementById('bu-vPIS').value = '9.25';
    document.getElementById('bu-vCOFINS').value = '46.25';
    document.getElementById('bu-vICMS').value = '180.00';
    document.getElementById('bu-vFCP').value = '10.00';
    document.getElementById('bu-vISSQN').value = '0.00';
    atualizarBaseUnificada();
  });

  atualizarBaseUnificada();
}

// Funções Utilitárias de Exportação e Cópia
function exportarJson() {
  const jsonStr = JSON.stringify(operacao, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `operacao-rtc-${new Date().toISOString().substring(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function copiarXml() {
  const xmlOutput = document.getElementById('xml-output');
  if (!xmlOutput) return;
  navigator.clipboard.writeText(xmlOutput.textContent).then(() => {
    alert('XML copiado para a área de transferência!');
  });
}

function baixarXml() {
  const xmlOutput = document.getElementById('xml-output');
  if (!xmlOutput) return;
  const blob = new Blob([xmlOutput.textContent], { type: 'application/xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nfe-rtc-${new Date().toISOString().substring(0, 10)}.xml`;
  a.click();
  URL.revokeObjectURL(url);
}

function copiarJsonPayload() {
  const jsonEl = document.getElementById('json-operacao-output');
  if (!jsonEl) return;
  navigator.clipboard.writeText(jsonEl.textContent).then(() => {
    alert('JSON oficial copiado com sucesso!');
  });
}

async function testarConexaoApi() {
  const urlInput = document.getElementById('api-base-url');
  const statusBox = document.getElementById('api-status-box');
  const baseUrl = urlInput ? urlInput.value.trim() : 'http://localhost:8080/api/calculadora';

  if (!statusBox) return;
  statusBox.className = 'alert alert-info';
  statusBox.innerHTML = `Testando conexão com <code>${escapeHtml(baseUrl)}</code>...`;

  try {
    const res = await fetch(`${baseUrl}/dados-abertos/situacoes-tributarias/cbs-ibs?data=2026-01-01`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });

    if (res.ok) {
      statusBox.className = 'alert alert-success';
      statusBox.innerHTML = `<strong>Conexão bem sucedida!</strong> A API local do Serpro está ativa e respondendo em <code>${escapeHtml(baseUrl)}</code>.`;
    } else {
      statusBox.className = 'alert alert-warning';
      statusBox.innerHTML = `API respondeu com status HTTP ${res.status}. Certifique-se de que o perfil offline está iniciado.`;
    }
  } catch (err) {
    statusBox.className = 'alert alert-warning';
    statusBox.innerHTML = `<strong>Servidor offline ou inacessível no momento:</strong> ${escapeHtml(err.message)}.<br>O site continua funcionando 100% de forma autônoma via <strong>Motor Local JavaScript</strong>!`;
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
/**
 * RTC Engine - Motor de Cálculo da Reforma Tributária do Consumo (LC 214/2025)
 * Implementação de referência baseada nas regras oficiais do repositório
 * silvioalbqrq/calculadora-rtc-regime-regular (Receita Federal / Serpro)
 */

export const CST_DESCRICOES = {
  // IBS e CBS — 18 CST conferidos em 29/12/2026 (IT 2025.002; sem mudança na v1.80)
  '000': 'Tributação integral',
  '010': 'Tributação com alíquotas uniformes',
  '011': 'Tributação com alíquotas uniformes reduzidas',
  '200': 'Alíquota reduzida',
  '220': 'Alíquota fixa',
  '221': 'Alíquota fixa proporcional',
  '222': 'Redução de Base de Cálculo',
  '400': 'Isenção',
  '410': 'Imunidade e não incidência',
  '510': 'Diferimento',
  '515': 'Diferimento com redução de alíquota',
  '550': 'Suspensão',
  '620': 'Tributação Monofásica',
  '800': 'Transferência de crédito',
  '810': 'Ajuste de IBS na ZFM',
  '811': 'Ajustes',
  '820': 'Tributação em documento específico',
  '830': 'Exclusão da Base de Cálculo',
  // Imposto Seletivo
  'IS_000': 'Tributado com Imposto Seletivo',
  'IS_100': 'Imunidade do Imposto Seletivo',
  'IS_200': 'Não ocorrência do Fato Gerador do IS',
  'IS_300': 'Devolução de mercadoria sujeita a IS',
  'IS_410': 'Exportação (imune a IS)',
  'IS_550': 'Suspensão do Imposto Seletivo'
};

export const CLASSIFICACOES_TRIBUTARIAS = [
  { codigo: '000001', cst: '000', reducao: 0, descricao: 'Operação padrão sem redução de alíquota', baseLegal: 'LC 214/2025' },
  { codigo: '200001', cst: '200', reducao: 100, descricao: 'Cesta Básica Nacional de Alimentos (alíquota zero / redução 100%)', baseLegal: 'LC 214/2025, Art. 128' },
  { codigo: '200003', cst: '200', reducao: 100, descricao: 'Arroz da Cesta Básica Nacional (redução de 100%)', baseLegal: 'LC 214/2025, Anexo I' },
  { codigo: '200009', cst: '200', reducao: 100, descricao: 'Medicamentos registrados na Anvisa nas destinações do art. 146, conforme a lista oficial (Portaria Conjunta MF/CGIBS nº 20/2026, 875 itens)', baseLegal: 'LC 214/2025, Art. 146' },
  { codigo: '200053', cst: '200', reducao: 100, descricao: 'Medicamentos registrados classificados como soros ou vacinas', baseLegal: 'LC 214/2025, Art. 146, § 1º, III' },
  { codigo: '200032', cst: '200', reducao: 60, descricao: 'Demais medicamentos registrados na Anvisa ou manipulados, ressalvados os de alíquota zero', baseLegal: 'LC 214/2025, Art. 133' },
  { codigo: '200020', cst: '200', reducao: 60, descricao: 'Serviços de saúde humana e dispositivos médicos (redução de 60%)', baseLegal: 'LC 214/2025, Art. 130' },
  { codigo: '200028', cst: '200', reducao: 60, descricao: 'Serviços de educação infantil, básica, superior e profissional (redução de 60%)', baseLegal: 'LC 214/2025, Art. 129' },
  { codigo: '200030', cst: '200', reducao: 60, descricao: 'Dispositivos médicos do Anexo IV (redução de 60%)', baseLegal: 'LC 214/2025, Art. 131' },
  { codigo: '200035', cst: '200', reducao: 60, descricao: 'Carnes bovina, suína, ovina e aves in natura (redução de 60%)', baseLegal: 'LC 214/2025, Art. 136' },
  { codigo: '200038', cst: '200', reducao: 60, descricao: 'Insumos agropecuários e aquícolas do Anexo IX, incluída a lista de 116 insumos para fabricação de defensivos agropecuários (Portaria Conjunta MF/CGIBS nº 19/2026) (redução de 60%)', baseLegal: 'LC 214/2025, Art. 138' },
  { codigo: '200040', cst: '200', reducao: 30, descricao: 'Profissionais liberais submetidos a fiscalização de conselho (redução de 30%)', baseLegal: 'LC 214/2025, Art. 140' },
  { codigo: '510001', cst: '510', reducao: 0, descricao: 'Diferimento (regra própria; o motor local não apura o diferimento)', baseLegal: 'LC 214/2025' }
];

export const MUNICIPIOS_PADRAO = [
  { ibge: 4314902, nome: 'Porto Alegre', uf: 'RS' },
  { ibge: 3550308, nome: 'São Paulo', uf: 'SP' },
  { ibge: 3304557, nome: 'Rio de Janeiro', uf: 'RJ' },
  { ibge: 3106200, nome: 'Belo Horizonte', uf: 'MG' },
  { ibge: 4106902, nome: 'Curitiba', uf: 'PR' },
  { ibge: 5300108, nome: 'Brasília', uf: 'DF' },
  { ibge: 2927408, nome: 'Salvador', uf: 'BA' },
  { ibge: 2304400, nome: 'Fortaleza', uf: 'CE' },
  { ibge: 2611606, nome: 'Recife', uf: 'PE' },
  { ibge: 1302603, nome: 'Manaus', uf: 'AM' },
  { ibge: 5208707, nome: 'Goiânia', uf: 'GO' },
  { ibge: 4205407, nome: 'Florianópolis', uf: 'SC' },
  { ibge: 2704302, nome: 'Maceió', uf: 'AL' }
];

// Arredondamento fiscal rigoroso em 2 e 4 casas decimais
export function round2(val) {
  if (val == null || isNaN(val)) return 0;
  return Math.round((Number(val) + Number.EPSILON) * 100) / 100;
}

export function round4(val) {
  if (val == null || isNaN(val)) return 0;
  return Math.round((Number(val) + Number.EPSILON) * 10000) / 10000;
}

export function formatMoeda(val) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);
}

export function formatPercent(val) {
  return `${Number(val || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}%`;
}

/**
 * Motor de Cálculo da Base de Cálculo Unificada (Artigo LC 214/2025)
 * Conforme BaseCalculoUnificadaService.java e ElementoBaseCalculo.java
 */
export function calcularBaseUnificada(params) {
  const {
    anoFatoGerador = 2027,
    tipoDocumento = 55, // 55 = NF-e, 65 = NFC-e
    natureza = 'BEM',   // 'BEM' ou 'SERVICO'
    componentes = {}
  } = params;

  const avisos = [];

  // Regras dos Elementos de Base de Cálculo extraídas do Serpro
  const catalogoElementos = [
    { tag: 'vProd', operacao: 'SOMA', bases: ['RG', 'IS', 'SN'], natureza: null, anoInicio: 2026, anoFim: 2033, tipos: [55, 65] },
    { tag: 'vFrete', operacao: 'SOMA', bases: ['RG', 'IS', 'SN'], natureza: null, anoInicio: 2026, anoFim: 2033, tipos: [55, 65] },
    { tag: 'vSeg', operacao: 'SOMA', bases: ['RG', 'IS', 'SN'], natureza: null, anoInicio: 2026, anoFim: 2033, tipos: [55, 65] },
    { tag: 'vOutro', operacao: 'SOMA', bases: ['RG', 'IS', 'SN'], natureza: null, anoInicio: 2026, anoFim: 2033, tipos: [55, 65] },
    { tag: 'vII', operacao: 'SOMA', bases: ['RG', 'IS'], natureza: 'BEM', anoInicio: 2026, anoFim: 2033, tipos: [55] },
    { tag: 'vIS', operacao: 'SOMA', bases: ['RG', 'SN'], natureza: null, anoInicio: 2027, anoFim: 2033, tipos: [55, 65] },
    { tag: 'vDesc', operacao: 'SUBTRAI', bases: ['RG', 'IS', 'SN'], natureza: null, anoInicio: 2026, anoFim: 2033, tipos: [55, 65] },
    { tag: 'vPIS', operacao: 'SUBTRAI', bases: ['RG', 'IS'], natureza: null, anoInicio: 2026, anoFim: 2026, tipos: [55, 65] },
    { tag: 'vCOFINS', operacao: 'SUBTRAI', bases: ['RG', 'IS'], natureza: null, anoInicio: 2026, anoFim: 2026, tipos: [55, 65] },
    { tag: 'vICMS', operacao: 'SUBTRAI', bases: ['RG', 'IS'], natureza: 'BEM', anoInicio: 2026, anoFim: 2032, tipos: [55, 65] },
    { tag: 'vICMSUFDest', operacao: 'SUBTRAI', bases: ['RG', 'IS'], natureza: 'BEM', anoInicio: 2026, anoFim: 2032, tipos: [55] },
    { tag: 'vFCP', operacao: 'SUBTRAI', bases: ['RG', 'IS'], natureza: 'BEM', anoInicio: 2026, anoFim: 2032, tipos: [55, 65] },
    { tag: 'vFCPUFDest', operacao: 'SUBTRAI', bases: ['RG', 'IS'], natureza: 'BEM', anoInicio: 2026, anoFim: 2032, tipos: [55] },
    { tag: 'vICMSMono', operacao: 'SUBTRAI', bases: ['RG', 'IS'], natureza: 'BEM', anoInicio: 2026, anoFim: 2032, tipos: [55, 65] },
    { tag: 'vISSQN', operacao: 'SUBTRAI', bases: ['RG', 'IS'], natureza: 'SERVICO', anoInicio: 2026, anoFim: 2032, tipos: [55, 65] }
  ];

  let rgSoma = 0, rgSubtrai = 0;
  let isSoma = 0, isSubtrai = 0;
  let snSoma = 0, snSubtrai = 0;

  catalogoElementos.forEach(elem => {
    const valor = Number(componentes[elem.tag] || 0);
    const anoValido = anoFatoGerador >= elem.anoInicio && anoFatoGerador <= elem.anoFim;
    const naturezaValida = !elem.natureza || elem.natureza === natureza;
    const tipoValido = elem.tipos.includes(tipoDocumento);

    const compoeBase = anoValido && naturezaValida && tipoValido;

    if (!compoeBase) {
      if (valor !== 0) {
        if (!anoValido) {
          avisos.push(`Campo ${elem.tag} não compõe as bases para o ano ${anoFatoGerador} (vigência ${elem.anoInicio}–${elem.anoFim}) e foi ignorado no cálculo.`);
        } else if (!naturezaValida) {
          avisos.push(`Campo ${elem.tag} aplica-se exclusivamente a ${elem.natureza.toLowerCase()} e foi ignorado na operação informada.`);
        } else if (!tipoValido) {
          avisos.push(`Campo ${elem.tag} não é admitido no modelo de documento fiscal ${tipoDocumento} e foi ignorado.`);
        }
      }
      return;
    }

    if (valor === 0) return;

    if (elem.operacao === 'SOMA') {
      if (elem.bases.includes('RG')) rgSoma += valor;
      if (elem.bases.includes('IS')) isSoma += valor;
      if (elem.bases.includes('SN')) snSoma += valor;
    } else if (elem.operacao === 'SUBTRAI') {
      if (elem.bases.includes('RG')) rgSubtrai += valor;
      if (elem.bases.includes('IS')) isSubtrai += valor;
      if (elem.bases.includes('SN')) snSubtrai += valor;
    }
  });

  const baseRG = Math.max(0, round2(rgSoma - rgSubtrai));
  const baseIS = Math.max(0, round2(isSoma - isSubtrai));
  const baseSN = Math.max(0, round2(snSoma - snSubtrai));

  return {
    baseRG,
    baseIS,
    baseSN,
    avisos
  };
}

/**
 * Motor de Cálculo de Item do Regime Regular (CBS, IBS e Imposto Seletivo)
 * Conforme CalculoCbsIbsService.java e CalculoImpostoSeletivoService.java
 */
export function calcularItemRegimeRegular(item, contextoGeral) {
  const numero = item.numero || 1;
  const quantidade = Number(item.quantidade || 1);
  let baseCalculoInformada;
  if (item.baseCalculo != null && item.baseCalculo !== '') {
    baseCalculoInformada = Number(item.baseCalculo);
  } else if (item.impostoSeletivo) {
    // Derivada conforme regra Serpro: BC IS + IS informado
    const bcIS = Number(item.impostoSeletivo.baseCalculo || 0);
    const isInf = Number(item.impostoSeletivo.impostoInformado || 0);
    baseCalculoInformada = bcIS + isInf;
  } else {
    baseCalculoInformada = 0;
  }

  // Alíquotas nominais do item ou herdadas da operação
  const pCBS = Number(item.aliquotasNominais?.cbs ?? contextoGeral.aliquotasNominais?.cbs ?? 10.40);
  const pIBSUF = Number(item.aliquotasNominais?.ibsEstadual ?? contextoGeral.aliquotasNominais?.ibsEstadual ?? 0.05);
  const pIBSMun = Number(item.aliquotasNominais?.ibsMunicipal ?? contextoGeral.aliquotasNominais?.ibsMunicipal ?? 0.05);

  const cst = item.cst || '000';
  const cClassTrib = item.cClassTrib || '000001';

  // Obter percentual de redução
  let pRedAliq = 0;
  const itemConfig = CLASSIFICACOES_TRIBUTARIAS.find(c => c.codigo === cClassTrib);
  if (cst === '200') {
    pRedAliq = itemConfig ? itemConfig.reducao : (item.percentualReducao ?? 60);
  } else if (cst === '400' || cst === '410') {
    pRedAliq = 100;
  }

  // 1. CÁLCULO DO IMPOSTO SELETIVO (se houver)
  let isObj = null;
  let valorISCalculado = 0;
  let valorISInformado = 0;

  if (item.impostoSeletivo && item.impostoSeletivo.ativo) {
    const isConfig = item.impostoSeletivo;
    const baseCalculoIS = Number(isConfig.baseCalculo != null ? isConfig.baseCalculo : baseCalculoInformada);
    const pISAdValorem = Number(isConfig.aliquotaAdValorem || 0);
    const adRemIS = Number(isConfig.aliquotaAdRem || 0);
    const cstIS = isConfig.cst || '000';
    const cClassTribIS = isConfig.cClassTrib || '000001';
    valorISInformado = Number(isConfig.impostoInformado || 0);

    if (cstIS === '000') {
      const vISAdValorem = round2(baseCalculoIS * (pISAdValorem / 100));
      const vISAdRem = round2(quantidade * adRemIS);
      valorISCalculado = round2(vISAdValorem + vISAdRem);
    } else {
      valorISCalculado = 0;
    }

    const memoriaIS = `Operação com Imposto Seletivo (CST ${cstIS}). Base de cálculo: ${formatMoeda(baseCalculoIS)}, alíquota ad valorem: ${formatPercent(pISAdValorem)}${adRemIS ? `, alíquota ad rem: ${formatMoeda(adRemIS)} por unidade` : ''}. Valor apurado: ${formatMoeda(valorISCalculado)}.`;

    isObj = {
      CSTIS: cstIS,
      cClassTribIS: cClassTribIS,
      vBCIS: baseCalculoIS.toFixed(2),
      pIS: pISAdValorem.toFixed(2),
      adRemIS: adRemIS.toFixed(2),
      uTrib: item.unidade || 'UN',
      qTrib: quantidade.toString(),
      vIS: valorISCalculado.toFixed(2),
      memoriaCalculo: memoriaIS
    };
  }

  // 2. CÁLCULO DA BASE DE CÁLCULO DA CBS E DO IBS
  // Regra Oficial Serpro: baseCalculo = baseCalculoInformada - impostoSeletivoInformado + impostoSeletivoCalculado
  const vBC_CBS_IBS = Math.max(0, round2(baseCalculoInformada - valorISInformado + valorISCalculado));

  // 3. APURAÇÃO DAS ALÍQUOTAS EFETIVAS
  const fatorReducao = (100 - pRedAliq) / 100;
  const pAliqEfetUF = round4(pIBSUF * fatorReducao);
  const pAliqEfetMun = round4(pIBSMun * fatorReducao);
  const pAliqEfetCBS = round4(pCBS * fatorReducao);

  // 4. CÁLCULO DOS VALORES DE CBS E IBS
  const vIBSUF = round2(vBC_CBS_IBS * (pAliqEfetUF / 100));
  const vIBSMun = round2(vBC_CBS_IBS * (pAliqEfetMun / 100));
  const vIBS = round2(vIBSUF + vIBSMun);
  const vCBS = round2(vBC_CBS_IBS * (pAliqEfetCBS / 100));

  // 5. MEMÓRIAS DE CÁLCULO
  const memoriaIBSUF = pRedAliq > 0
    ? `Base de cálculo ${formatMoeda(vBC_CBS_IBS)}, alíquota nominal ${formatPercent(pIBSUF)} com redução de ${formatPercent(pRedAliq)} (alíquota efetiva ${formatPercent(pAliqEfetUF)}). Valor do IBS Estadual apurado: ${formatMoeda(vIBSUF)}.`
    : `Base de cálculo ${formatMoeda(vBC_CBS_IBS)}, alíquota ${formatPercent(pIBSUF)}. Valor do IBS Estadual: ${formatMoeda(vIBSUF)}.`;

  const memoriaIBSMun = pRedAliq > 0
    ? `Base de cálculo ${formatMoeda(vBC_CBS_IBS)}, alíquota nominal ${formatPercent(pIBSMun)} com redução de ${formatPercent(pRedAliq)} (alíquota efetiva ${formatPercent(pAliqEfetMun)}). Valor do IBS Municipal apurado: ${formatMoeda(vIBSMun)}.`
    : `Base de cálculo ${formatMoeda(vBC_CBS_IBS)}, alíquota ${formatPercent(pIBSMun)}. Valor do IBS Municipal: ${formatMoeda(vIBSMun)}.`;

  const memoriaCBS = pRedAliq > 0
    ? `Base de cálculo ${formatMoeda(vBC_CBS_IBS)}, alíquota nominal ${formatPercent(pCBS)} com redução de ${formatPercent(pRedAliq)} (alíquota efetiva ${formatPercent(pAliqEfetCBS)}). Valor da CBS apurado: ${formatMoeda(vCBS)}.`
    : `Base de cálculo ${formatMoeda(vBC_CBS_IBS)}, alíquota ${formatPercent(pCBS)}. Valor da CBS: ${formatMoeda(vCBS)}.`;

  const gIBSCBS = {
    vBC: vBC_CBS_IBS.toFixed(2),
    gIBSUF: {
      pIBSUF: pIBSUF.toFixed(2),
      ...(pRedAliq > 0 ? { gRed: { pRedAliq: pRedAliq.toFixed(2), pAliqEfet: pAliqEfetUF.toFixed(2) } } : {}),
      vIBSUF: vIBSUF.toFixed(2),
      memoriaCalculo: memoriaIBSUF
    },
    gIBSMun: {
      pIBSMun: pIBSMun.toFixed(2),
      ...(pRedAliq > 0 ? { gRed: { pRedAliq: pRedAliq.toFixed(2), pAliqEfet: pAliqEfetMun.toFixed(2) } } : {}),
      vIBSMun: vIBSMun.toFixed(2),
      memoriaCalculo: memoriaIBSMun
    },
    vIBS: vIBS.toFixed(2),
    gCBS: {
      pCBS: pCBS.toFixed(2),
      ...(pRedAliq > 0 ? { gRed: { pRedAliq: pRedAliq.toFixed(2), pAliqEfet: pAliqEfetCBS.toFixed(2) } } : {}),
      vCBS: vCBS.toFixed(2),
      memoriaCalculo: memoriaCBS
    }
  };

  // Se houver tributação regular informada para o caso de redução/desoneração
  if (item.tributacaoRegular) {
    const pAliqRegUF = Number(item.tributacaoRegular.pAliqEfetRegIBSUF || pIBSUF);
    const pAliqRegMun = Number(item.tributacaoRegular.pAliqEfetRegIBSMun || pIBSMun);
    const pAliqRegCBS = Number(item.tributacaoRegular.pAliqEfetRegCBS || pCBS);

    gIBSCBS.gTribRegular = {
      CSTReg: item.tributacaoRegular.cst || '000',
      cClassTribReg: item.tributacaoRegular.cClassTrib || '000001',
      pAliqEfetRegIBSUF: pAliqRegUF.toFixed(2),
      vTribRegIBSUF: round2(vBC_CBS_IBS * (pAliqRegUF / 100)).toFixed(2),
      pAliqEfetRegIBSMun: pAliqRegMun.toFixed(2),
      vTribRegIBSMun: round2(vBC_CBS_IBS * (pAliqRegMun / 100)).toFixed(2),
      pAliqEfetRegCBS: pAliqRegCBS.toFixed(2),
      vTribRegCBS: round2(vBC_CBS_IBS * (pAliqRegCBS / 100)).toFixed(2)
    };
  }

  const tribCalc = {
    ...(isObj ? { IS: isObj } : {}),
    IBSCBS: {
      CST: cst,
      cClassTrib: cClassTrib,
      gIBSCBS
    }
  };

  return {
    nObj: numero,
    estadoItem: 'CALCULO_SIMULADO',
    descricao: item.descricao || `Item ${numero}`,
    ncm: item.ncm,
    nbs: item.nbs,
    quantidade,
    unidade: item.unidade || 'UN',
    baseCalculoOriginal: baseCalculoInformada,
    vBC: vBC_CBS_IBS,
    valorIS: valorISCalculado,
    valorIBSUF: vIBSUF,
    valorIBSMun: vIBSMun,
    valorIBS: vIBS,
    valorCBS: vCBS,
    valorTotalTributos: round2(valorISCalculado + vIBS + vCBS),
    pRedAliq,
    tribCalc
  };
}

/**
 * Processa a operação completa com múltiplos itens e gera os totais
 */
export function processarOperacaoCompleta(operacao) {
  const itensCalculados = (operacao.itens || []).map(item => calcularItemRegimeRegular(item, operacao));

  let totBC = 0;
  let totIS = 0;
  let totIBSUF = 0;
  let totIBSMun = 0;
  let totIBS = 0;
  let totCBS = 0;

  itensCalculados.forEach(it => {
    totBC += it.vBC;
    totIS += it.valorIS;
    totIBSUF += it.valorIBSUF;
    totIBSMun += it.valorIBSMun;
    totIBS += it.valorIBS;
    totCBS += it.valorCBS;
  });

  totBC = round2(totBC);
  totIS = round2(totIS);
  totIBSUF = round2(totIBSUF);
  totIBSMun = round2(totIBSMun);
  totIBS = round2(totIBS);
  totCBS = round2(totCBS);
  const totalTributosOperacao = round2(totIS + totIBS + totCBS);

  const total = {
    tribCalc: {
      ...(totIS > 0 ? { ISTot: { vIS: totIS.toFixed(2) } } : {}),
      IBSCBSTot: {
        vBCIBSCBS: totBC.toFixed(2),
        gIBS: {
          gIBSUF: { vIBSUF: totIBSUF.toFixed(2) },
          gIBSMun: { vIBSMun: totIBSMun.toFixed(2) },
          vIBS: totIBS.toFixed(2)
        },
        gCBS: {
          vCBS: totCBS.toFixed(2)
        }
      }
    }
  };

  return {
    id: operacao.id || '6194602ea71cbf9431c236de4409d920',
    versao: operacao.versao || '1.0.0',
    dhFatoGerador: operacao.dhFatoGerador || new Date().toISOString(),
    uf: operacao.uf || 'RS',
    municipio: operacao.municipio || 4314902,
    itens: itensCalculados,
    totais: {
      baseCalculo: totBC,
      impostoSeletivo: totIS,
      ibsEstadual: totIBSUF,
      ibsMunicipal: totIBSMun,
      ibsTotal: totIBS,
      cbs: totCBS,
      totalTributos: totalTributosOperacao
    },
    saidaOficial: {
      objetos: itensCalculados.map(i => ({
        nObj: i.nObj,
        estadoItem: i.estadoItem,
        tribCalc: i.tribCalc
      })),
      total
    }
  };
}

/**
 * Gera a representação XML NF-e oficial para a operação
 * compatível com o validador Serpro do repositório
 */
export function gerarXmlNFe(resultadoOperacao) {
  const { itens, totais } = resultadoOperacao;

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<infNFe xmlns="http://www.portalfiscal.inf.br/nfe">\n`;

  itens.forEach((it, idx) => {
    const num = it.nObj || (idx + 1);
    xml += `  <det nItem="${num}">\n`;
    xml += `    <imposto>\n`;

    // Grupo de Imposto Seletivo se houver
    if (it.tribCalc?.IS) {
      const is = it.tribCalc.IS;
      xml += `      <IS>\n`;
      xml += `        <CSTIS>${is.CSTIS}</CSTIS>\n`;
      xml += `        <cClassTribIS>${is.cClassTribIS}</cClassTribIS>\n`;
      xml += `        <vBCIS>${is.vBCIS}</vBCIS>\n`;
      xml += `        <pIS>${is.pIS}</pIS>\n`;
      if (Number(is.adRemIS) > 0) {
        xml += `        <adRemIS>${is.adRemIS}</adRemIS>\n`;
      }
      xml += `        <uTrib>${is.uTrib}</uTrib>\n`;
      xml += `        <qTrib>${is.qTrib}</qTrib>\n`;
      xml += `        <vIS>${is.vIS}</vIS>\n`;
      xml += `      </IS>\n`;
    }

    // Grupo de IBS e CBS
    const ibscbs = it.tribCalc.IBSCBS;
    const g = ibscbs.gIBSCBS;
    xml += `      <IBSCBS>\n`;
    xml += `        <CST>${ibscbs.CST}</CST>\n`;
    xml += `        <cClassTrib>${ibscbs.cClassTrib}</cClassTrib>\n`;
    xml += `        <gIBSCBS>\n`;
    xml += `          <vBC>${g.vBC}</vBC>\n`;

    // IBS Estadual
    xml += `          <gIBSUF>\n`;
    xml += `            <pIBSUF>${g.gIBSUF.pIBSUF}</pIBSUF>\n`;
    if (g.gIBSUF.gRed) {
      xml += `            <gRed>\n`;
      xml += `              <pRedAliq>${g.gIBSUF.gRed.pRedAliq}</pRedAliq>\n`;
      xml += `              <pAliqEfet>${g.gIBSUF.gRed.pAliqEfet}</pAliqEfet>\n`;
      xml += `            </gRed>\n`;
    }
    xml += `            <vIBSUF>${g.gIBSUF.vIBSUF}</vIBSUF>\n`;
    xml += `          </gIBSUF>\n`;

    // IBS Municipal
    xml += `          <gIBSMun>\n`;
    xml += `            <pIBSMun>${g.gIBSMun.pIBSMun}</pIBSMun>\n`;
    if (g.gIBSMun.gRed) {
      xml += `            <gRed>\n`;
      xml += `              <pRedAliq>${g.gIBSMun.gRed.pRedAliq}</pRedAliq>\n`;
      xml += `              <pAliqEfet>${g.gIBSMun.gRed.pAliqEfet}</pAliqEfet>\n`;
      xml += `            </gRed>\n`;
    }
    xml += `            <vIBSMun>${g.gIBSMun.vIBSMun}</vIBSMun>\n`;
    xml += `          </gIBSMun>\n`;

    // Total IBS
    xml += `          <vIBS>${g.vIBS}</vIBS>\n`;

    // CBS Federal
    xml += `          <gCBS>\n`;
    xml += `            <pCBS>${g.gCBS.pCBS}</pCBS>\n`;
    if (g.gCBS.gRed) {
      xml += `            <gRed>\n`;
      xml += `              <pRedAliq>${g.gCBS.gRed.pRedAliq}</pRedAliq>\n`;
      xml += `              <pAliqEfet>${g.gCBS.gRed.pAliqEfet}</pAliqEfet>\n`;
      xml += `            </gRed>\n`;
    }
    xml += `            <vCBS>${g.gCBS.vCBS}</vCBS>\n`;
    xml += `          </gCBS>\n`;

    // Grupo de Tributação Regular (se presente)
    if (g.gTribRegular) {
      const reg = g.gTribRegular;
      xml += `          <gTribRegular>\n`;
      xml += `            <CSTReg>${reg.CSTReg}</CSTReg>\n`;
      xml += `            <cClassTribReg>${reg.cClassTribReg}</cClassTribReg>\n`;
      xml += `            <pAliqEfetRegIBSUF>${reg.pAliqEfetRegIBSUF}</pAliqEfetRegIBSUF>\n`;
      xml += `            <vTribRegIBSUF>${reg.vTribRegIBSUF}</vTribRegIBSUF>\n`;
      xml += `            <pAliqEfetRegIBSMun>${reg.pAliqEfetRegIBSMun}</pAliqEfetRegIBSMun>\n`;
      xml += `            <vTribRegIBSMun>${reg.vTribRegIBSMun}</vTribRegIBSMun>\n`;
      xml += `            <pAliqEfetRegCBS>${reg.pAliqEfetRegCBS}</pAliqEfetRegCBS>\n`;
      xml += `            <vTribRegCBS>${reg.vTribRegCBS}</vTribRegCBS>\n`;
      xml += `          </gTribRegular>\n`;
    }

    xml += `        </gIBSCBS>\n`;
    xml += `      </IBSCBS>\n`;
    xml += `    </imposto>\n`;
    xml += `  </det>\n`;
  });

  // Grupo Total
  xml += `  <total>\n`;
  if (totais.impostoSeletivo > 0) {
    xml += `    <ISTot>\n`;
    xml += `      <vIS>${totais.impostoSeletivo.toFixed(2)}</vIS>\n`;
    xml += `    </ISTot>\n`;
  }
  xml += `    <IBSCBSTot>\n`;
  xml += `      <vBCIBSCBS>${totais.baseCalculo.toFixed(2)}</vBCIBSCBS>\n`;
  xml += `      <gIBS>\n`;
  xml += `        <gIBSUF>\n`;
  xml += `          <vIBSUF>${totais.ibsEstadual.toFixed(2)}</vIBSUF>\n`;
  xml += `        </gIBSUF>\n`;
  xml += `        <gIBSMun>\n`;
  xml += `          <vIBSMun>${totais.ibsMunicipal.toFixed(2)}</vIBSMun>\n`;
  xml += `        </gIBSMun>\n`;
  xml += `        <vIBS>${totais.ibsTotal.toFixed(2)}</vIBS>\n`;
  xml += `      </gIBS>\n`;
  xml += `      <gCBS>\n`;
  xml += `        <vCBS>${totais.cbs.toFixed(2)}</vCBS>\n`;
  xml += `      </gCBS>\n`;
  xml += `    </IBSCBSTot>\n`;
  xml += `  </total>\n`;
  xml += `</infNFe>\n`;

  return xml;
}

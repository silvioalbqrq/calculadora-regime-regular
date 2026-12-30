# Calculadora da Reforma Tributária — Regime Regular (RTC / LC 214/2025)

Site estático da calculadora de **CBS, IBS (estadual e municipal) e Imposto Seletivo** do Regime
Regular da Reforma Tributária do Consumo (LC 214/2025).

**Acesse:** <https://silvioalbqrq.github.io/calculadora-regime-regular/>

Todos os cálculos são feitos **no próprio navegador** (`rtc-engine.js`), sem backend e sem enviar
dados a servidor. O site funciona direto no GitHub Pages. A aba de integração permite, opcionalmente,
testar/encaminhar para uma API RTC/Serpro local (Spring Boot) quando ela estiver em execução.

**Atualizado em 30/12/2026:** padrão de 2027 com **CBS de 10,4% e IBS de 0,1%** (Resolução do
Senado nº 61/2026), cobrança de CBS/IBS e do Imposto Seletivo só a partir de **01/03/2027**
(tributos atuais até 28/02/2027; Simples puro sem destaque obrigatório até essa data) e tabela
CST completa com os **18 CST** conferidos (IT 2025.002, sem mudança na v1.80), corrigindo nomes
divergentes (510 é diferimento, não alíquota zero; 620 é tributação monofásica). Trata Imposto
Seletivo (`ad valorem` e `ad rem`, com CST próprio). **Complemento de 30/12/2026:** pela
Resolução CGSN nº 200/2026 (de 28/12/2026), a eficácia da opção pelo regime regular do
IBS/CBS fica suspensa até 28/02/2027 — suspensão, de 01/01 a 28/02/2027, dos dispositivos
de IBS/CBS das Resoluções CGSN nº 186, 190, 196 e 199/2026 —, com cobrança a partir de
01/03/2027; o DAS de janeiro e fevereiro de 2027, no Simples, segue a tributação em vigor
em 31/12/2026 (Anexos I a V da Resolução CGSN nº 140/2018), sem parcela de IBS/CBS.

## Recursos

- Calculadora multi-item com CBS, IBS-UF, IBS-Municipal e Imposto Seletivo (`ad valorem` e `ad rem`).
- Reduções de alíquota e desonerações por CST e `cClassTrib` (cesta básica, educação, saúde, carnes etc.).
- Base de Cálculo Unificada (NF-e/NFC-e) com regras de vigência de 2026 a 2033.
- Memória de cálculo detalhada por item.
- Geração, cópia e download do XML fiscal (grupos `IBSCBS`, `gIBSUF`, `gIBSMun`, `gCBS`, `IS`).
- Tabelas de CST (18 CST) e `cClassTrib` frequentes, alíquotas de 2027 e cronograma de transição.
- Exportação em JSON, impressão/PDF e layout responsivo.

## Estrutura

```
index.html      Página principal (abas e formulários)
styles.css      Estilos e design tokens
app.js          Controlador da interface
rtc-engine.js   Motor de cálculo fiscal (LC 214/2025)
logo.svg        Marca e favicon
calculadora.html  Redireciona para a página principal (links antigos)
```

## Rodar localmente

```bash
python -m http.server 8080
# ou
npx serve .
```

Depois acesse <http://localhost:8080>. Também é possível abrir `index.html` diretamente no
navegador, mas servir por HTTP é recomendado porque o site usa módulos ES.

## Créditos e avisos

- Regras e modelos de cálculo baseados no repositório oficial
  [ReceitaFederal/calculadora-rtc-regime-regular](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular) (MIT).
- Interface inspirada nas páginas públicas do projeto (Genesis Innovation / Nota Aberta).
- Fonte Plus Jakarta Sans e JetBrains Mono via Google Fonts (OFL).
- O resultado é informativo: confira com o seu contador antes de emitir documento fiscal.

# Calculadora da Reforma Tributária — Regime Regular (RTC / LC 214/2025)

Site estático da calculadora de **CBS, IBS (estadual e municipal) e Imposto Seletivo** do Regime
Regular da Reforma Tributária do Consumo (LC 214/2025).

**Acesse:** <https://silvioalbqrq.github.io/calculadora-regime-regular/>

Todos os cálculos são feitos **no próprio navegador** (`rtc-engine.js`), sem backend e sem enviar
dados a servidor. O site funciona direto no GitHub Pages.

## Recursos

- Calculadora multi-item com CBS, IBS-UF, IBS-Municipal e Imposto Seletivo (`ad valorem` e `ad rem`).
- Reduções de alíquota e desonerações por CST e `cClassTrib` (cesta básica, educação, saúde, carnes etc.).
- Base de Cálculo Unificada (NF-e/NFC-e) com regras de vigência de 2026 a 2033.
- Memória de cálculo detalhada por item.
- Geração, cópia e download do XML fiscal (grupos `IBSCBS`, `gIBSUF`, `gIBSMun`, `gCBS`, `IS`).
- Tabelas de CST/`cClassTrib`, alíquotas de referência e cronograma de transição.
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

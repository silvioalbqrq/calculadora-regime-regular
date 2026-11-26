# Calculadora de CBS e IBS

Página estática da calculadora de CBS, IBS estadual e IBS municipal do regime regular
(Reforma Tributária do Consumo — LC 214/2025), com o resultado vindo do **motor oficial** que a
Receita Federal publicou em código aberto.

- **Motor:** [ReceitaFederal/calculadora-rtc-regime-regular](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular) (MIT),
  servido em `https://reforma.genesisinnovation.io/api/calculadora`.
- **Interface:** adaptada da página pública [reforma.genesisinnovation.io](https://reforma.genesisinnovation.io/calculadora.html)
  (Genesis Innovation, publicada sob MIT).
- **Visual:** inspirado no [AnalisaXML Tributário](https://silvioalbqrq.github.io/AnaliseXML-IBSeCBS/).
- **Fonte:** Plus Jakarta Sans (Google Fonts, OFL), embutida em `plus-jakarta.woff2`.

Nenhum tributo é calculado no navegador: a página só monta a entrada e mostra a saída da API oficial.
Por isso precisa de internet, e o cálculo não funciona abrindo o HTML por `file://` — o motor recusa
requisições com origem `null`. Use um servidor local:

```bash
python -m http.server 8080
# ou
npx serve .
```

Depois acesse `http://localhost:8080/calculadora.html`.

O escopo é o **regime regular**. Simples Nacional e MEI não são calculados aqui.

O resultado é informativo: confira com o seu contador antes de emitir documento fiscal.

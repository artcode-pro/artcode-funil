/*
  LIGAR O FORMULÁRIO À PLANILHA (Google Sheets)

  1. Crie uma planilha no Google Sheets. Na primeira aba, linha 1, cole estes títulos, um por coluna:
     enviado_em | nome | whatsapp | empresa | instagram | cidade | ramo | ramo_outro | o_que_vende | ticket | origem | perguntas_cliente | diferencial | perde_cliente | tem_site | frequencia | anuncia | prazo | investimento | decisor | interesses | pontos | temperatura | alerta | utm_source | utm_campaign | utm_content
  2. Menu Extensões → Apps Script. Apague o que estiver lá e cole este arquivo inteiro. Salve.
  3. Implantar → Nova implantação → tipo "App da Web".
     Executar como: Eu. Quem pode acessar: Qualquer pessoa. Implantar e autorizar.
  4. Copie a URL que termina em /exec e cole em CONFIG.planilhaUrl, no index.html.
  5. Teste preenchendo o formulário uma vez. A linha deve aparecer na planilha.

  A planilha não fica pública: a URL só aceita novas linhas, ninguém consegue ler as respostas por ela.
*/
function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const data = JSON.parse(e.postData.contents);
  const head = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  sheet.appendRow(head.map(h => data[String(h).trim()] !== undefined ? data[String(h).trim()] : ""));
  return ContentService.createTextOutput("ok");
}

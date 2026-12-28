/*
  LIGAR O FORMULÁRIO À PLANILHA (Google Sheets)

  1. Crie uma planilha nova no Google Sheets (pode deixar vazia: os títulos das colunas são criados no primeiro envio).
  2. Menu Extensões → Apps Script. Apague o que estiver lá, cole este arquivo inteiro e salve.
  3. Implantar → Nova implantação → engrenagem → "App da Web".
     Executar como: Eu. Quem pode acessar: Qualquer pessoa. Implantar e autorizar.
  4. Copie a URL que termina em /exec e cole em planilhaUrl, no arquivo assets/config.js.
  5. Teste preenchendo o formulário uma vez. A linha deve aparecer na planilha.

  A planilha não fica pública: a URL só aceita novas linhas, ninguém consegue ler as respostas por ela.
*/
const COLUNAS = ["enviado_em", "nome", "whatsapp", "empresa", "instagram", "cidade", "ramo", "ramo_outro", "o_que_vende", "ticket", "origem", "perguntas_cliente", "diferencial", "perde_cliente", "tem_site", "frequencia", "anuncia", "prazo", "investimento", "decisor", "interesses", "pontos", "temperatura", "alerta", "utm_source", "utm_campaign", "utm_content"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastColumn() === 0) {
      sheet.appendRow(COLUNAS);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, COLUNAS.length).setFontWeight("bold");
    }
    const data = JSON.parse(e.postData.contents);
    const head = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    sheet.appendRow(head.map(h => data[String(h).trim()] !== undefined ? data[String(h).trim()] : ""));
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}

/* Para testar sem o site: selecione "teste" no topo do editor e clique em Executar. Uma linha de exemplo aparece na planilha. */
function teste() {
  doPost({ postData: { contents: JSON.stringify({ enviado_em: new Date().toLocaleString("pt-BR"), nome: "Teste", whatsapp: "85999999999", empresa: "Empresa teste", temperatura: "MORNO" }) } });
}

# Art Code · Funil

Três páginas: anúncio → VSL → TSL → formulário.

- `index.html`: VSL. O botão para a TSL aparece quando faltam 30s para o vídeo acabar (só conta o tempo assistido; pular para a frente não libera).
- `tsl.html`: texto de vendas, com botões para o formulário.
- `formulario.html`: 15 perguntas, uma por tela, com pontos, temperatura e alerta do lead.
- `assets/config.js`: **o único arquivo para editar** (WhatsApp, planilha, Pixel, preço, vídeo, segundos para liberar).
- `midia/vsl.mp4`: o vídeo. `midia/vsl-capa.jpg`: a capa.
- `planilha-apps-script.gs`: liga o formulário a uma planilha do Google (passo a passo no arquivo).
- `LEIA-ME.txt`: o que falta antes de anunciar e a tabela de pontos.

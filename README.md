## Entrada atualizada
Selecione Cliente, Barbeiro ou Administrador na entrada. Sem senha. Para voltar à tela de contas use Demo e Sair da conta. Após atualizar escolha novamente o perfil. A identificação já ocorre na entrada. A imagem do poste é um detalhe do vídeo fornecido, sem identificação de unidade.

﻿# Manzuka | apresentação de 17/12/2026

Com Node 22, abra o terminal nesta pasta e execute npm ci e npm run dev. Abra o endereço exibido. Neste computador também pode usar apresentar.cmd com as dependências instaladas. Mantenha a janela aberta. Para gerar dist use npm run build.

## Publicação manual
Extraia manzuka-dist.zip. Entre na conta autorizada em https://app.netlify.com/drop e arraste a pasta que contém index.html. Confira o plano gratuito antes de prosseguir. Para integração Git, envie apenas os arquivos do ZIP fonte ao repositório autorizado e importe no Netlify. netlify.toml define Node 22, npm run build e dist. Teste o endereço HTTPS gerado, recarregue /agendar e repita o roteiro. Todas as URLs iniciam na tela inicial. A navegação usa estado interno e o botão de voltar da interface. _redirects evita erros 404.

## Roteiro de três minutos
1. Em Demo, restaure os dados. Mostre a foto da campanha de Natal. Agende corte com André amanhã às 09h. Mostre a identificação simulada, revise e confirme. Recarregue e abra Meus horários.
2. Em Demo escolha Barbeiro, Agenda e amanhã. Abra Lucas às 09h, conclua e confira o histórico como cliente.
3. Como barbeiro bloqueie amanhã às 14h. Confira a indisponibilidade para André como cliente. Como administrador mostre agenda geral, edição de preço e expediente. Restaure os dados no final.

## Escopo e validação comercial
A marca e a imagem vêm dos arquivos locais correspondentes ao Drive. Validar versão do logo, uso público da campanha e retratos individuais. Iniciais substituem fotos da equipe. Confirmar endereço, WhatsApp (botão informativo), unidade, equipe, serviços por profissional, duração, preços, pagamento presencial, confirmação automática, encaixes, expediente semanal, pausas, feriados, antecedência e cancelamento. Todos os exemplos em data.ts são fictícios, incluindo nomes, contatos, reservas, valores e horários. Fuso fixo UTC−3.

Cliente pode consultar, reservar, cancelar, remarcar e repetir. Barbeiro gerencia a agenda, bloqueios, conclusão, faltas e lançamentos manuais com clientes de exemplo. Administração inclui indicadores, filtros, cadastros, busca e parâmetros. Grade diária uniforme, uma pausa e um feriado por vez. Ocupação inclui bloqueios. Sem autenticação, mensagens, pagamentos, sincronização, banco ou proteção de concorrência. Sair limpa a identificação simulada. Usar uma aba e um navegador. Não inserir dados reais.

## Testes
Com Chrome instalado, rode npm run build e npm exec vite preview em um terminal e node test.cjs em outro, em ambiente de teste (limpa armazenamento da origem local de teste). Chrome com 360, 375, 390, 414, 430 e 1366 px até a seleção de data, com verificação de largura. Fluxos completos em 390 e 1366 incluindo recarga, troca de perfis, conclusão, bloqueio, reagendamento, cancelamento e liberação. Capturas em telas. Sem teste em dispositivos físicos, Safari ou Netlify. Cadastros e todas as combinações de configuração não foram exaustivamente testados.

## Evolução
Separar as telas de app.tsx em módulos por perfil. Trocar repo de data.ts por um serviço assíncrono Supabase. Modelar clientes, profissionais, serviços, escalas e reservas com IDs estáveis, histórico de preços e datas timestamptz. Usar Auth e políticas RLS por perfil. Revalidar no servidor e reservar em transação com restrição de exclusão PostgreSQL para intervalos ativos do mesmo profissional.

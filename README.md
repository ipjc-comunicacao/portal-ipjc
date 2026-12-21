# Portal de Comunicação · IPJC

**Endereço do portal:** https://ipjc-comunicacao.github.io/portal-ipjc/

Portal pessoal para planejar e acompanhar as redes sociais da Igreja Presbiteriana em Jardim Camburi (Instagram, Facebook, YouTube e Spotify).

## O que tem

- **Painel**: o que sai nesta semana, eventos da agenda que ainda não têm divulgação, demandas vencidas ou com informação faltando, datas dos próximos 30 dias e lembrete para registrar as métricas do mês.
- **Calendário editorial**: grade ou lista do mês, com posts, programação da igreja, datas comemorativas e campanhas em camadas que você liga e desliga.
- **Programação da igreja**: a agenda de 2027 já importada, com filtros por ministério e avisos de datas a conferir.
- **Demandas**: briefing padronizado por tipo de pedido, lista do que falta saber, checklist de produção e um botão que gera a mensagem de WhatsApp pedindo as informações que faltam.
- **Publicações e legendas**: o histórico do que foi publicado, com busca nas legendas para reaproveitar textos.
- **Datas comemorativas**: o calendário oficial da IPB, as datas cristãs móveis, as campanhas de conscientização de cada mês e datas civis, com uma ideia de conteúdo para cada uma. As datas são calculadas para qualquer ano.
- **Métricas**: números mensais por rede, análise do que deu certo ou não, e importação dos arquivos exportados do Meta, do YouTube Studio e do Spotify.
- **Relatórios**: relatório mensal de métricas e relatório completo para o Conselho (seguidores, números das redes, formatos, stories, assuntos tratados, demandas recebidas e entregues, o que está em andamento), prontos para salvar em PDF ou copiar como texto.
- **Checklists e marca**: revisor de legenda com as regras do manual (sem emojis, referência bíblica por extenso etc.), checklist antes de publicar e consulta rápida de cores e fontes.

## Importar dados das redes

Em **Métricas › Importar dados das redes**, selecione **vários arquivos de uma vez**. O portal reconhece cada um:
- **Meta, posts** (Insights › Conteúdo › Exportar): métricas de cada post do Instagram e do Facebook.
- **Meta, visão geral** (Insights › Visão geral › Exportar): números do perfil por dia (alcance, seguidores, visitas…), somados por mês.
- **YouTube Studio** (Análises › Modo avançado › Exportar › CSV): pode enviar o .zip inteiro. A linha *Total* vira os números do mês aberto em Métricas; cada vídeo é ligado ao post do calendário.
- **Spotify for Creators** (episódios): reproduções e ouvintes de cada episódio.

Cada post, vídeo ou episódio é ligado ao post certo do calendário pelo **link**, pelo **texto** (legenda ou título) ou pela **data** (quando há um único post daquela rede no dia). Antes de gravar, aparece uma prévia. Se algum arquivo não for reconhecido, o portal avisa: me envie o arquivo para eu ensinar o formato.

## Sugestões e análise com o Claude

Em **Métricas**, o card **Sugestões do portal** lê o mês e separa o que deu certo, o que pede atenção e o que vale testar (frequência, formatos, linhas editoriais, dia e horário, posts mais salvos e compartilhados, eventos sem divulgação, prazos estourados). **Usar como rascunho da análise** joga o texto nas suas anotações do mês.

Para uma análise mais completa, use **Copiar dados para analisar com o Claude** e cole na conversa ao planejar o próximo editorial: o texto já leva as métricas, os posts, suas anotações e o contexto do mês seguinte (tema, datas, eventos e demandas abertas).

## Usar no celular como aplicativo

Abra o endereço do GitHub Pages (não funciona com o arquivo aberto do computador):
- **Android (Chrome)**: menu ⋮ › **Instalar app** (ou *Adicionar à tela inicial*).
- **iPhone (Safari)**: botão Compartilhar › **Adicionar à Tela de Início**.

O portal abre em tela cheia, com a barra inferior Painel, Calendário, **+**, Demandas e Mais.

## Demandas que não são post

Além dos tipos digitais, há **Material impresso** (banner, faixa, cartaz, flyer), **Lembrança / brinde** e **Slides / telão**. Esses pedem tamanho, quantidade, material, local de uso, orçamento e fornecedor, e têm checklist de produção próprio (arquivo para gráfica, prova, retirada). Use **Marcar como entregue** ao concluir. Para algo feito sem pedido formal (uma arte para o WhatsApp, slides de última hora), use **Registrar algo já feito**, em Demandas ou no botão **+**. Os prazos aparecem na camada *Prazos de demandas* do calendário e no relatório do Conselho, na seção *Artes, materiais e demandas atendidas*, com o resumo por tipo, a lista do que foi entregue e o que está em andamento.

## Acessos de visualização

Em **Configurações › Acessos de visualização**, crie um acesso com o nome e uma senha para outra pessoa (por exemplo, a liderança do próximo ano). Ela entra no mesmo endereço com a senha dela e vê o **painel**, o **calendário editorial**, a **programação da igreja**, as **demandas em aberto**, as **rotinas**, as **publicações e legendas** e as **datas comemorativas**, sem poder editar. O portal publica para ela um arquivo separado (`data/visao.enc.json`), criptografado, que contém apenas isso: métricas, relatórios, contatos e configurações não vão nesse arquivo. Ao remover um acesso, a chave é trocada e a pessoa não consegue mais abrir.

## Como a senha protege os dados

O repositório precisa ser **público** para o GitHub Pages funcionar no plano gratuito. Por isso os dados **não ficam em texto aberto**: o arquivo `data/db.enc.json` é criptografado (AES-256-GCM, com a chave derivada da sua senha por PBKDF2). Quem abrir o repositório vê o código do portal e um arquivo ilegível. Sem a senha não há como ler, nem mesmo para você: se esquecer a senha, os dados não podem ser recuperados.

## Publicar no GitHub (uma vez só)

1. Crie um repositório **público** no GitHub, por exemplo `portal-ipjc`.
2. Envie todos os arquivos desta pasta para ele: pelo site, em **Add file › Upload files**, arraste o conteúdo da pasta.
3. No repositório, vá em **Settings › Pages**. Em *Source*, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`, e salve.
4. Em 1 ou 2 minutos o portal estará em `https://SEU-USUARIO.github.io/portal-ipjc/`.

## Primeiro acesso

1. Entre com a **senha provisória** que te passei no chat.
2. Em **Configurações › Sincronização com o GitHub**, preencha usuário, repositório e um token:
   - GitHub › foto do perfil › **Settings › Developer settings › Personal access tokens › Fine-grained tokens › Generate new token**.
   - *Repository access*: **Only select repositories** › `portal-ipjc`.
   - *Permissions › Repository permissions › Contents*: **Read and write**.
   - Copie o token, cole no portal e clique em **Testar conexão** e depois em **Salvar e sincronizar**.
3. Ainda em Configurações, **troque a senha provisória** por uma senha forte só sua.

O token fica salvo só no navegador daquele aparelho, cifrado com a sua senha. Em outro aparelho (celular, por exemplo), basta entrar com a senha e colar o token de novo uma vez.

## Testar no computador antes de publicar

Dá para abrir o `index.html` com duplo clique e entrar com a senha. Só tenha em mente que, aberto assim, o que você cadastrar fica guardado **apenas naquele navegador**, separado do portal publicado. Use esse modo para conhecer o portal. Para o uso do dia a dia, use o endereço do GitHub Pages com o token configurado: assim tudo fica salvo no repositório e aparece em qualquer aparelho.

## Logo

Os arquivos em `assets/` foram gerados a partir do arquivo vetorial do logo, nas cores do manual de marca:
- `logo.svg`: versão colorida (azul #2A5F6F, verde #4A7C3F, grafite #3A3835). Aparece na tela de senha e nos relatórios.
- `logo-branco.svg`: versão branca, para o menu escuro.
- `simbolo.svg`: só o símbolo, usado como ícone da aba do navegador.

## Rotina sugerida

- **Chegou um pedido** → *+ Demanda*. Se faltar informação, use *Pedir o que falta (WhatsApp)*.
- **Planejamento do mês** → no Painel, *Eventos para divulgar* e *Datas dos próximos 30 dias*, depois *Planejar post*.
- **Publicou** → mude o post para *Publicado*, cole a legenda final e o link.
- **Início do mês** → *Métricas*: registre os números do mês anterior (ou importe o CSV do Meta Business Suite) e escreva o que funcionou e o que não funcionou. Depois gere o relatório.
- **Reunião do Conselho** → *Relatórios › Relatório para o Conselho*, escolha o período e salve em PDF.

## Pasta `ferramentas/`

Scripts usados para montar os dados iniciais. Não são necessários para usar o portal.
- `importar-agenda.mjs`: converte o texto da agenda anual em programações e avisa sobre dias da semana que não batem.
- `criar-dados.mjs`: gera um `data/db.enc.json` novo e criptografado.

Para a agenda de 2028, também dá para usar o botão **Programação da igreja › Importar agenda**: é só colar o texto.

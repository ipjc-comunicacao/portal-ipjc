// Portal de Comunicação IPJC — telas e regras.
(function () {
  const { $, $$ } = UI;
  const esc = U.esc;
  let db = null;
  let leitor = null; // nome de quem entrou com senha de visualização (só leitura)

  // ================== CONSTANTES ==================
  const STATUS_POST = ['Ideia', 'Em produção', 'Pronto', 'Agendado', 'Publicado', 'Cancelado'];
  const STATUS_DEM = ['Nova', 'Aguardando informações', 'Em produção', 'Concluída', 'Cancelada'];
  const ABERTAS = ['Nova', 'Aguardando informações', 'Em produção'];
  const VERSAO = '01/01/2027 · Link dos melhores posts no relatório';

  const TIPOS = {
    evento: { nome: 'Divulgação de programação', prod: ['Arte de divulgação (feed)', 'Versão para stories', 'Lembrete na véspera ou no dia', 'Combinar cobertura do evento'] },
    aviso: { nome: 'Avisos ou comunicados', prod: ['Texto aprovado', 'Arte do aviso'] },
    campanha: { nome: 'Campanha', prod: ['Planejamento da série (quantos posts e datas)', 'Identidade visual da campanha', 'Todos os posts da série no calendário'] },
    cobertura: { nome: 'Cobertura (fotos/vídeo)', prod: ['Responsável pelas fotos confirmado', 'Fotos selecionadas e tratadas', 'Autorização de imagem conferida (principalmente crianças)', 'Post de cobertura publicado'] },
    video: { nome: 'Vídeo', prod: ['Roteiro aprovado', 'Gravação', 'Edição e legendas no vídeo', 'Capa do vídeo'] },
    reels: { nome: 'Reels', prod: ['Ideia ou roteiro aprovado', 'Gravação (vertical, 9:16)', 'Edição: cortes, textos na tela e áudio', 'Capa do Reels'] },
    transmissao: { oculto: true, nome: 'Transmissão / culto no YouTube', prod: ['Thumbnail', 'Título e descrição no YouTube', 'Cortes para Reels/Shorts'] },
    podcast: { oculto: true, nome: 'Episódio no Spotify (sermão / podcast)', prod: ['Áudio tratado', 'Capa do episódio', 'Título e descrição', 'Publicado no Spotify'] },
    homenagem: { nome: 'Homenagem e/ou data especial', prod: ['Fotos recebidas', 'Texto da homenagem revisado', 'Arte criada'] },
    formulario: { nome: 'Formulário e/ou inscrição', prod: ['Perguntas e campos definidos com quem pediu', 'Formulário criado (Google Forms ou outro)', 'Teste de preenchimento feito', 'Respostas ligadas a uma planilha e compartilhadas com o responsável', 'Link enviado a quem pediu', 'Link divulgado onde combinado (redes, WhatsApp, avisos)', 'Formulário fechado no prazo'] },
    impresso: { nome: 'Material impresso', fisico: true, prod: ['Medidas, quantidade e local de uso confirmados', 'Arte criada no tamanho final (sangria e margem de segurança)', 'Arquivo fechado para a gráfica (PDF, CMYK, 300 dpi)', 'Orçamento aprovado', 'Prova aprovada pelo solicitante', 'Enviado para a gráfica', 'Material entregue ou retirado'] },
    lembranca: { nome: 'Lembrança e/ou brinde', fisico: true, prod: ['Quantidade e público confirmados', 'Orçamento aprovado', 'Arte da tag, etiqueta ou cartão criada', 'Pedido feito ao fornecedor (ou impressão)', 'Montagem e embalagem', 'Entregue ao ministério'] },
    certificado: { nome: 'Certificados', fisico: true, prod: ['Dados de cada pessoa conferidos (nome completo, pais, data e pastor)', 'Modelo e local certos (sede ou congregação)', 'Texto ajustado para cada pessoa (recebido / recebida)', 'Um certificado por pessoa gerado', 'Assinaturas do presidente e do secretário do Conselho', 'Impressos ou enviados em PDF'] },
    boletim: { nome: 'Boletim', fisico: true, prod: ['Devocional do pastor recebido', 'Avisos de todos os ministérios recebidos', 'Agenda do mês conferida com a programação', 'Diagramação no modelo do boletim', 'Revisão (datas, horários, nomes)', 'Aprovado pelo pastor', 'Impresso ou PDF enviado nos grupos'] },
    apresentacao: { nome: 'Slides/telão', fisico: true, prod: ['Conteúdo recebido', 'Slides no modelo da IPJC (16:9)', 'Arquivo enviado à equipe de projeção'] },
    arte: { nome: 'Arte avulsa', prod: ['Peça criada'] },
    outro: { nome: 'Outros', prod: ['Combinado com quem pediu o que será entregue', 'Entrega feita'] },
  };
  const ehFisico = (tipo) => !!TIPOS[tipo]?.fisico;
  const tiposAtivos = (atual) => Object.entries(TIPOS).filter(([k, t]) => !t.oculto || k === atual);
  const ehRedeExterna = (x) => /youtube|spotify|shorts|ao vivo/i.test(x); // responsabilidade de outro ministério
  const nomeTipoCurto = (tipo) => (TIPOS[tipo]?.nome || tipo || 'Outro').split(' (')[0];
  const TIPOS_DIGITAIS = Object.keys(TIPOS).filter((k) => !TIPOS[k].fisico);
  const PROD_INICIO = ['Briefing completo recebido', 'Peça segue o manual de marca (cores, Poppins / Source Serif 4, versão correta do logo)', 'Texto revisado (ortografia, nomes, datas e horários)', 'Versículo conferido, em itálico, com referência por extenso'];
  const PROD_DIGITAL = ['Legenda escrita (sem emojis)', 'Publicado ou agendado em todas as redes solicitadas', 'Solicitante avisado com o link'];
  const PROD_FISICO = ['Solicitante avisado da entrega'];
  const checklistProducao = (tipo, d = {}) => [...PROD_INICIO.slice(0, 1), ...(TIPOS[tipo] || TIPOS.arte).prod, ...PROD_INICIO.slice(1), ...(ehFisico(tipo) || d.vaiParaRedes === 'Não' ? PROD_FISICO : PROD_DIGITAL)];

  const MODELOS_CERT = ['Batismo infantil', 'Profissão de fé', 'Profissão de fé e batismo', 'Outro (curso, evento…)'];
  const LOCAIS_CERT = ['Sede (Jardim Camburi)', 'Congregação Chácara Parreiral', 'Congregação Santa Maria de Jetibá'];
  const FINALIDADES_FORM = ['Inscrição em evento ou programação', 'Inscrição em classe ou curso (EBD, discipulado…)', 'Pesquisa de interesse', 'Cadastro ou atualização de dados', 'Outro'];
  // "se": o campo só aparece quando a condição vale (se o valor que controla ainda não foi escolhido, aparece).
  const sacramental = (v) => v.certModelo === undefined || (!!v.certModelo && !v.certModelo.startsWith('Outro'));
  const certOutro = (v) => v.certModelo === undefined || !!v.certModelo?.startsWith('Outro');
  const formEvento = (v) => v.finalidade === undefined || v.finalidade === 'Inscrição em evento ou programação';
  const formInscricao = (v) => v.finalidade === undefined || /^Inscrição/.test(v.finalidade || '');
  // Campos do briefing. obrig: true (todos) ou lista de tipos. tipos: em quais tipos o campo aparece (vazio = todos)
  const CAMPOS_DEM = [
    // 1. Pedido
    { k: 'titulo', l: 'Título da demanda', obrig: true, ph: 'Ex.: Divulgação do Retiro de Homens', g: 'pedido', larg: true },
    { k: 'solicitante', l: 'Quem solicitou', obrig: true, g: 'pedido' },
    { k: 'contato', l: 'Contato de quem solicitou', ph: 'WhatsApp ou e-mail', g: 'pedido' },
    { k: 'solicitadoEm', l: 'Quando foi solicitado', t: 'date', ajuda: 'Para solicitações antigas, a data em que chegaram. O prazo mínimo conta a partir dela.', g: 'pedido' },
    { k: 'ministerio', l: 'Ministério / sociedade', t: 'select', obrig: true, opcoes: () => db.config.ministerios, g: 'pedido' },
    { k: 'ministerioOutro', l: 'Se "Outros", qual?', tipos: [], g: 'pedido' },
    // 2. Descrição
    { k: 'objetivo', l: 'Descrição da demanda', t: 'area', rows: 4, obrig: true, ph: 'O que precisa ser feito, para quê e para quem. Ex.: arte de divulgação para que os homens se inscrevam no retiro até 20/02.', g: 'descricao', larg: true },
    { k: 'publico', l: 'Público', ph: 'Ex.: toda a igreja, adolescentes, visitantes', se: (v, tipo) => tipo !== 'boletim', g: 'descricao' },
    // 3. Detalhes do tipo
    { k: 'edicao', l: 'Edição (mês do boletim)', t: 'month', tipos: ['boletim'], obrig: ['boletim'], g: 'detalhes' },
    { k: 'devocional', l: 'Devocional do pastor', t: 'select', opcoes: ['Aguardando', 'Recebido'], tipos: ['boletim'], g: 'detalhes' },
    { k: 'prazoAvisos', l: 'Prazo para os ministérios mandarem os avisos', t: 'date', tipos: ['boletim'], g: 'detalhes' },
    { k: 'boletimFormato', l: 'Impresso ou PDF?', t: 'select', opcoes: ['Impresso', 'PDF (WhatsApp)', 'Impresso e PDF'], tipos: ['boletim'], g: 'detalhes' },
    { k: 'ministeriosAvisos', l: 'De quais ministérios cobrar avisos', t: 'multi', opcoes: () => ministeriosBoletim(), tipos: ['boletim'], g: 'detalhes', larg: true },
    { k: 'certModelo', l: 'Modelo do certificado', t: 'select', opcoes: MODELOS_CERT, tipos: ['certificado'], obrig: ['certificado'], g: 'detalhes' },
    { k: 'certLocal', l: 'Onde foi celebrado', t: 'select', opcoes: LOCAIS_CERT, tipos: ['certificado'], obrig: ['certificado'], se: sacramental, g: 'detalhes' },
    { k: 'finalidade', l: 'Para que é o formulário?', t: 'select', opcoes: FINALIDADES_FORM, tipos: ['formulario'], obrig: ['formulario'], g: 'detalhes' },
    { k: 'dataEvento', l: 'Data do evento', lTipo: { certificado: 'Data da celebração', formulario: 'Data do evento' }, se: (v, tipo) => (tipo === 'formulario' ? formEvento(v) : tipo === 'certificado' ? v.certModelo !== '' : true), obrigSe: (v, tipo) => tipo === 'certificado' && sacramental(v) && v.certModelo !== undefined, t: 'date', tipos: ['evento', 'cobertura', 'transmissao', 'homenagem', 'campanha', 'impresso', 'lembranca', 'apresentacao', 'certificado', 'formulario'], obrig: ['evento', 'cobertura', 'transmissao'], g: 'detalhes' },
    { k: 'dataEventoFim', l: 'Termina em (se durar mais de um dia)', t: 'date', tipos: ['evento', 'campanha'], g: 'detalhes' },
    { k: 'horaEvento', l: 'Horário', t: 'time', tipos: ['evento', 'cobertura', 'transmissao'], obrig: ['evento', 'cobertura', 'transmissao'], g: 'detalhes' },
    { k: 'local', l: 'Local', tipos: ['evento', 'cobertura'], obrig: ['evento', 'cobertura'], ph: 'Ex.: templo da IPJC, Praça Nilze Mendes', g: 'detalhes' },
    { k: 'endereco', l: 'Endereço completo (se fora do templo)', tipos: ['evento'], g: 'detalhes' },
    { k: 'oficiante', l: 'Pastor que celebrou', ph: 'Ex.: Rev. André Fellipe dos Santos', tipos: ['certificado'], se: sacramental, obrigSe: (v) => sacramental(v) && v.certModelo !== undefined, g: 'detalhes' },
    { k: 'valor', l: 'Valor (ou "gratuito")', tipos: ['evento', 'formulario'], obrig: ['evento'], se: (v, tipo) => tipo !== 'formulario' || formInscricao(v), g: 'detalhes' },
    { k: 'vagas', l: 'Limite de vagas (se houver)', tipos: ['formulario'], se: formInscricao, g: 'detalhes' },
    { k: 'inscricao', l: 'Inscrição: como, onde e até quando', lTipo: { formulario: 'Até quando o formulário fica aberto' }, tipos: ['evento', 'campanha', 'formulario'], g: 'detalhes' },
    { k: 'perguntas', l: 'Perguntas / informações que o formulário deve coletar', t: 'area', rows: 3, tipos: ['formulario'], obrig: ['formulario'], ph: 'Ex.: nome completo, telefone, idade, se tem restrição alimentar', g: 'detalhes', larg: true },
    { k: 'respostasPara', l: 'Quem recebe as respostas', tipos: ['formulario'], g: 'detalhes' },
    { k: 'convidado', l: 'Preletor / convidado (nome completo e título)', tipos: ['evento', 'transmissao', 'podcast', 'video', 'reels'], g: 'detalhes' },
    { k: 'homenageado', l: 'Quem será homenageado', tipos: ['homenagem'], obrig: ['homenagem'], g: 'detalhes' },
    { k: 'cargaHoraria', l: 'Curso / evento e carga horária', tipos: ['certificado'], se: certOutro, ph: 'Ex.: Curso de Noivos, 12 horas', g: 'detalhes' },
    { k: 'assinaturas', l: 'Quem assina', tipos: ['certificado'], se: certOutro, ph: 'Ex.: Rev. Fulano e presidente da UMP', g: 'detalhes' },
    { k: 'pessoas', l: 'Pessoas', lSe: (v) => (v.certModelo === 'Batismo infantil' ? 'Crianças batizadas' : 'Pessoas'), t: 'pessoas', tipos: ['certificado'], obrigSe: (v) => !v.listaNomes, g: 'detalhes', larg: true, whats: 'nome completo e gênero de cada pessoa (no batismo infantil, também os nomes do pai e da mãe)' },
    { k: 'listaNomes', l: 'Se forem muitas pessoas: onde está a lista?', tipos: ['certificado'], ph: 'Ex.: planilha enviada pelo WhatsApp', g: 'detalhes' },
    { k: 'tamanho', l: 'Tamanho / formato', tipos: ['impresso', 'lembranca', 'certificado'], se: (v, tipo) => tipo !== 'certificado' || certOutro(v), obrig: ['impresso'], ph: 'Ex.: banner 1,20 × 0,90 m; flyer A5', g: 'detalhes' },
    { k: 'quantidade', l: 'Quantidade', lTipo: { boletim: 'Quantidade impressa' }, tipos: ['impresso', 'lembranca', 'boletim'], obrig: ['impresso', 'lembranca'], g: 'detalhes' },
    { k: 'certEntrega', l: 'Impresso ou PDF?', t: 'select', opcoes: ['Impresso', 'PDF', 'Impresso e PDF'], tipos: ['certificado'], g: 'detalhes' },
    { k: 'material', l: 'Material / acabamento', tipos: ['impresso', 'lembranca'], ph: 'Ex.: lona com ilhós, papel couché 150 g', g: 'detalhes' },
    { k: 'localUso', l: 'Onde será usado / instalado', tipos: ['impresso', 'apresentacao'], g: 'detalhes' },
    { k: 'orcamento', l: 'Orçamento disponível e quem paga', tipos: ['impresso', 'lembranca'], g: 'detalhes' },
    { k: 'fornecedor', l: 'Gráfica / fornecedor', tipos: ['impresso', 'lembranca'], g: 'detalhes' },
    // 4. Entrega
    { k: 'vaiParaRedes', l: 'Precisa ir para as redes?', t: 'select', opcoes: ['Sim', 'Não'], obrig: true, tipos: TIPOS_DIGITAIS, g: 'entrega' },
    { k: 'prazoPublicacao', l: 'Entregar até', lFisico: 'Entregar até', t: 'date', obrig: true, g: 'entrega' },
    { k: 'ondeDivulgar', l: 'Onde o link vai ser divulgado', t: 'multi', opcoes: ['Redes sociais', 'WhatsApp da igreja', 'Avisos no culto', 'Site'], tipos: ['formulario'], g: 'entrega', larg: true },
    { k: 'divulgarRedes', l: 'Também divulgar nas redes?', t: 'select', opcoes: ['Não', 'Sim'], tipos: ['impresso', 'lembranca', 'apresentacao', 'certificado', 'boletim'], g: 'entrega' },
    { k: 'redes', l: 'Onde publicar', t: 'multi', opcoes: () => db.config.redes.filter((r) => !ehRedeExterna(r)), tipos: TIPOS_DIGITAIS, g: 'entrega', larg: true },
    { k: 'formatos', l: 'Formatos', t: 'multi', opcoes: () => db.config.formatos.filter((r) => !ehRedeExterna(r)), tipos: TIPOS_DIGITAIS, g: 'entrega', larg: true },
    // 5. Conteúdo da peça
    { k: 'textoBase', l: 'Informações que devem aparecer / texto-base', lTipo: { formulario: 'Texto de apresentação do formulário', certificado: 'Algo diferente no texto do certificado?', boletim: 'Outras informações para o boletim' }, t: 'area', rows: 3, g: 'conteudo', larg: true },
    { k: 'versiculo', l: 'Versículo (com referência)', ph: 'Ex.: Romanos 12.2', se: (v, tipo) => tipo !== 'formulario', g: 'conteudo' },
    { k: 'autorizacaoImagem', l: 'Aparecem pessoas? Autorização de uso de imagem', t: 'select', opcoes: ['Não aparecem pessoas', 'Sim, autorização confirmada', 'Pendente'], obrig: ['cobertura'], se: (v, tipo) => !['formulario', 'certificado', 'boletim'].includes(tipo), g: 'conteudo' },
    { k: 'contato_publico', l: 'Contato para dúvidas que pode aparecer no post', tipos: ['evento', 'campanha', 'formulario'], g: 'conteudo' },
    { k: 'materiais', l: 'Materiais: fotos, logos, vídeos (onde estão?)', t: 'area', rows: 2, se: (v, tipo) => tipo !== 'certificado', g: 'conteudo', larg: true },
    { k: 'obs', l: 'Observações', t: 'area', rows: 2, g: 'conteudo', larg: true },
  ];
  const GRUPOS_DEM = [['pedido', 'Solicitação'], ['descricao', 'Descrição'], ['detalhes', 'Detalhes'], ['entrega', 'Entrega'], ['conteudo', 'Conteúdo da peça']];

  const opc = (f) => (typeof f.opcoes === 'function' ? f.opcoes() : f.opcoes);
  // Demandas digitais: "Precisa ir para as redes?" é obrigatório; o prazo de publicação só é obrigatório se a resposta for Sim.
  const vaiRedes = (d) => (ehFisico(d.tipo) ? '' : d.vaiParaRedes || '');
  const rotuloPrazo = () => 'Entregar até';
  const camposDoTipo = (tipo, v = {}) => {
    const fis = ehFisico(tipo), vai = fis ? '' : v.vaiParaRedes || '';
    return CAMPOS_DEM.filter((f) => (!f.tipos || !f.tipos.length || f.tipos.includes(tipo)) && !(vai === 'Não' && ['redes', 'formatos'].includes(f.k)) && !(f.k === 'ministerioOutro' && v.ministerio !== undefined && v.ministerio !== 'Outros' && !v.ministerioOutro) && (!f.se || f.se(v, tipo))).map((f) => {
      let l = f.lSe?.(v) || f.lTipo?.[tipo] || (fis && f.lFisico ? f.lFisico : f.l), obrig = f.obrig === true || (Array.isArray(f.obrig) && f.obrig.includes(tipo)) || !!f.obrigSe?.(v, tipo);
      if (f.k === 'prazoPublicacao' && !fis) {
        obrig = vai === 'Sim';
        l = vai === '' ? 'Se for para as redes, entregar até' : 'Entregar até';
      }
      return { ...f, l, opcoes: f.opcoes ? opc(f) : undefined, obrig };
    });
  };

  const textoPessoa = (p) => `${p.nome}${p.genero ? ` (${p.genero.toLowerCase()})` : ''}${p.pai || p.mae ? `, ${p.genero === 'Feminino' ? 'filha' : p.genero === 'Masculino' ? 'filho' : 'filho(a)'} de ${[p.pai, p.mae].filter(Boolean).join(' e ')}` : ''}`;
  // Valor de um campo da demanda em texto simples (para tela, WhatsApp e relatório).
  function valorCampo(f, v, d = {}) {
    if (f.t === 'pessoas') return (v || []).map((p, i) => `${i + 1}. ${textoPessoa(p)}`).join('\n');
    if (Array.isArray(v)) return v.join(', ');
    if (f.t === 'date') return U.fmt(v, { ano: true });
    if (f.t === 'month') return U.nomeMesCap(v);
    if (f.k === 'ministerio') return nomeMin(d);
    return v;
  }
  const valorHTML = (f, v, d) => esc(valorCampo(f, v, d)).replace(/\n/g, '<br>');
  const CAMPOS_POST_MET = [
    { k: 'alcance', l: 'Alcance' }, { k: 'visualizacoes', l: 'Visualizações' }, { k: 'curtidas', l: 'Curtidas' },
    { k: 'comentarios', l: 'Comentários' }, { k: 'compartilhamentos', l: 'Compartilhamentos' }, { k: 'salvamentos', l: 'Salvamentos' },
  ];
  const normLink = (u) => String(u || '').trim().toLowerCase().replace(/^https?:\/\/(www\.|m\.)?/, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
  const linksDo = (p) => String(p.link || '').split(/[\s,;]+/).filter(Boolean).map(normLink);
  const normTexto = (t) => String(t || '').toLowerCase().replace(/\p{Extended_Pictographic}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().slice(0, 60);
  const somarRedes = (mr) => { const s = {}; for (const m of Object.values(mr || {})) for (const [k, v] of Object.entries(m)) if (k !== 'importadoEm' && v !== '' && !isNaN(v)) s[k] = (s[k] || 0) + Number(v); return s; };
  const engaj = (p) =>['curtidas', 'comentarios', 'compartilhamentos', 'salvamentos'].reduce((s, k) => s + (Number(p.metricas?.[k]) || 0), 0);

  const MET_REDES = {
    Instagram: [['seguidores', 'Seguidores (fim do mês)'], ['novosSeguidores', 'Novos seguidores'], ['deixaramDeSeguir', 'Deixaram de seguir'], ['stories', 'Stories publicados'], ['alcance', 'Contas alcançadas'], ['visualizacoes', 'Visualizações'], ['interacoes', 'Interações'], ['visitasPerfil', 'Visitas ao perfil'], ['cliquesLink', 'Cliques no link']],
    Facebook: [['seguidores', 'Seguidores (fim do mês)'], ['novosSeguidores', 'Novos seguidores'], ['deixaramDeSeguir', 'Deixaram de seguir'], ['stories', 'Stories publicados'], ['alcance', 'Alcance (espectadores)'], ['visualizacoes', 'Visualizações'], ['interacoes', 'Interações com o conteúdo'], ['visitasPerfil', 'Visitas à página'], ['cliquesLink', 'Cliques no link']],
    YouTube: [['seguidores', 'Inscritos (fim do mês)'], ['novosSeguidores', 'Novos inscritos'], ['visualizacoes', 'Visualizações'], ['horas', 'Horas assistidas'], ['aoVivo', 'Pico de pessoas ao vivo']],
    Google: [['visualizacoes', 'Visualizações do perfil'], ['viewsPesquisa', 'Vistos na Pesquisa Google'], ['viewsMaps', 'Vistos no Google Maps'], ['pesquisas', 'Pesquisas que mostraram a igreja'], ['interacoes', 'Interações'], ['rotas', 'Pedidos de rota'], ['ligacoes', 'Ligações'], ['cliquesSite', 'Cliques no site'], ['avaliacoes', 'Avaliações no Google (total)'], ['nota', 'Nota média (estrelas)']],
    Spotify: [['seguidores', 'Seguidores (fim do mês)'], ['novosSeguidores', 'Novos seguidores'], ['reproducoes', 'Reproduções'], ['ouvintes', 'Ouvintes']],
  };
  // O que cada número quer dizer, em linguagem simples (aparece junto da métrica nos relatórios)
  const EXPLICA = {
    seguidores: 'Pessoas que seguem o perfil no fim do período.',
    novosSeguidores: 'Pessoas que começaram a seguir no período.',
    deixaramDeSeguir: 'Pessoas que deixaram de seguir no período.',
    stories: 'Quantidade de stories publicados.',
    alcance: 'Pessoas diferentes que viram algum conteúdo nosso, pelo menos uma vez. Cada pessoa conta uma vez só.',
    'Facebook:alcance': 'Pessoas diferentes que viram algum conteúdo da página, pelo menos uma vez. Cada pessoa conta uma vez só.',
    visualizacoes: 'Quantas vezes nossos conteúdos apareceram na tela. A mesma pessoa pode ver várias vezes, por isso é maior que o alcance.',
    interacoes: 'Curtidas, comentários, compartilhamentos, salvamentos e respostas. Mostra quem não só viu, mas reagiu.',
    'Facebook:interacoes': 'Reações, comentários e compartilhamentos. Mostra quem não só viu, mas reagiu.',
    visitasPerfil: 'Vezes em que alguém abriu o perfil para saber mais sobre a igreja.',
    'Facebook:visitasPerfil': 'Vezes em que alguém abriu a página para saber mais sobre a igreja.',
    cliquesLink: 'Cliques no link do perfil (inscrições, formulários, site).',
    'YouTube:seguidores': 'Pessoas inscritas no canal no fim do período.',
    'YouTube:novosSeguidores': 'Pessoas que se inscreveram no canal no período.',
    'YouTube:visualizacoes': 'Quantas vezes os vídeos e cultos foram assistidos.',
    horas: 'Tempo total assistido, somando todas as pessoas.',
    aoVivo: 'Maior número de pessoas assistindo ao mesmo tempo numa transmissão.',
    reproducoes: 'Quantas vezes os episódios foram ouvidos ou baixados (conta a partir de 30 segundos), no Spotify e em outros aplicativos de podcast.',
    ouvintes: 'Pessoas diferentes que ouviram algum episódio.',
    'Spotify:ouvintes': 'Pessoas diferentes que ouviram algum episódio (o Spotify chama de "público").',
  };
  Object.assign(EXPLICA, {
    'Google:visualizacoes': 'Quantas vezes o perfil da igreja apareceu para alguém na Pesquisa Google ou no Google Maps.',
    'Google:viewsPesquisa': 'Visualizações que vieram de quem pesquisou no Google (celular e computador).',
    'Google:viewsMaps': 'Visualizações que vieram do Google Maps: geralmente quem procura uma igreja por perto.',
    'Google:pesquisas': 'Quantas pesquisas no Google mostraram a igreja nos resultados.',
    'Google:interacoes': 'Soma de ligações, pedidos de rota, cliques no site e mensagens a partir do perfil.',
    'Google:rotas': 'Pessoas que pediram o caminho até a igreja: é o sinal mais forte de visita.',
    'Google:ligacoes': 'Ligações feitas a partir do perfil no Google.',
    'Google:cliquesSite': 'Cliques no botão do site da igreja.',
    'Google:avaliacoes': 'Total de avaliações que o perfil tem no Google no fim do período.',
    'Google:nota': 'Nota média das avaliações, de 1 a 5 estrelas.',
  });
  // Redes com métricas: as de conteúdo + o Google Meu Negócio (que não entra em posts e demandas)
  const REDES_MET = () => [...db.config.redes, ...(db.config.redes.includes('Google') ? [] : ['Google'])];
  const nomeRede = (r) => (r === 'Google' ? 'Google Meu Negócio' : r);
  const NAO_SOMA = ['nota', 'avaliacoes'];
  const explica = (rede, c) => EXPLICA[rede + ':' + c] || EXPLICA[c] || '';
  const camposMet = (rede) => MET_REDES[rede] || [['seguidores', 'Seguidores (fim do mês)'], ['alcance', 'Alcance'], ['visualizacoes', 'Visualizações'], ['interacoes', 'Interações']];

  // ================== HELPERS DE DADOS ==================
  const salvar = (() => {
    let t = null;
    document.addEventListener('dados-mesclados', () => { if (!document.querySelector('.modal-fundo')) render(); });
    const fn = (msg) => { if (leitor) return; UI.status('Alterações pendentes…'); clearTimeout(t); t = setTimeout(async () => { t = null; if (await Store.salvar(msg)) publicarVisao(); }, 1200); };
    fn.pendente = () => !!t;
    return fn;
  })();
  const nomeMin = (d) => (d.ministerio === 'Outros' && d.ministerioOutro ? d.ministerioOutro : d.ministerio) || '—';
  const datasAno = (ano) => DATAS.doAno(ano, db.datasCustom, db.datasOcultas);
  function datasNoDia(iso, ano = +iso.slice(0, 4)) { return datasAno(ano).filter((d) => !d.mensal && iso >= d.inicio && iso <= (d.fim || d.inicio)); }
  function eventosNoDia(iso, rotina = false) { return db.eventos.filter((e) => (rotina || e.tipo !== 'rotina') && iso >= e.data && iso <= (e.fim || e.data)); }
  const postsDoEvento = (id) => db.posts.filter((p) => p.eventoId === id && p.status !== 'Cancelado');
  function migrarDemandas() {
    for (const d of db.demandas) if (!ehFisico(d.tipo) && !d.vaiParaRedes && !d.avulsa && (d.prazoPublicacao || (d.redes || []).length)) d.vaiParaRedes = 'Sim';
  }
  function pendenciasInfo(d) { return camposDoTipo(d.tipo, d).filter((f) => f.obrig).filter((f) => { const v = d[f.k]; return Array.isArray(v) ? !v.length : !v; }); }
  const pedidoEm = (d) => d.solicitadoEm || (d.criadoEm || '').slice(0, 10);
  function foraDoPrazo(d) { if (!d.prazoPublicacao || !pedidoEm(d)) return false; return U.difDias(pedidoEm(d), d.prazoPublicacao) < db.config.prazoMinimoDias; }

  function revisarTexto(t) {
    const avisos = [];
    if (!t) return avisos;
    if (U.temEmoji(t)) avisos.push({ n: 'erro', m: 'Tem emoji. O manual de marca pede comunicação oficial sem emojis.' });
    const girias = (t.match(/\b(galera|top|bora|hehe|kkk+|vcs?|pra vcs|tmj|blz|show de bola|demais!!)\b/gi) || []);
    if (girias.length) avisos.push({ n: 'aviso', m: `Possíveis gírias ou abreviações: ${[...new Set(girias)].join(', ')}. O tom de voz pede "séria sem ser fria".` });
    if (/!{2,}|\?{2,}/.test(t)) avisos.push({ n: 'aviso', m: 'Pontuação repetida (!! ou ??).' });
    const abrev = t.match(/\b(Gn|Êx|Ex|Lv|Nm|Dt|Js|Jz|Rt|1Sm|2Sm|Sm|1Rs|2Rs|Rs|Cr|Ed|Ne|Et|Sl|Pv|Ec|Ct|Is|Jr|Lm|Ez|Dn|Os|Jl|Am|Ob|Mq|Na|Hc|Sf|Ag|Zc|Ml|Mt|Mc|Lc|At|Rm|1Co|2Co|Co|Gl|Ef|Fp|Cl|Ts|Tm|Tt|Fm|Hb|Tg|1Pe|2Pe|Pe|Jd|Ap)\.?\s?\d+[.:]\d+/g);
    if (abrev) avisos.push({ n: 'aviso', m: `Referência bíblica abreviada (${[...new Set(abrev)].join(', ')}). O manual pede referência por extenso (ex.: Lucas 21.33).` });
    const hashtags = (t.match(/#[\p{L}\d_]+/gu) || []).length;
    if (hashtags > 30) avisos.push({ n: 'erro', m: `${hashtags} hashtags: o Instagram aceita no máximo 30.` });
    if (t.length > 2200) avisos.push({ n: 'erro', m: `${t.length} caracteres: o Instagram aceita no máximo 2.200.` });
    if (/(culto|evento|encontro|retiro|reunião|programação|convid)/i.test(t)) {
      const falta = [];
      if (!/\b\d{1,2}[\/.]\d{1,2}\b|\b\d{1,2} de [a-zç]+|domingo|segunda|terça|quarta|quinta|sexta|sábado|hoje|amanhã/i.test(t)) falta.push('dia');
      if (!/\b\d{1,2}h(\d{2})?\b|\b\d{1,2}:\d{2}\b/i.test(t)) falta.push('horário');
      if (!/templo|igreja|ipjc|local|rua|av\.|avenida|praça|quadra|online|on-line|youtube|sede|sítio|chácara/i.test(t)) falta.push('local');
      if (falta.length) avisos.push({ n: 'aviso', m: `Parece um convite, mas não encontrei: ${falta.join(', ')}. O manual pede informações completas (dia, hora e local).` });
    }
    return avisos;
  }
  const avisosHTML = (av) => av.length ? `<ul class="avisos">${av.map((a) => `<li class="${a.n}">${esc(a.m)}</li>`).join('')}</ul>` : '<p class="ok-txt">Nenhum problema encontrado.</p>';

  // ================== LAYOUT E ROTAS ==================
  const ROTAS = {
    painel: { nome: 'Painel', ic: '◧', f: vPainel },
    calendario: { nome: 'Calendário editorial', ic: '▦', f: vCalendario },
    programacao: { nome: 'Programação da igreja', ic: '⛪', f: vProgramacao },
    demandas: { nome: 'Demandas', ic: '✎', f: vDemandas },
    rotinas: { nome: 'Rotinas', ic: '↻', f: vRotinas },
    links: { nome: 'Links úteis', ic: '↗', f: vLinks },
    publicacoes: { nome: 'Publicações e legendas', ic: '❏', f: vPublicacoes },
    datas: { nome: 'Datas comemorativas', ic: '✦', f: vDatas },
    metricas: { nome: 'Métricas', ic: '▤', f: vMetricas },
    relatorios: { nome: 'Relatórios', ic: '⎙', f: vRelatorios },
    checklists: { nome: 'Checklists e marca', ic: '☑', f: vChecklists },
    config: { nome: 'Configurações', ic: '⚙', f: vConfig },
  };
  const estado = { mes: U.hoje().slice(0, 7), camadas: { posts: true, entregas: true, eventos: true, rotina: false, ipb: true, crista: true, civil: true, campanha: true, igreja: true, rotinas: true }, vistaCal: 'grade', filtros: {} };

  // ================== ACESSO DE VISUALIZAÇÃO ==================
  // O que a pessoa de visualização recebe: calendário (posts, programação, datas) e demandas em aberto. Sem métricas, relatórios nem contatos.
  const pega = (o, ks) => Object.fromEntries(ks.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
  function montarVisao() {
    return {
      version: 1, visao: true, nomes: (db.config.acessos?.usuarios || []).map((u) => u.nome),
      config: pega(db.config, ['redes', 'linhas', 'formatos', 'ministerios', 'prazoMinimoDias']),
      eventos: db.eventos, temas: db.temas, rotinas: db.rotinas || [], linksUteis: db.linksUteis || [], datasCustom: db.datasCustom, datasOcultas: db.datasOcultas, datasNotas: db.datasNotas || {},
      // Relatórios não aparecem para quem só visualiza: métricas do mês, público e anotações não vão para o arquivo dela.
      eventosComDemanda: [...new Set(db.demandas.filter((d) => d.eventoId && d.status !== 'Cancelada').map((d) => d.eventoId))],
      posts: db.posts.filter((p) => p.status !== 'Cancelado').map((p) => pega(p, ['id', 'titulo', 'data', 'hora', 'redes', 'formato', 'status', 'linha', 'legenda', 'link', 'demandaId', 'eventoId', 'dataComemorativa', 'metricas', 'metricasRede', 'qtdStories'])),
      // todas as demandas; a lista da Nathalia abre nas abertas. Contato não vai.
      demandas: db.demandas.map((d) => pega(d, ['id', 'avulsa', 'titulo', 'tipo', 'ministerio', 'ministerioOutro', 'solicitante', 'status', 'prazoPublicacao', 'solicitadoEm', 'criadoEm', 'objetivo', 'publico', 'vaiParaRedes', 'redes', 'formatos', 'textoBase', 'versiculo', 'tamanho', 'quantidade', 'material', 'localUso', 'links', 'concluidaEm', 'edicao', 'devocional', 'prazoAvisos', 'boletimFormato', 'ministeriosAvisos', 'avisos', 'perguntas', 'respostasPara', 'finalidade', 'vagas', 'ondeDivulgar', 'certModelo', 'certLocal', 'certEntrega', 'oficiante', 'pessoas', 'listaNomes', 'cargaHoraria', 'assinaturas', 'dataEvento', 'horaEvento', 'local', 'eventoId', 'check'])),
    };
  }
  let ultimaVisao = null;
  async function publicarVisao(forcar = false) {
    const ac = db.config.acessos;
    if (!ac || !ac.dek || (!ac.usuarios.length && !forcar && !ac.publicada)) return;
    const dados = ac.usuarios.length ? montarVisao() : { vazio: true };
    const marca = JSON.stringify(dados) + '|' + ac.usuarios.map((u) => u.id).join(',');
    if (!forcar && marca === ultimaVisao) return;
    try { if (await Store.publicarVisao(dados, ac)) { ultimaVisao = marca; ac.publicada = true; } }
    catch (e) { console.error(e); UI.status('Dados salvos, mas a visualização não foi atualizada: ' + e.message, 'erro'); }
  }
  function verPost(id) {
    const p = db.posts.find((x) => x.id === id); if (!p) return;
    const linha = (l, v) => (v ? `<div class="campo-ver"><span>${esc(l)}</span><div>${v}</div></div>` : '');
    const links = String(p.link || '').split(/[\s,;]+/).filter((u) => /^https?:\/\//.test(u));
    UI.modal({ titulo: p.titulo || '(sem título)', corpo: `<div class="ver-post">
      ${linha('Data', esc(U.fmt(p.data, { ano: true }) + (p.hora ? ' às ' + p.hora : '')))}${linha('Situação', UI.chip(p.status, UI.statusClasse(p.status)))}
      ${linha('Redes', esc((p.redes || []).join(', ')))}${linha('Formato', esc(p.formato || ''))}${linha('Linha editorial', esc(p.linha || ''))}
      ${linha('Legenda', p.legenda ? `<p class="pre">${esc(p.legenda)}</p>` : '')}
      ${linha('Link', links.map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 50))}</a>`).join('<br>'))}</div>` });
  }
  function detalheLeitor(d) {
    const campos = camposDoTipo(d.tipo, d).filter((f) => !['titulo', 'ministerioOutro', 'contato', 'ministeriosAvisos'].includes(f.k) && d[f.k] && (!Array.isArray(d[f.k]) || d[f.k].length));
    const prod = checklistProducao(d.tipo, d), feitos = prod.filter((x) => d.check?.[x]).length;
    const posts = db.posts.filter((p) => p.demandaId === d.id);
    return `<div class="barra"><a class="btn" href="#demandas">‹ Demandas</a></div>
      ${d.tipo === 'boletim' ? boletimHTML(d, false) : ''}
      <div class="grade-2 larga-esq"><section class="cartao">
        <div class="cd-topo">${UI.chip(d.status, UI.statusClasse(d.status))}<span class="tipo">${esc(TIPOS[d.tipo]?.nome || d.tipo)}</span></div>
        <h2>${esc(d.titulo)}</h2><p class="mudo">${esc(nomeMin(d))} · pedido por ${esc(d.solicitante || '—')} em ${U.fmt(pedidoEm(d), { ano: true })}</p>
        <dl class="briefing">${campos.map((f) => `<dt>${esc(f.l)}</dt><dd>${valorHTML(f, d[f.k], d)}</dd>`).join('')}</dl></section>
        <div><section class="cartao"><h3>Produção ${feitos}/${prod.length}</h3><div class="progresso"><span style="width:${prod.length ? Math.round(feitos / prod.length * 100) : 0}%"></span></div>
          <ul class="checklist auto">${prod.map((x) => `<li class="${d.check?.[x] ? 'feito' : ''}">${esc(x)}</li>`).join('')}</ul></section>
        ${(d.links || []).length ? `<section class="cartao cartao-links"><h3>Links da entrega</h3>${linksHTML(d, false)}</section>` : ''}
        ${posts.length ? `<section class="cartao"><h3>Posts desta demanda</h3><ul class="lista-simples">${posts.map((p) => `<li><button class="link" data-acao="editar-post" data-id="${p.id}">${esc(p.titulo)}</button> <small class="mudo">${U.fmt(p.data)} · ${esc(p.status)}</small></li>`).join('')}</ul></section>` : ''}</div></div>`;
  }
  const ACOES_LEITOR = ['mes', 'vista-cal', 'editar-post', 'sair', 'menu', 'fechar', 'copiar', 'ano-datas', 'cat-datas', 'ir-mes-datas'];
  const ROTAS_LEITOR = ['painel', 'calendario', 'programacao', 'demandas', 'rotinas', 'links', 'publicacoes', 'datas'];
  const podeVer = (r) => !leitor || ROTAS_LEITOR.includes(r);
  const temDemanda = (evId) => (leitor ? (db.eventosComDemanda || []).includes(evId) : db.demandas.some((d) => d.eventoId === evId && d.status !== 'Cancelada'));

  function montar() {
    document.body.innerHTML = `
      <div class="app">
        <aside class="lateral">
          <a class="marca" href="#painel"><img src="assets/logo-branco.svg" alt="Igreja Presbiteriana em Jardim Camburi"><span>Portal de Comunicação</span></a>
          <nav>${Object.entries(ROTAS).filter(([k]) => podeVer(k)).map(([k, r]) => `<a href="#${k}" data-rota="${k}"><span class="ic" aria-hidden="true">${r.ic}</span>${r.nome}</a>`).join('')}</nav>
          <div class="lateral-pe">${leitor ? `<p class="quem">Visualização: ${esc(leitor)}</p>` : ''}<button class="link" data-acao="sair">${leitor ? 'Sair' : 'Bloquear portal'}</button></div>
        </aside>
        <div class="principal">
          <header class="topo"><button class="icone menu" data-acao="menu" aria-label="Menu">☰</button><h1 id="titulo"></h1><div id="status" class="status" aria-live="polite"></div>
            ${leitor ? '<div class="acoes-topo"><span class="selo-leitor">Somente visualização</span></div>' : '<div class="acoes-topo"><button class="btn" data-acao="nova-demanda">+ Demanda</button><button class="btn prim" data-acao="novo-post">+ Post</button></div>'}</header>
          <main id="conteudo"></main>
        </div>
        ${leitor ? `<nav class="abas leitor" aria-label="Navegação rápida">
          <a href="#painel" data-rota="painel"><span aria-hidden="true">◧</span>Painel</a>
          <a href="#calendario" data-rota="calendario"><span aria-hidden="true">▦</span>Calendário</a>
          <a href="#demandas" data-rota="demandas"><span aria-hidden="true">✎</span>Demandas</a>
          <button data-acao="menu"><span aria-hidden="true">☰</span>Mais</button>
        </nav>` : `<nav class="abas" aria-label="Navegação rápida">
          <a href="#painel" data-rota="painel"><span aria-hidden="true">◧</span>Painel</a>
          <a href="#calendario" data-rota="calendario"><span aria-hidden="true">▦</span>Calendário</a>
          <button data-acao="menu-novo" class="aba-novo" aria-label="Criar novo"><span aria-hidden="true">+</span></button>
          <a href="#demandas" data-rota="demandas"><span aria-hidden="true">✎</span>Demandas</a>
          <button data-acao="menu"><span aria-hidden="true">☰</span>Mais</button>
        </nav>`}
      </div>`;
    document.body.classList.toggle('modo-leitor', !!leitor);
    window.addEventListener('hashchange', render);
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('input', onInput);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') UI.fechar(); });
    window.addEventListener('beforeunload', (e) => { if (salvar.pendente()) { e.preventDefault(); e.returnValue = ''; } });
    if (Store.senhaDivergente) UI.status('A senha nova está só neste aparelho. Em Configurações, cole o token do GitHub e clique em Salvar e sincronizar.', 'aviso');
    else if (Store.pendente) UI.status('Há alterações salvas só neste aparelho. Abra Configurações para sincronizar.', 'aviso');
    render();
  }

  function render() {
    const [rota, arg, arg2] = (location.hash.slice(1) || 'painel').split('/');
    const rotaOk = ROTAS[rota] && podeVer(rota) ? rota : 'painel', r = ROTAS[rotaOk];
    $$('.lateral nav a, .abas a').forEach((a) => a.classList.toggle('ativo', a.dataset.rota === rotaOk));
    $('#titulo').textContent = r.nome;
    document.body.classList.remove('menu-aberto');
    $('#conteudo').innerHTML = r.f(arg, arg2);
    $('#conteudo').scrollTop = 0;
  }

  // ================== PAINEL ==================
  function vPainel() {
    const hoje = U.hoje(), em7 = U.addDias(hoje, 7), em30 = U.addDias(hoje, 30), em45 = U.addDias(hoje, 45);
    const abertas = db.demandas.filter((d) => ABERTAS.includes(d.status));
    const atrasadas = abertas.filter((d) => d.prazoPublicacao && d.prazoPublicacao < hoje);
    const semana = db.posts.filter((p) => p.data >= hoje && p.data <= em7 && p.status !== 'Cancelado').sort((a, b) => (a.data + (a.hora || '')).localeCompare(b.data + (b.hora || '')));
    const semDivulgacao = db.eventos.filter((e) => e.divulgar && e.data >= hoje && e.data <= em45 && !postsDoEvento(e.id).length && !temDemanda(e.id)).sort((a, b) => a.data.localeCompare(b.data));
    const ano = +hoje.slice(0, 4);
    const proxDatas = [...datasAno(ano), ...datasAno(ano + 1)].filter((d) => !d.mensal && d.inicio >= hoje && d.inicio <= em30);
    const campMes = datasAno(ano).filter((d) => d.mensal && d.inicio.slice(0, 7) === hoje.slice(0, 7));
    const mesPassado = U.mesAnterior(hoje.slice(0, 7));
    const semMetricas = !leitor && !db.metricas.some((m) => m.mes === mesPassado);
    const atrasoPub = db.posts.filter((p) => p.data < hoje && ['Ideia', 'Em produção', 'Pronto', 'Agendado'].includes(p.status));
    const alertasAgenda = db.eventos.filter((e) => e.alerta);
    const temas = db.temas.filter((t) => t.mes === +hoje.slice(5, 7) && t.ano === ano);

    const atencao = leitor ? '' : `          ${semMetricas ? `<li><a href="#metricas/${mesPassado}">Registrar as métricas de ${U.nomeMes(mesPassado)}</a></li>` : ''}
          ${atrasoPub.map((p) => `<li><button class="link" data-acao="editar-post" data-id="${p.id}">Post de ${U.fmt(p.data)} ainda está como "${esc(p.status)}": ${esc(p.titulo)}</button></li>`).join('')}
          ${atrasadas.map((d) => `<li><a href="#demandas/${d.id}">Demanda vencida: ${esc(d.titulo)} (prazo ${U.fmt(d.prazoPublicacao)})</a></li>`).join('')}
          ${abertas.filter((d) => pendenciasInfo(d).length).map((d) => `<li><a href="#demandas/${d.id}">Faltam informações em "${esc(d.titulo)}": ${pendenciasInfo(d).map((f) => esc(f.l.split(':')[0].toLowerCase())).join(', ')}</a></li>`).join('')}
          ${alertasAgenda.length ? `<li><a href="#programacao">${alertasAgenda.length} itens da agenda com data a conferir</a></li>` : ''}
          ${Store.copiasAntigas().length > +(localStorage.getItem('ipjc.copias.conferidas') || 0) ? `<li><button class="link" data-acao="recuperar-copias">Este aparelho guardou uma cópia de antes da troca de senha: confira se falta algo</button></li>` : ''}
        `;
    const rotSemana = agendaRotinas('0000-01-01', em7).filter((o) => !o.feita || o.d >= hoje);
    const kpi = (n, l, href, cls = '') => `<a class="kpi ${cls}" href="${href}"><strong>${n}</strong><span>${l}</span></a>`;
    return `
      ${temas.map((t) => `<div class="faixa-tema">${esc(t.tema)}</div>`).join('')}
      <div class="kpis">
        ${kpi(abertas.length, 'demandas abertas', '#demandas')}
        ${kpi(atrasadas.length, 'demandas com prazo vencido', '#demandas', atrasadas.length ? 'alerta' : '')}
        ${kpi(semana.length, 'posts nos próximos 7 dias', '#calendario')}
        ${kpi(semDivulgacao.length, 'eventos sem divulgação (45 dias)', '#programacao', semDivulgacao.length ? 'atencao' : '')}
      </div>
      ${rotSemana.length ? `<section class="cartao"><h3>Rotinas <small class="mudo">atrasadas e desta semana</small> <a class="link-peq" href="#rotinas">ver todas</a></h3><ul class="lista">${rotSemana.map(linhaOcorrencia).join('')}</ul></section>` : ''}
      <section class="cartao"><h3>Próximos 7 dias</h3>${semana.length ? `<ul class="lista">${semana.map(itemPost).join('')}</ul>` : '<p class="mudo">Nenhum post planejado para esta semana.</p>'}</section>
      <div class="grade-2">
        <section class="cartao"><h3>Eventos para divulgar</h3>${semDivulgacao.length ? `<ul class="lista">${semDivulgacao.slice(0, 10).map((e) => `<li class="item"><span class="data">${U.fmt(e.data)} <small>${U.diaSemana(e.data)}</small></span><span class="txt">${esc(e.titulo)}<small>${esc(e.ministerio)}</small></span>${leitor ? '' : `<button class="btn peq" data-acao="post-de-evento" data-id="${e.id}">Planejar post</button>`}</li>`).join('')}</ul>${semDivulgacao.length > 10 ? `<p><a href="#programacao">Ver todos (${semDivulgacao.length})</a></p>` : ''}` : '<p class="mudo">Todos os eventos dos próximos 45 dias já têm post ou demanda.</p>'}</section>
        <section class="cartao"><h3>Datas dos próximos 30 dias</h3>
          ${campMes.length ? `<div class="campanhas">${campMes.map((c) => `<span class="camp" style="--c:${c.cor || '#C49A3C'}">${esc(c.nome)}</span>`).join('')}</div>` : ''}
          ${proxDatas.length ? `<ul class="lista">${proxDatas.map((d) => `<li class="item"><span class="data">${U.fmt(d.inicio)} <small>${U.diaSemana(d.inicio)}</small></span><span class="txt">${esc(d.nome)}<small>${DATAS.CATEGORIAS[d.cat]?.nome || ''}</small></span>${leitor ? '' : `<button class="btn peq" data-acao="post-de-data" data-id="${d.id}" data-data="${d.inicio}">Planejar post</button>`}</li>`).join('')}</ul>` : '<p class="mudo">Nenhuma data nos próximos 30 dias.</p>'}
        </section>
      </div>
      ${!/<li/.test(atencao) ? '' : `<section class="cartao atencao-cartao"><h3>Lembretes</h3><ul class="lista pend">${atencao}</ul></section>`}`;
  }
  function itemPost(p) {
    return `<li class="item"><span class="data">${U.fmt(p.data)} <small>${U.diaSemana(p.data)}${p.hora ? ' ' + esc(p.hora) : ''}</small></span>
      <span class="txt"><button class="link" data-acao="editar-post" data-id="${p.id}">${esc(p.titulo || '(sem título)')}</button><small>${esc((p.redes || []).join(', '))}${p.formato ? ' · ' + esc(p.formato) : ''}</small></span>${UI.chip(p.status, UI.statusClasse(p.status))}</li>`;
  }

  // ================== CALENDÁRIO ==================
  function vCalendario(arg) {
    if (arg && /^\d{4}-\d{2}$/.test(arg)) estado.mes = arg;
    const ym = estado.mes, [a, m] = ym.split('-').map(Number);
    const c = estado.camadas;
    const prim = new Date(a, m - 1, 1), dias = new Date(a, m, 0).getDate(), ini = prim.getDay();
    const campanhas = c.campanha ? datasAno(a).filter((d) => d.mensal && d.inicio.slice(0, 7) === ym) : [];
    const tema = db.temas.find((t) => t.ano === a && t.mes === m);
    const camadas = [['posts', 'Posts'], ['entregas', 'Prazos de demandas'], ['eventos', 'Programação'], ['rotina', 'Programação semanal'], ['rotinas', 'Rotinas'], ['ipb', 'IPB'], ['crista', 'Cristãs'], ['civil', 'Civis'], ['igreja', 'IPJC'], ['campanha', 'Campanhas']];
    const conteudoDia = (iso) => {
      const itens = [];
      for (const d of datasNoDia(iso)) if (c[d.cat]) itens.push(`<div class="ev data-c cat-${d.cat}" title="${esc(d.nome)}">${esc(d.nome)}</div>`);
      if (c.eventos || c.rotina) for (const e of eventosNoDia(iso, c.rotina)) { if (e.tipo === 'rotina' && !c.rotina) continue; if (e.tipo !== 'rotina' && !c.eventos) continue; itens.push(`<div class="ev evt tipo-${e.tipo}" title="${esc(e.titulo)}">${e.hora ? `<b>${esc(e.hora)}</b> ` : ''}${esc(e.titulo.replace(/^\d{1,2}h\d{0,2}( às ?\d{1,2}h\d{0,2})? – /, ''))}</div>`); }
      if (c.entregas) for (const d of db.demandas.filter((d) => d.prazoPublicacao === iso && ABERTAS.includes(d.status) && (ehFisico(d.tipo) || !db.posts.some((p) => p.demandaId === d.id)))) itens.push(`<a class="ev entrega" href="#demandas/${d.id}" title="Prazo: ${esc(d.titulo)}">Prazo: ${esc(d.titulo)}<small>${esc(TIPOS[d.tipo]?.nome.split(' (')[0] || '')}</small></a>`);
      if (c.rotinas) for (const { r, d } of rotinasNoDia(iso)) itens.push(`<a class="ev rot ${r.feitos?.[d] ? 'feita' : d < U.hoje() ? 'atrasada' : ''}" href="#rotinas" title="Rotina: ${esc(r.titulo)}${r.para ? ' (para ' + esc(r.para) + ')' : ''}">${r.feitos?.[d] ? '✓ ' : '↻ '}${esc(r.titulo)}</a>`);
      if (c.posts) for (const p of db.posts.filter((p) => p.data === iso)) itens.push(`<button class="ev post ${UI.statusClasse(p.status)}" data-acao="editar-post" data-id="${p.id}" title="${esc(p.status)}: ${esc(p.titulo)}">${esc(p.titulo || '(sem título)')}<small>${esc((p.redes || []).map((r) => r.slice(0, 2)).join(' '))} · ${esc(p.status)}</small></button>`);
      return itens.join('');
    };
    let corpo = '';
    if (estado.vistaCal === 'grade') {
      let cel = '';
      for (let i = 0; i < ini; i++) cel += '<div class="dia fora"></div>';
      for (let d = 1; d <= dias; d++) {
        const iso = `${ym}-${String(d).padStart(2, '0')}`;
        cel += `<div class="dia${iso === U.hoje() ? ' hoje' : ''}" data-acao="abrir-dia" data-data="${iso}"><span class="num">${d}</span>${conteudoDia(iso)}</div>`;
      }
      corpo = `<div class="cal"><div class="cal-sem">${['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((s) => `<div>${s}</div>`).join('')}</div><div class="cal-grade">${cel}</div></div>`;
    } else {
      let linhas = '';
      for (let d = 1; d <= dias; d++) {
        const iso = `${ym}-${String(d).padStart(2, '0')}`, html = conteudoDia(iso);
        if (html) linhas += `<div class="cal-lista-dia${iso === U.hoje() ? ' hoje' : ''}"><div class="cl-data" data-acao="abrir-dia" data-data="${iso}"><strong>${d}</strong><span>${U.diaSemana(iso)}</span></div><div class="cl-itens">${html}</div></div>`;
      }
      corpo = `<div class="cal-lista">${linhas || '<p class="mudo">Nada neste mês com os filtros atuais.</p>'}</div>`;
    }
    const posts = db.posts.filter((p) => p.data?.startsWith(ym));
    const porStatus = STATUS_POST.map((s) => [s, posts.filter((p) => p.status === s).length]).filter(([, n]) => n);
    return `
      <div class="barra">
        <div class="nav-mes"><button class="btn" data-acao="mes" data-ir="${U.mesAnterior(ym)}" aria-label="Mês anterior">‹</button><h2>${U.nomeMesCap(ym)}</h2><button class="btn" data-acao="mes" data-ir="${U.mesSeguinte(ym)}" aria-label="Próximo mês">›</button><button class="btn" data-acao="mes" data-ir="${U.hoje().slice(0, 7)}">Hoje</button></div>
        <div class="seg"><button class="${estado.vistaCal === 'grade' ? 'on' : ''}" data-acao="vista-cal" data-v="grade">Grade</button><button class="${estado.vistaCal === 'lista' ? 'on' : ''}" data-acao="vista-cal" data-v="lista">Lista</button></div>
      </div>
      <div class="camadas">${camadas.map(([k, l]) => `<label class="tog cam-${k}"><input type="checkbox" data-camada="${k}"${c[k] ? ' checked' : ''}> ${l}</label>`).join('')}</div>
      ${tema ? `<div class="faixa-tema">${esc(tema.tema)}</div>` : ''}
      ${campanhas.length ? `<div class="campanhas">${campanhas.map((x) => `<span class="camp" style="--c:${x.cor || '#C49A3C'}" title="${esc(x.ideia || '')}">${esc(x.nome)}</span>`).join('')}</div>` : ''}
      ${corpo}
      <p class="resumo-mes">${posts.length} posts no mês${porStatus.length ? ': ' + porStatus.map(([s, n]) => `${n} ${s.toLowerCase()}`).join(' · ') : ''}. ${leitor ? '' : `<button class="link" data-acao="exportar-mes" data-mes="${ym}">Exportar planejamento do mês (CSV)</button>`}</p>`;
  }

  function abrirDia(iso) {
    const datas = datasNoDia(iso), evs = eventosNoDia(iso, true), posts = db.posts.filter((p) => p.data === iso);
    UI.modal({
      titulo: U.fmt(iso, { longo: true }),
      corpo: `
        ${datas.length ? `<h4>Datas</h4><ul class="lista">${datas.map((d) => `<li class="item"><span class="txt">${esc(d.nome)}<small>${esc(d.ideia || DATAS.CATEGORIAS[d.cat]?.nome || '')}</small></span><button class="btn peq" data-acao="post-de-data" data-id="${d.id}" data-data="${iso}">Post</button></li>`).join('')}</ul>` : ''}
        ${evs.length ? `<h4>Programação</h4><ul class="lista">${evs.map((e) => `<li class="item"><span class="txt">${e.hora ? `<b>${esc(e.hora)}</b> ` : ''}${esc(e.titulo)}<small>${esc(e.ministerio)}${e.alerta ? ' · ⚠ ' + esc(e.alerta) : ''}</small></span>${e.tipo !== 'rotina' ? `<button class="btn peq" data-acao="post-de-evento" data-id="${e.id}">Post</button>` : ''}</li>`).join('')}</ul>` : ''}
        <h4>Posts</h4>${posts.length ? `<ul class="lista">${posts.map(itemPost).join('')}</ul>` : '<p class="mudo">Nenhum post neste dia.</p>'}`,
      rodape: `<button class="btn" data-acao="novo-evento" data-data="${iso}">+ Programação</button><button class="btn prim" data-acao="novo-post" data-data="${iso}">+ Post neste dia</button>`,
    });
  }

  // ================== POST (modal) ==================
  function editarPost(id, pre = {}) {
    const p = id ? db.posts.find((x) => x.id === id) : { id: '', status: 'Ideia', redes: ['Instagram', 'Facebook'], metricas: {}, ...pre };
    if (!p) return;
    const eventosProx = db.eventos.filter((e) => e.tipo !== 'rotina' && (!p.data || Math.abs(U.difDias(p.data, e.data)) <= 60 || e.id === p.eventoId)).sort((a, b) => a.data.localeCompare(b.data));
    const campos = [
      { k: 'titulo', l: 'Título / tema do post', obrig: true, classe: 'larg' },
      { k: 'data', l: 'Data', t: 'date' }, { k: 'hora', l: 'Horário', t: 'time' },
      { k: 'status', l: 'Status', t: 'select', opcoes: STATUS_POST, vazio: false },
      { k: 'formato', l: 'Formato', t: 'select', opcoes: db.config.formatos },
      { k: 'qtdStories', l: 'Quantos stories?', t: 'number', classe: 'so-stories', ph: 'Ex.: 15', ajuda: 'No dia de culto, todos os stories ficam neste registro. Informe quantos foram.' },
      { k: 'linha', l: 'Linha editorial', t: 'select', opcoes: db.config.linhas },
      { k: 'redes', l: 'Redes', t: 'multi', opcoes: db.config.redes, classe: 'larg' },
      { k: 'demandaId', l: 'Demanda de origem', t: 'select', opcoes: db.demandas.filter((d) => d.status !== 'Cancelada' || d.id === p.demandaId).map((d) => ({ v: d.id, l: d.titulo })) },
      { k: 'eventoId', l: 'Evento da agenda', t: 'select', opcoes: eventosProx.map((e) => ({ v: e.id, l: `${U.fmt(e.data)} – ${e.titulo.slice(0, 60)}` })) },
      { k: 'legenda', l: 'Legenda', t: 'area', rows: 7, classe: 'larg legenda' },
      { k: 'link', l: 'Link(s) da publicação', classe: 'larg', ph: 'Cole o link do post publicado' },
      { k: 'notas', l: 'Notas internas', t: 'area', rows: 2, classe: 'larg' },
    ];
    const met = CAMPOS_POST_MET.map((f) => UI.campo({ ...f, t: 'number' }, p.metricas?.[f.k])).join('');
    UI.modal({
      titulo: id ? 'Editar post' : 'Novo post', largura: 'larga',
      corpo: `<form id="form-post" class="form-grade${p.formato === 'Stories' ? ' eh-stories' : ''}" data-id="${esc(p.id)}" data-datacom="${esc(p.dataComemorativa || '')}">
        ${campos.map((f) => UI.campo(f, p[f.k]) + (f.k === 'legenda' ? `<div class="larg revisor" id="rev-legenda">${legendaInfo(p.legenda)}</div>` : '')).join('')}
        <details class="larg"${p.status === 'Publicado' ? ' open' : ''}><summary>Resultados deste post</summary>
          ${p.metricasRede && Object.keys(p.metricasRede).length ? `<p class="mudo nota" style="margin:.6rem 0 0">Somados dos arquivos importados: ${Object.entries(p.metricasRede).map(([r, m]) => `<b>${esc(r)}</b> (alcance ${U.num(m.alcance)}, importado em ${U.fmt(m.importadoEm)})`).join(' · ')}. Se importar de novo, estes números são atualizados.</p>` : '<p class="mudo nota" style="margin:.6rem 0 0">Preencha à mão ou importe o CSV do Meta em Métricas: o portal casa o post pelo link, pela legenda ou pela data.</p>'}
          <div class="form-grade tres">${met}</div></details>
      </form>`,
      rodape: `${id ? `<button class="btn perigo" data-acao="excluir-post" data-id="${p.id}">Excluir</button><button class="btn" data-acao="duplicar-post" data-id="${p.id}">Duplicar</button>` : ''}<span class="espaco"></span><button class="btn" data-acao="copiar-legenda">Copiar legenda</button><button class="btn prim" data-acao="salvar-post">Salvar</button>`,
    });
  }
  function legendaInfo(t) { t = t || ''; return `<div class="rev-cab"><span>${t.length} / 2.200 caracteres</span></div>${t ? avisosHTML(revisarTexto(t)) : ''}`; }
  function salvarPost() {
    const f = $('#form-post');
    const campos = ['titulo', 'data', 'hora', 'status', 'formato', 'linha', 'demandaId', 'eventoId', 'legenda', 'link', 'notas'].map((k) => ({ k })).concat([{ k: 'redes', t: 'multi' }, { k: 'qtdStories', t: 'number' }]);
    const o = UI.lerForm(f, campos);
    if (o.formato !== 'Stories') o.qtdStories = '';
    if (!o.titulo) { UI.toast('Dê um título ao post.'); return; }
    o.metricas = UI.lerForm(f, CAMPOS_POST_MET.map((x) => ({ ...x, t: 'number' })));
    let p = db.posts.find((x) => x.id === f.dataset.id);
    if (!p) { p = { id: U.id(), criadoEm: new Date().toISOString(), dataComemorativa: f.dataset.datacom || '' }; db.posts.push(p); }
    const eraPublicado = p.status === 'Publicado';
    Object.assign(p, o);
    if (p.status === 'Publicado' && !eraPublicado) p.publicadoEm = new Date().toISOString();
    // ao publicar, conclui a demanda se todos os posts dela estiverem publicados
    if (p.demandaId) {
      const d = db.demandas.find((x) => x.id === p.demandaId);
      if (d && ABERTAS.includes(d.status)) {
        const ps = db.posts.filter((x) => x.demandaId === d.id && x.status !== 'Cancelado');
        if (ps.length && ps.every((x) => x.status === 'Publicado')) { const ult = ps.map((x) => x.data).filter(Boolean).sort().pop(); d.status = 'Concluída'; d.concluidaEm = ult && ult <= U.hoje() ? ult + 'T12:00:00' : new Date().toISOString(); UI.toast('Demanda marcada como concluída.'); }
        else if (d.status === 'Nova') d.status = 'Em produção';
      }
    }
    salvar(`Post: ${p.titulo}`);
    UI.fechar(); render();
  }

  // ================== PROGRAMAÇÃO ==================
  function vProgramacao() {
    const f = estado.filtros.prog || (estado.filtros.prog = { mes: '', min: '', rotina: false, busca: '', soAlerta: false });
    const meses = [...new Set(db.eventos.map((e) => e.data.slice(0, 7)))].sort();
    const mins = [...new Set(db.eventos.map((e) => e.ministerio).filter(Boolean))].sort();
    const hoje = U.hoje();
    const lista = db.eventos.filter((e) => (f.rotina || e.tipo !== 'rotina') && (!f.mes || e.data.startsWith(f.mes)) && (!f.min || e.ministerio === f.min) && (!f.soAlerta || e.alerta) && (!f.busca || e.titulo.toLowerCase().includes(f.busca.toLowerCase())))
      .sort((a, b) => (a.data + (a.hora || '')).localeCompare(b.data + (b.hora || '')));
    const porMes = {};
    lista.forEach((e) => (porMes[e.data.slice(0, 7)] = porMes[e.data.slice(0, 7)] || []).push(e));
    return `
      <div class="barra filtros" data-filtro="prog">
        <select data-f="mes"><option value="">Todos os meses</option>${meses.map((m) => `<option value="${m}"${f.mes === m ? ' selected' : ''}>${U.nomeMes(m)}</option>`).join('')}</select>
        <select data-f="min"><option value="">Todos os ministérios</option>${mins.map((m) => `<option${f.min === m ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select>
        <input type="search" data-f="busca" placeholder="Buscar…" value="${esc(f.busca)}">
        <label class="tog"><input type="checkbox" data-f="rotina"${f.rotina ? ' checked' : ''}> Mostrar rotina semanal</label>
        <label class="tog"><input type="checkbox" data-f="soAlerta"${f.soAlerta ? ' checked' : ''}> Só datas a conferir</label>
        <span class="espaco"></span>${leitor ? '' : '<button class="btn" data-acao="importar-agenda">Importar agenda</button><button class="btn prim" data-acao="novo-evento">+ Programação</button>'}
      </div>
      ${Object.keys(porMes).length ? Object.entries(porMes).map(([mes, evs]) => `
        <section class="cartao"><h3>${U.nomeMesCap(mes)}${db.temas.find((t) => `${t.ano}-${String(t.mes).padStart(2, '0')}` === mes) ? ` <small class="tema-mini">${esc(db.temas.find((t) => `${t.ano}-${String(t.mes).padStart(2, '0')}` === mes).tema)}</small>` : ''}</h3>
        <table class="tabela"><thead><tr><th>Data</th><th>Hora</th><th>Programação</th><th>Ministério</th><th>Divulgação</th>${leitor ? '' : '<th></th>'}</tr></thead><tbody>
        ${evs.map((e) => { const ps = postsDoEvento(e.id), dm = db.demandas.find((d) => d.eventoId === e.id && d.status !== 'Cancelada'), dmLeitor = leitor && !dm && temDemanda(e.id); return `<tr class="${e.data < hoje ? 'passado' : ''} tipo-${e.tipo}">
          <td class="nw">${U.fmt(e.data)}${e.fim ? ' a ' + U.fmt(e.fim) : ''} <small>${U.diaSemana(e.data)}</small></td><td>${esc(e.hora)}</td>
          <td>${esc(e.titulo)}${e.alerta ? `<div class="alerta-txt">⚠ ${esc(e.alerta)}</div>` : ''}${e.tipo === 'feriado' ? ' ' + UI.chip('feriado', 'cinza') : ''}${e.tipo === 'particular' ? ' ' + UI.chip('particular', 'cinza') : ''}</td>
          <td>${esc(e.ministerio)}</td>
          <td>${ps.length ? ps.map((p) => `<button class="link" data-acao="editar-post" data-id="${p.id}">${UI.chip(p.status, UI.statusClasse(p.status))}</button>`).join(' ') : dm ? `<a href="#demandas/${dm.id}">${UI.chip('demanda: ' + dm.status, 'cinza')}</a>` : dmLeitor ? UI.chip('demanda concluída', 'cinza') : e.tipo === 'evento' && !leitor ? `<button class="btn peq" data-acao="post-de-evento" data-id="${e.id}">Planejar post</button>` : ''}</td>
          ${leitor ? '' : `<td class="nw"><button class="icone" data-acao="editar-evento" data-id="${e.id}" aria-label="Editar">✎</button></td>`}</tr>`; }).join('')}
        </tbody></table></section>`).join('') : '<p class="mudo">Nenhuma programação com esses filtros.</p>'}`;
  }
  function editarEvento(id, pre = {}) {
    const e = id ? db.eventos.find((x) => x.id === id) : { tipo: 'evento', divulgar: true, ...pre };
    const campos = [
      { k: 'titulo', l: 'Programação', obrig: true, classe: 'larg' },
      { k: 'data', l: 'Data', t: 'date', obrig: true }, { k: 'fim', l: 'Termina em', t: 'date' }, { k: 'hora', l: 'Horário', ph: '19h30' },
      { k: 'ministerio', l: 'Ministério', t: 'select', opcoes: [...new Set(['Igreja (geral)', ...db.config.ministerios, ...db.eventos.map((x) => x.ministerio).filter(Boolean)])] },
      { k: 'tipo', l: 'Tipo', t: 'select', vazio: false, opcoes: [{ v: 'evento', l: 'Evento especial' }, { v: 'rotina', l: 'Rotina semanal' }, { v: 'feriado', l: 'Feriado' }, { v: 'particular', l: 'Particular (casamento etc.)' }, { v: 'aviso', l: 'Aviso' }] },
      { k: 'divulgar', l: 'Precisa de divulgação nas redes', t: 'bool', classe: 'larg' },
      { k: 'obs', l: 'Observações', t: 'area', rows: 2, classe: 'larg' },
    ];
    UI.modal({
      titulo: id ? 'Editar programação' : 'Nova programação',
      corpo: `<form id="form-evento" class="form-grade" data-id="${esc(id || '')}">${campos.map((f) => UI.campo(f, e[f.k])).join('')}
        ${e.alerta ? `<div class="larg alerta-txt">⚠ ${esc(e.alerta)} <label class="check"><input type="checkbox" name="resolver" value="1"> Já conferi, remover aviso</label></div>` : ''}</form>`,
      rodape: `${id ? `<button class="btn perigo" data-acao="excluir-evento" data-id="${id}">Excluir</button>` : ''}<span class="espaco"></span><button class="btn prim" data-acao="salvar-evento">Salvar</button>`,
    });
    UI._camposEvento = campos;
  }

  // ================== DEMANDAS ==================
  function vDemandas(id, sub) {
    if (id === 'nova' && !leitor) return formDemanda(null);
    if (id && sub === 'confirmacao' && !leitor) { const d = db.demandas.find((x) => x.id === id); if (d) return confirmacaoDemanda(d); }
    if (id) { const d = db.demandas.find((x) => x.id === id); return d ? (leitor ? detalheLeitor(d) : detalheDemanda(d)) : '<p>Demanda não encontrada ou já concluída.</p>'; }
    const f = estado.filtros.dem || (estado.filtros.dem = { status: 'abertas', min: '', busca: '' });
    const hoje = U.hoje();
    const lista = db.demandas.filter((d) => (f.status === 'abertas' ? ABERTAS.includes(d.status) : !f.status || d.status === f.status) && (!f.min || d.ministerio === f.min) && (!f.busca || JSON.stringify(d).toLowerCase().includes(f.busca.toLowerCase())))
      .sort((a, b) => (a.prazoPublicacao || '9').localeCompare(b.prazoPublicacao || '9'));
    return `
      <div class="barra filtros" data-filtro="dem">
        <select data-f="status"><option value="abertas"${f.status === 'abertas' ? ' selected' : ''}>Abertas</option><option value=""${!f.status ? ' selected' : ''}>Todas</option>${STATUS_DEM.map((s) => `<option${f.status === s ? ' selected' : ''}>${s}</option>`).join('')}</select>
        <select data-f="min"><option value="">Todos os ministérios</option>${db.config.ministerios.map((m) => `<option${f.min === m ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select>
        <input type="search" data-f="busca" placeholder="Buscar…" value="${esc(f.busca)}">
        <span class="espaco"></span>${leitor ? '' : '<button class="btn" data-acao="briefing-whats">Formulário para WhatsApp</button><button class="btn" data-acao="producao-avulsa">Registrar algo já feito</button><a class="btn prim" href="#demandas/nova">+ Nova demanda</a>'}
      </div>
      ${lista.length ? `<div class="cards">${lista.map((d) => {
        const falta = pendenciasInfo(d), venc = d.prazoPublicacao && d.prazoPublicacao < hoje && ABERTAS.includes(d.status);
        const dias = d.prazoPublicacao ? U.difDias(hoje, d.prazoPublicacao) : null;
        return `<a class="card-dem ${venc ? 'vencida' : ''}" href="#demandas/${d.id}">
          <div class="cd-topo">${UI.chip(d.status, UI.statusClasse(d.status))}<span class="tipo">${esc(TIPOS[d.tipo]?.nome || d.tipo)}</span></div>
          <strong>${esc(d.titulo)}</strong>
          <span class="mudo">${esc(nomeMin(d))} · solicitado por ${esc(d.solicitante)}</span>
          <span class="cd-prazo">${d.prazoPublicacao ? `${rotuloPrazo(d)} ${U.fmt(d.prazoPublicacao)} ${ABERTAS.includes(d.status) ? `(${dias < 0 ? `${-dias} dias atrasada` : dias === 0 ? 'hoje' : `em ${dias} dias`})` : ''}` : 'Sem prazo'}</span>
          ${falta.length && ABERTAS.includes(d.status) ? `<span class="falta">Faltam ${falta.length} informações</span>` : ''}
          ${foraDoPrazo(d) ? '<span class="falta">Solicitada fora do prazo mínimo</span>' : ''}
          ${(d.links || []).length ? `<span class="cd-links">↗ ${d.links.length} ${d.links.length > 1 ? 'links' : 'link'}</span>` : ''}
        </a>`; }).join('')}</div>` : '<p class="mudo">Nenhuma demanda aqui. Use "+ Nova demanda" quando chegar uma solicitação.</p>'}`;
  }

  function formDemanda(d, pre = {}) {
    const tipo = d?.tipo || pre.tipo || 'evento';
    const v = d ? { ...d, solicitadoEm: pedidoEm(d) } : { status: 'Nova', tipo, redes: ['Instagram', 'Facebook'], criadoEm: new Date().toISOString(), solicitadoEm: U.hoje(), ministerio: '', ...padraoBoletim(), ...pre };
    return `
      <form id="form-dem" class="cartao form-dem" data-id="${esc(d?.id || '')}" data-evento="${esc(v.eventoId || '')}">
        <div id="campos-dem">${camposDemHTML(tipo, v, !!d)}</div>
        <div class="acoes-form">${d ? `<a class="btn" href="#demandas/${d.id}">Cancelar</a>` : '<a class="btn" href="#demandas">Cancelar</a>'}<button class="btn prim" type="button" data-acao="salvar-demanda">Salvar demanda</button></div>
      </form>`;
  }
  function camposDemHTML(tipo, v, editando = !!$('#form-dem')?.dataset.id) {
    v = { certModelo: '', finalidade: '', ...v };
    const campos = camposDoTipo(tipo, v), campo = (f) => (f.t === 'pessoas' ? pessoasHTML(f, v) : UI.campo({ ...f, classe: f.larg || ['area', 'multi'].includes(f.t) ? 'larg' : '' }, v[f.k]));
    const extra = { pedido: `<div class="campo larg-meia"><label for="f_tipo">Tipo de demanda <span class="obrig">*</span></label>
          <select id="f_tipo" name="tipo" data-acao-change="tipo-dem">${tiposAtivos(tipo).map(([k, t]) => `<option value="${k}"${k === tipo ? ' selected' : ''}>${esc(t.nome)}</option>`).join('')}</select>
          <small>Os campos mudam conforme o tipo. Os marcados com * são o mínimo para começar.</small></div>
          ${editando ? UI.campo({ k: 'status', l: 'Situação', t: 'select', vazio: false, opcoes: STATUS_DEM }, v.status) : ''}` };
    return GRUPOS_DEM.map(([g, nome], i) => {
      const fs = campos.filter((f) => f.g === g); if (!fs.length && !extra[g]) return '';
      const html = g === 'pedido' ? campo(fs[0]) + extra.pedido + fs.slice(1).map(campo).join('') : fs.map(campo).join('');
      return `<fieldset class="grupo-dem"><legend><span>${i + 1}</span>${nome}</legend><div class="form-grade grade-dem">${html}</div></fieldset>`;
    }).join('');
  }
  // Lista de pessoas dos certificados (uma linha por certificado)
  function pessoasHTML(f, v) {
    const infantil = v.certModelo === 'Batismo infantil', comGenero = !certOutro(v) || !v.certModelo;
    const lista = v.pessoas?.length ? v.pessoas : [{}];
    const linha = (p, i) => `<div class="pessoa">
      <span class="pessoa-n">${i + 1}</span>
      <input name="pes_nome" value="${esc(p.nome || '')}" placeholder="${infantil ? 'Nome completo da criança' : 'Nome completo'}" aria-label="Nome completo">
      ${comGenero ? `<select name="pes_gen" aria-label="Gênero"><option value="">Gênero…</option>${(infantil ? [['Masculino', 'Menino'], ['Feminino', 'Menina']] : [['Masculino', 'Masculino'], ['Feminino', 'Feminino']]).map(([val, rot]) => `<option value="${val}"${p.genero === val ? ' selected' : ''}>${rot}</option>`).join('')}</select>` : ''}
      ${infantil ? `<input name="pes_pai" value="${esc(p.pai || '')}" placeholder="Nome completo do pai" aria-label="Pai"><input name="pes_mae" value="${esc(p.mae || '')}" placeholder="Nome completo da mãe" aria-label="Mãe">` : ''}
      <button type="button" class="icone" data-acao="rem-pessoa" data-i="${i}" aria-label="Remover">×</button></div>`;
    const n = (v.pessoas || []).filter((p) => p.nome).length;
    return `<div class="campo larg pessoas-campo"><label>${esc(f.l)}${f.obrig ? ' <span class="obrig">*</span>' : ''}</label>
      <div class="pessoas ${infantil ? 'infantil' : ''} ${comGenero ? '' : 'sem-genero'}">${lista.map(linha).join('')}</div>
      <div class="pessoas-pe"><button type="button" class="btn peq" data-acao="add-pessoa">+ ${infantil ? 'Outra criança' : 'Outra pessoa'}</button><small>${n ? `${n} ${n > 1 ? 'certificados' : 'certificado'}.` : 'Um certificado por linha.'}${comGenero ? ' O gênero ajusta o texto (recebido / recebida).' : ''}</small></div></div>`;
  }
  function lerPessoas(f) {
    const fd = new FormData(f), nomes = fd.getAll('pes_nome'), gen = fd.getAll('pes_gen'), pai = fd.getAll('pes_pai'), mae = fd.getAll('pes_mae');
    return nomes.map((nome, i) => ({ nome: nome.trim(), genero: gen[i] || '', pai: (pai[i] || '').trim(), mae: (mae[i] || '').trim() }))
      .map((p) => Object.fromEntries(Object.entries(p).filter(([, x]) => x)));
  }
  // Lê tudo o que está no formulário da demanda (só os campos visíveis).
  function lerDem(f) {
    const o = UI.lerForm(f, CAMPOS_DEM.filter((x) => x.t !== 'pessoas').map((x) => ({ ...x, opcoes: x.opcoes ? opc(x) : undefined })).filter((x) => f.querySelector(`[name="${x.k}"]`)));
    if (f.querySelector('[name=pes_nome]')) o.pessoas = lerPessoas(f);
    if (f.status) o.status = f.status.value;
    o.tipo = f.tipo.value;
    return o;
  }
  function redesenharDem(muda = (v) => v) {
    const f = $('#form-dem'), v = muda({ ...padraoBoletim(), ...lerDem(f) });
    $('#campos-dem').innerHTML = camposDemHTML(v.tipo, v);
  }
  function salvarDemanda() {
    const f = $('#form-dem'), tipo = f.tipo.value;
    const o = lerDem(f);
    if (o.pessoas) o.pessoas = o.pessoas.filter((p) => p.nome);
    if (!f.status) delete o.status;
    if (!o.titulo && o.tipo === 'boletim' && o.edicao) o.titulo = 'Boletim de ' + U.nomeMes(o.edicao);
    if (!o.titulo) { UI.toast('Dê um título à demanda.'); return; }
    let d = db.demandas.find((x) => x.id === f.dataset.id);
    if (!d) { d = { id: U.id(), criadoEm: new Date().toISOString(), check: {}, eventoId: f.dataset.evento || '' }; db.demandas.push(d); o.status = o.status || 'Nova'; }
    if (!o.status) delete o.status;
    if (o.status === 'Concluída' && d.status !== 'Concluída') d.concluidaEm = new Date().toISOString();
    Object.assign(d, o);
    if (d.status === 'Nova' && pendenciasInfo(d).length) d.status = 'Aguardando informações';
    if (d.status === 'Aguardando informações' && !pendenciasInfo(d).length) d.status = 'Nova';
    salvar(`Demanda: ${d.titulo}`);
    location.hash = '#demandas/' + d.id;
  }
  // ===== Boletim mensal =====
  const ministeriosBoletim = () => db.config.ministerios.filter((m) => !['Outros', 'Igreja (geral)'].includes(m));
  const ST_AVISO = ['Pendente', 'Recebido', 'Sem avisos'];
  const padraoBoletim = () => ({ ministeriosAvisos: ministeriosBoletim(), edicao: U.mesSeguinte(U.hoje().slice(0, 7)), devocional: 'Aguardando' });
  const mesSeguinteDe = (ym) => U.mesSeguinte(ym);
  function agendaBoletim(ym) {
    return db.eventos.filter((e) => e.tipo !== 'rotina' && e.tipo !== 'particular' && e.data.startsWith(ym)).sort((a, b) => (a.data + (a.hora || '')).localeCompare(b.data + (b.hora || '')));
  }
  const textoAgenda = (ym) => agendaBoletim(ym).map((e) => `${U.fmt(e.data)}${e.fim ? ' a ' + U.fmt(e.fim) : ''} (${U.diaSemana(e.data)})${e.hora ? ' – ' + e.hora : ''} – ${e.titulo}${e.ministerio && e.ministerio !== 'Igreja (geral)' ? ` (${e.ministerio})` : ''}`).join('\n');
  const textoPedirAviso = (d, min) => `Olá! A paz do Senhor! Estou montando o *boletim de ${d.edicao ? U.nomeMes(d.edicao).replace(/ de \d{4}/, '') : 'mês'}* da IPJC.${min ? ` Tem algum aviso de *${min}* para entrar?` : ' Algum ministério tem aviso para entrar?'} Se tiver, me manda${d.prazoAvisos ? ` até *${U.fmt(d.prazoAvisos)}*` : ''} com data, horário, local e o texto do aviso. Se não tiver, me avisa também, por favor. Obrigada!`;
  function boletimHTML(d, editavel = !leitor) {
    const mins = d.ministeriosAvisos?.length ? d.ministeriosAvisos : [], av = d.avisos || {};
    const st = (m) => av[m]?.status || 'Pendente', respondidos = mins.filter((m) => st(m) !== 'Pendente').length;
    const agenda = d.edicao ? agendaBoletim(d.edicao) : [];
    return `<section class="cartao boletim">
      <div class="bol-topo"><h3>Boletim de ${d.edicao ? esc(U.nomeMes(d.edicao)) : '(escolha o mês em Editar)'}</h3>
        <div class="bol-dev ${d.devocional === 'Recebido' ? 'ok' : ''}">Devocional do pastor: <b>${esc(d.devocional || 'Aguardando')}</b>${editavel ? ` <button class="btn peq" data-acao="devocional-recebido" data-id="${d.id}">${d.devocional === 'Recebido' ? 'Desmarcar' : 'Marcar como recebido'}</button>` : ''}</div></div>
      <div class="grade-2 bol-grade">
        <div><h4>Avisos dos ministérios <small class="mudo">${respondidos} de ${mins.length} responderam${d.prazoAvisos ? ` · prazo ${U.fmt(d.prazoAvisos)}` : ''}</small></h4>
          ${mins.length ? `<div class="progresso"><span style="width:${Math.round(respondidos / mins.length * 100)}%"></span></div>
          <ul class="avisos-lista">${mins.map((m, i) => `<li class="av-${st(m) === 'Recebido' ? 'ok' : st(m) === 'Sem avisos' ? 'sem' : 'pend'}">
            <div class="av-nome"><b>${esc(m)}</b>${av[m]?.texto ? `<small>${esc(av[m].texto)}</small>` : ''}</div>
            ${editavel ? `<select data-acao-change="aviso-dem" data-id="${d.id}" data-i="${i}" aria-label="Situação do aviso de ${esc(m)}">${ST_AVISO.map((x) => `<option${st(m) === x ? ' selected' : ''}>${x}</option>`).join('')}</select>
              <button class="icone" data-acao="aviso-texto" data-id="${d.id}" data-i="${i}" title="Anotar o aviso" aria-label="Anotar o aviso">✎</button>
              <button class="icone" data-acao="copiar" data-texto="${esc(textoPedirAviso(d, m))}" title="Copiar mensagem pedindo o aviso" aria-label="Copiar mensagem pedindo o aviso">⧉</button>` : UI.chip(st(m), st(m) === 'Recebido' ? 's-publicado' : st(m) === 'Sem avisos' ? 'cinza' : 'alerta')}</li>`).join('')}</ul>
          ${editavel ? `<button class="btn peq" data-acao="copiar" data-texto="${esc(textoPedirAviso(d, ''))}">Copiar mensagem para os grupos de líderes</button>` : ''}` : '<p class="mudo">Escolha em Editar de quais ministérios cobrar avisos.</p>'}</div>
        <div><h4>Agenda do mês <small class="mudo">da Programação da igreja</small></h4>
          ${d.edicao ? (agenda.length ? `<ul class="lista agenda-bol">${agenda.map((e) => `<li class="item"><span class="data">${U.fmt(e.data)} <small>${U.diaSemana(e.data)}${e.hora ? ' ' + esc(e.hora) : ''}</small></span><span class="txt">${esc(e.titulo)}<small>${esc(e.ministerio || '')}</small></span></li>`).join('')}</ul>
            <button class="btn peq" data-acao="copiar" data-texto="${esc(textoAgenda(d.edicao))}">Copiar agenda em texto</button>` : '<p class="mudo">Nada na programação deste mês.</p>') : '<p class="mudo">Escolha o mês do boletim em Editar.</p>'}</div>
      </div>
      ${editavel && d.edicao && !db.demandas.some((x) => x.tipo === 'boletim' && x.edicao === mesSeguinteDe(d.edicao)) ? `<p class="bol-prox"><button class="btn" data-acao="proximo-boletim" data-id="${d.id}">Criar o boletim de ${esc(U.nomeMes(mesSeguinteDe(d.edicao)))}</button></p>` : ''}
    </section>`;
  }

  // ===== Links do que foi entregue (formulário, pasta no Drive, PDFs…) =====
  const SUGESTOES_LINK = {
    formulario: ['Link do formulário', 'Planilha de respostas'], certificado: ['Certificados em PDF (Drive)'], impresso: ['Arquivo final para a gráfica (Drive)', 'Arte (Drive)'],
    lembranca: ['Arte da tag ou cartão (Drive)'], video: ['Vídeo final (Drive)', 'Vídeo publicado'], cobertura: ['Fotos (Drive)', 'Post da cobertura'],
    apresentacao: ['Slides (Drive)'], campanha: ['Pasta da campanha (Drive)'],
  };
  const sugestoesLink = (tipo) => [...(SUGESTOES_LINK[tipo] || []), 'Arte final (Drive)', 'Pasta no Drive', 'Post publicado', 'Outro'].filter((x, i, l) => l.indexOf(x) === i);
  const urlValida = (u) => /^https?:\/\/\S+\.\S+/.test(u);
  const normUrl = (u) => { u = String(u || '').trim(); return u && !/^https?:\/\//i.test(u) && /^[\w-]+(\.[\w-]+)+/.test(u) ? 'https://' + u : u; };
  const curtaUrl = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').slice(0, 48) + (u.replace(/^https?:\/\/(www\.)?/, '').length > 48 ? '…' : '');
  function linksHTML(d, editavel = !leitor) {
    const ls = d.links || [];
    return `${ls.length ? `<ul class="links-entrega">${ls.map((l) => `<li><span class="le-ic" aria-hidden="true">↗</span><div><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.rotulo || 'Link')}</a><small>${esc(curtaUrl(l.url))}</small></div>
      ${editavel ? `<button class="icone" data-acao="copiar" data-texto="${esc(l.url)}" title="Copiar link" aria-label="Copiar link">⧉</button><button class="icone" data-acao="remover-link" data-id="${d.id}" data-l="${l.id}" title="Remover" aria-label="Remover link">×</button>` : `<button class="icone" data-acao="copiar" data-texto="${esc(l.url)}" title="Copiar link" aria-label="Copiar link">⧉</button>`}</li>`).join('')}</ul>` : `<p class="mudo">${editavel ? 'Nenhum link ainda. Guarde aqui o que foi entregue: o link do formulário, a pasta no Drive, os PDFs…' : 'Nenhum link ainda.'}</p>`}
      ${editavel ? formLinkHTML(d, 'link-novo') : ''}`;
  }
  function formLinkHTML(d, pref) {
    return `<div class="form-link" data-pref="${pref}"><datalist id="${pref}-sug">${sugestoesLink(d.tipo).map((x) => `<option value="${esc(x)}">`).join('')}</datalist>
      <input id="${pref}-rot" list="${pref}-sug" placeholder="O que é (ex.: ${esc(sugestoesLink(d.tipo)[0])})" aria-label="Nome do link">
      <input id="${pref}-url" type="url" inputmode="url" placeholder="Cole o link (https://…)" aria-label="Endereço do link">
      ${pref === 'link-novo' ? `<button class="btn peq" data-acao="adicionar-link" data-id="${d.id}">Adicionar link</button>` : ''}</div>`;
  }
  // Lê o link digitado; devolve null se vazio, false se inválido
  function lerLink(pref, d) {
    const url = normUrl($(`#${pref}-url`)?.value), rot = ($(`#${pref}-rot`)?.value || '').trim();
    if (!url) return null;
    if (!urlValida(url)) { UI.toast('Esse link não parece válido. Cole o endereço completo (https://…).'); return false; }
    return { id: U.id(), rotulo: rot || sugestoesLink(d.tipo)[0], url, em: new Date().toISOString() };
  }
  function perguntarEntrega(id) {
    const d = db.demandas.find((x) => x.id === id), atual = d.status === 'Concluída' && d.concluidaEm ? d.concluidaEm.slice(0, 10) : U.hoje();
    UI.modal({ titulo: d.status === 'Concluída' ? 'Alterar data de entrega' : (ehFisico(d.tipo) || vaiRedes(d) === 'Não' ? 'Marcar como entregue' : 'Marcar como concluída'),
      corpo: `<p><b>${esc(d.titulo)}</b></p><div class="campo"><label for="data-entrega">Entregue em</label><input type="date" id="data-entrega" value="${atual}" max="${U.hoje()}"><small>Se fez em outro dia e só marcou agora, escolha o dia real.</small></div>
        ${d.status === 'Concluída' ? '' : `<div class="campo entrega-link"><label>Link do que foi entregue <small class="mudo">(opcional)</small></label>${(d.links || []).length ? `<small>Já ${d.links.length > 1 ? `há ${d.links.length} links` : 'há 1 link'} nesta demanda: ${d.links.map((l) => esc(l.rotulo)).join(', ')}.</small>` : ''}${formLinkHTML(d, 'link-entrega')}<small>Ex.: o link do formulário, a pasta no Drive com a arte, os PDFs dos certificados. Dá para adicionar mais links depois, na página da demanda.</small></div>`}`,
      rodape: `<span class="espaco"></span><button class="btn prim" data-acao="confirmar-entrega" data-id="${d.id}">Confirmar</button>` });
  }
  // ================== CONFIRMAÇÃO DA SOLICITAÇÃO (para mandar a quem solicitou) ==================
  const FORA_CONFIRMACAO = ['titulo', 'solicitante', 'contato', 'solicitadoEm', 'ministerio', 'ministerioOutro', 'objetivo', 'prazoPublicacao', 'devocional', 'prazoAvisos', 'ministeriosAvisos'];
  function dadosConfirmacao(d) {
    const entregue = d.status === 'Concluída';
    const cab = [['Demanda', d.titulo], ['Tipo', nomeTipoCurto(d.tipo)], ['Ministério / sociedade', nomeMin(d)], ['Quem solicitou', d.solicitante], ['Contato', d.contato],
      ['Solicitado em', d.avulsa ? '' : U.fmt(pedidoEm(d), { ano: true })], [rotuloPrazo(d), d.prazoPublicacao ? U.fmt(d.prazoPublicacao, { ano: true }) : ''],
      ['Situação', entregue ? `Entregue em ${U.fmt(d.concluidaEm, { ano: true })}` : d.status === 'Nova' ? 'Recebida' : d.status]].filter(([, v]) => v);
    const det = camposDoTipo(d.tipo, d).filter((f) => !FORA_CONFIRMACAO.includes(f.k)).map((f) => [f.l, d[f.k] == null ? '' : valorCampo(f, d[f.k], d)]).filter(([, v]) => v !== '' && v != null && String(v).trim());
    return { entregue, cab, det, links: (d.links || []).filter((l) => l && l.url) };
  }
  function confirmacaoDemanda(d) {
    const { entregue, cab, det, links } = dadosConfirmacao(d);
    const linhas = (l) => `<table class="tabela compacta conf-tab"><tbody>${l.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('')}</tbody></table>`;
    return `
      <div class="barra nao-imprime"><a class="btn" href="#demandas/${d.id}">‹ Voltar à demanda</a><span class="espaco"></span>
        <button class="btn" data-acao="copiar-confirmacao" data-id="${d.id}">Copiar para WhatsApp</button><button class="btn prim" data-acao="imprimir">Imprimir / salvar PDF</button></div>
      <p class="mudo nao-imprime nota">Resumo do que foi solicitado, para mandar a quem solicitou como confirmação. O checklist de produção não entra, e o contato não vai no texto do WhatsApp.</p>
      <div class="folha" id="relatorio">
        ${cabRel(entregue ? 'Solicitação entregue' : 'Confirmação de solicitação', `Comunicação IPJC · ${U.fmt(U.hoje(), { ano: true })}`)}
        <section><h2>Solicitação</h2>${linhas(cab)}</section>
        ${d.objetivo ? `<section><h2>Descrição</h2><p class="pre">${esc(d.objetivo)}</p></section>` : ''}
        ${det.length ? `<section><h2>Detalhes informados</h2>${linhas(det)}</section>` : ''}
        ${entregue || links.length ? `<section><h2>${entregue ? 'Entrega' : 'Links'}</h2>${entregue ? `<p>Entregue em <b>${U.fmt(d.concluidaEm, { ano: true })}</b>.</p>` : ''}${links.length ? `<ul>${links.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.rotulo || 'Link')}</a> <small class="mudo conf-url">${esc(l.url)}</small></li>`).join('')}</ul>` : ''}</section>` : ''}
        <p class="mudo nota">Se alguma informação estiver diferente do combinado, avise a Comunicação. Novas solicitações devem chegar com pelo menos ${db.config.prazoMinimoDias} dias de antecedência.</p>
      </div>`;
  }
  function textoConfirmacao(d) {
    const { entregue, cab, det, links } = dadosConfirmacao(d);
    const pal = (d.solicitante || '').trim().split(/\s+/).filter(Boolean);
    const nome = /^(pr|pra|rev|revda?|presb|di[aá]c|irm[aã]o?|dr|dra|sr|sra|miss)\.?$/i.test(pal[0] || '') ? pal.slice(0, 2).join(' ') : pal[0] || '';
    const L = [`*${entregue ? 'Solicitação entregue' : 'Confirmação de solicitação'} · Comunicação IPJC*`, '',
      entregue ? `Olá${nome ? ', ' + nome : ''}! Sua solicitação foi entregue. Segue o resumo:` : `Olá${nome ? ', ' + nome : ''}! Recebemos sua solicitação. Confira se está tudo certo:`, ''];
    cab.filter(([k]) => k !== 'Contato').forEach(([k, v]) => L.push(`*${k}:* ${v}`));
    if (d.objetivo) L.push('', '*Descrição:*', d.objetivo.trim());
    if (det.length) { L.push('', '*Detalhes:*'); det.forEach(([k, v]) => L.push(String(v).includes('\n') ? `• ${k}:\n${v}` : `• ${k}: ${v}`)); }
    if (links.length) { L.push('', entregue ? '*Links da entrega:*' : '*Links:*'); links.forEach((l) => L.push(`• ${l.rotulo || 'Link'}: ${l.url}`)); }
    L.push('', entregue ? 'Qualquer ajuste, é só me avisar.' : 'Se algo estiver diferente do combinado, é só me avisar.');
    return L.join('\n');
  }
  function detalheDemanda(d) {
    const t = TIPOS[d.tipo] || TIPOS.arte, falta = pendenciasInfo(d);
    const campos = camposDoTipo(d.tipo, d).filter((f) => !['titulo', 'ministerioOutro', 'ministeriosAvisos'].includes(f.k));
    const posts = db.posts.filter((p) => p.demandaId === d.id);
    const prod = checklistProducao(d.tipo, d), fisico = ehFisico(d.tipo);
    const feitos = prod.filter((i) => d.check?.[i]).length;
    const ev = d.eventoId && db.eventos.find((e) => e.id === d.eventoId);
    return `
      <div class="barra"><a class="btn" href="#demandas">‹ Demandas</a><span class="espaco"></span>
        <a class="btn" href="#demandas/${d.id}/confirmacao">Confirmação da solicitação</a>
        <button class="btn" data-acao="cobrar-info" data-id="${d.id}">${falta.length ? 'Pedir o que falta (WhatsApp)' : 'Copiar resumo'}</button>
        <button class="btn perigo" data-acao="excluir-demanda" data-id="${d.id}">Excluir</button><button class="btn" data-acao="editar-demanda" data-id="${d.id}">Editar</button>
        ${fisico || vaiRedes(d) === 'Não' ? `<button class="btn" data-acao="post-de-demanda" data-id="${d.id}">+ Post de divulgação</button>` : `<button class="btn${ABERTAS.includes(d.status) ? '' : ' prim'}" data-acao="post-de-demanda" data-id="${d.id}">+ Post para esta demanda</button>`}
        ${ABERTAS.includes(d.status) ? `<button class="btn prim" data-acao="concluir-demanda" data-id="${d.id}">${fisico || vaiRedes(d) === 'Não' ? 'Marcar como entregue' : 'Marcar como concluída'}</button>` : `<button class="btn" data-acao="data-entrega" data-id="${d.id}">Entregue em ${U.fmt(d.concluidaEm, { ano: true })}: alterar</button><button class="btn" data-acao="reabrir-demanda" data-id="${d.id}">Reabrir</button>`}</div>
      ${d.tipo === 'boletim' ? boletimHTML(d) : ''}
      <div class="grade-2 larga-esq">
        <section class="cartao">
          <div class="cd-topo">${UI.chip(d.status, UI.statusClasse(d.status))}<span class="tipo">${esc(t.nome)}</span>${foraDoPrazo(d) ? UI.chip(`solicitada com menos de ${db.config.prazoMinimoDias} dias`, 'alerta') : ''}</div>
          <h2>${esc(d.titulo)}</h2>
          <p class="mudo">${esc(nomeMin(d))} · pedido por ${esc(d.solicitante)}${d.contato ? ' (' + esc(d.contato) + ')' : ''} em ${U.fmt(pedidoEm(d), { ano: true })}</p>
          ${ev ? `<p>Evento da agenda: <strong>${U.fmt(ev.data)}</strong> – ${esc(ev.titulo)}</p>` : ''}
          <dl class="briefing">${campos.map((f) => { const v = d[f.k]; const vazio = Array.isArray(v) ? !v.length : !v; return `<dt>${esc(f.l)}${f.obrig ? ' *' : ''}</dt><dd class="${vazio && f.obrig ? 'falta' : vazio ? 'mudo' : ''}">${vazio ? (f.obrig ? 'falta' : '—') : valorHTML(f, v, d)}</dd>`; }).join('')}</dl>
        </section>
        <div>
          <section class="cartao cartao-links"><h3>Links da entrega</h3>${linksHTML(d)}</section>
          <section class="cartao"><h3>O que preciso saber ${falta.length ? `<small class="falta">${falta.length} pendente${falta.length > 1 ? 's' : ''}</small>` : '<small class="ok-txt">completo</small>'}</h3>
            <ul class="checklist auto">${camposDoTipo(d.tipo, d).filter((f) => f.obrig).map((f) => `<li class="${falta.includes(f) || falta.some((x) => x.k === f.k) ? '' : 'feito'}">${esc(f.l)}</li>`).join('')}</ul></section>
          <section class="cartao"><h3>Produção <small>${feitos}/${prod.length}</small></h3>
            <div class="progresso"><span style="width:${(feitos / prod.length) * 100}%"></span></div>
            <ul class="checklist">${prod.map((i) => `<li><label class="check"><input type="checkbox" data-acao-change="check-dem" data-id="${d.id}" data-item="${esc(i)}"${d.check?.[i] ? ' checked' : ''}> ${esc(i)}</label></li>`).join('')}</ul></section>
          <section class="cartao"><h3>${fisico ? 'Divulgação nas redes (opcional)' : 'Posts desta demanda'}</h3>${posts.length ? `<ul class="lista">${posts.map(itemPost).join('')}</ul>` : `<p class="mudo">${fisico ? 'Nenhum post vinculado. Se este material também for divulgado nas redes, crie um post de divulgação.' : 'Nenhum post ainda.'}</p>`}</section>
        </div>
      </div>`;
  }
  function textoWhats(tipo, d = null) {
    const campos = camposDoTipo(tipo, d || {}).filter((f) => !['solicitante', 'ministerioOutro', 'titulo', 'contato'].includes(f.k));
    const lista = (d ? pendenciasInfo(d) : campos);
    const prazo = db.config.prazoMinimoDias;
    if (d && !lista.length) {
      return `*${d.titulo}*\n${campos.filter((f) => d[f.k] && (!Array.isArray(d[f.k]) || d[f.k].length)).map((f) => `• ${f.l.split(':')[0]}: ${f.t === 'pessoas' ? '\n' : ''}${valorCampo(f, d[f.k], d)}`).join('\n')}`;
    }
    const fis = ehFisico(tipo);
    return `${d ? `Olá! Para preparar ${fis ? '' : 'a divulgação de '}*${d.titulo}*, ainda preciso de:` : `Olá! Para preparar ${fis ? 'este material' : 'a divulgação nas redes da IPJC'}, preciso destas informações (${TIPOS[tipo].nome.toLowerCase()}):`}\n\n${lista.map((f, i) => `${i + 1}. ${f.l}${f.whats ? ` (${f.whats})` : ''}${f.obrig && !d ? ' *' : ''}${f.t === 'multi' ? ` (${f.opcoes.join(' / ')})` : ''}${f.t === 'select' && f.k !== 'ministerio' ? ` (${f.opcoes.join(' / ')})` : ''}`).join('\n')}\n\n${d ? '' : '* obrigatório\n'}Os pedidos precisam chegar com pelo menos ${prazo} dias de antecedência${ehFisico(tipo) ? ' da data em que o material precisa estar pronto (impressos podem precisar de mais tempo por causa da gráfica)' : ' da data de entrega'}. Obrigada!`;
  }

  // ================== ROTINAS ==================
  // Tarefas que se repetem (ex.: toda segunda, enviar a lista de inscritos ao responsável) até uma data final.
  const FREQ_ROT = [{ v: 'semanal', l: 'Toda semana' }, { v: 'quinzenal', l: 'A cada 15 dias' }, { v: 'mensal', l: 'Todo mês' }, { v: 'util', l: 'Todo dia útil' }];
  const DIAS_SEM = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const rotinas = () => db.rotinas || [];
  function ocorrencias(r, ate = '9999-12-31') {
    const fim = r.fim && r.fim < ate ? r.fim : ate, out = [];
    let d = r.inicio; if (!d) return out;
    if (r.freq === 'mensal') {
      let [a, m] = d.split('-').map(Number);
      for (let i = 0; i < 240; i++) {
        const x = `${a}-${String(m).padStart(2, '0')}-${String(Math.min(+r.diaMes || 1, new Date(a, m, 0).getDate())).padStart(2, '0')}`;
        if (x > fim) break; if (x >= r.inicio) out.push(x);
        if (++m > 12) { m = 1; a++; }
      }
      return out;
    }
    if (r.freq === 'util') { for (; d <= fim && out.length < 1500; d = U.addDias(d, 1)) { const w = new Date(d + 'T12:00:00').getDay(); if (w > 0 && w < 6) out.push(d); } return out; }
    const alvo = +(r.diaSemana ?? 1); for (let i = 0; i < 7 && new Date(d + 'T12:00:00').getDay() !== alvo; i++) d = U.addDias(d, 1);
    for (const passo = r.freq === 'quinzenal' ? 14 : 7; d <= fim && out.length < 1500; d = U.addDias(d, passo)) out.push(d);
    return out;
  }
  const rotinasNoDia = (iso) => rotinas().filter((r) => !r.pausada && ocorrencias(r, iso).includes(iso)).map((r) => ({ r, d: iso }));
  const descRotina = (r) => {
    const dia = DIAS_SEM[+(r.diaSemana ?? 1)], toda = [0, 6].includes(+(r.diaSemana ?? 1)) ? 'Todo' : 'Toda';
    const base = r.freq === 'semanal' ? `${toda} ${dia}` : r.freq === 'quinzenal' ? `A cada 15 dias, ${[0, 6].includes(+r.diaSemana) ? 'no' : 'na'} ${dia}` : r.freq === 'mensal' ? `Todo dia ${r.diaMes || 1} do mês` : 'Todo dia útil';
    return `${base}${r.fim ? `, até ${U.fmt(r.fim, { ano: true })}` : ''}`;
  };
  // Ocorrências de todas as rotinas entre duas datas (com a situação de cada uma)
  function agendaRotinas(de, ate) {
    const hoje = U.hoje();
    return rotinas().filter((r) => !r.pausada).flatMap((r) => ocorrencias(r, ate).filter((d) => d >= de).map((d) => ({ r, d, feita: !!r.feitos?.[d], atrasada: !r.feitos?.[d] && d < hoje })))
      .sort((a, b) => a.d.localeCompare(b.d) || a.r.titulo.localeCompare(b.r.titulo));
  }
  function linhaOcorrencia({ r, d, feita, atrasada }) {
    const hoje = U.hoje();
    return `<li class="item rot-item ${feita ? 'feita' : ''} ${atrasada ? 'atrasada' : ''}">
      <span class="data">${U.fmt(d)} <small>${d === hoje ? 'hoje' : U.diaSemana(d)}</small></span>
      <span class="txt">${esc(r.titulo)}<small>${r.para ? `Para ${esc(r.para)}${r.contato ? ' · ' + esc(r.contato) : ''}` : esc(descRotina(r))}</small></span>
      ${leitor ? UI.chip(feita ? 'feito' : atrasada ? 'atrasado' : d === hoje ? 'hoje' : 'a fazer', feita ? 's-publicado' : atrasada ? 'alerta' : 'cinza')
        : `<button class="btn peq ${feita || d > hoje ? '' : 'prim'}" data-acao="rotina-feito" data-id="${r.id}" data-d="${d}">${feita ? '✓ Feito' : 'Marcar como feito'}</button>`}</li>`;
  }
  function vRotinas() {
    const hoje = U.hoje(), todas = rotinas();
    const pendentes = agendaRotinas('0000-01-01', hoje).filter((o) => !o.feita);
    const proximas = agendaRotinas(U.addDias(hoje, 1), U.addDias(hoje, 14));
    const ativas = todas.filter((r) => !r.fim || r.fim >= hoje), encerradas = todas.filter((r) => r.fim && r.fim < hoje);
    const cartao = (r) => {
      const semFim = !r.fim, todas = ocorrencias(r, semFim ? U.addDias(hoje, 42) : undefined), oc = semFim ? todas.slice(-24) : todas, base = semFim ? todas.filter((d) => d <= hoje) : oc, feitas = base.filter((d) => r.feitos?.[d]).length, atrasadas = base.filter((d) => d < hoje && !r.feitos?.[d]).length;
      const prox = oc.find((d) => d >= hoje && !r.feitos?.[d]);
      return `<article class="cartao rot-cartao ${r.pausada ? 'pausada' : ''}">
        <header><div><h3>${esc(r.titulo)}</h3><p class="mudo">${esc(descRotina(r))}${r.pausada ? ' · pausada' : ''}</p></div>
          ${leitor ? '' : `<div class="rot-acoes"><button class="btn peq" data-acao="editar-rotina" data-id="${r.id}">Editar</button></div>`}</header>
        ${r.para ? `<p><b>Para:</b> ${esc(r.para)}${r.contato ? ` <span class="mudo">· ${esc(r.contato)}</span>` : ''}</p>` : ''}
        ${r.obs ? `<p class="pre mudo">${esc(r.obs)}</p>` : ''}
        <div class="rot-prog"><div class="progresso"><span style="width:${base.length ? Math.round(feitas / base.length * 100) : 0}%"></span></div><small>${feitas} de ${base.length} feitas${semFim ? ' até hoje' : ''}${atrasadas ? ` · <b class="alerta-txt">${atrasadas} ${atrasadas > 1 ? 'atrasadas' : 'atrasada'}</b>` : ''}${prox ? ` · próxima: ${U.fmt(prox)} (${U.diaSemana(prox)})` : ''}</small></div>
        <div class="rot-datas">${oc.slice(0, 120).map((d) => { const f = !!r.feitos?.[d], atr = !f && d < hoje; const cls = `rot-d ${f ? 'feita' : atr ? 'atrasada' : d === hoje ? 'hoje' : ''}`, tit = `${U.fmt(d, { ano: true })}: ${f ? 'feito' : atr ? 'atrasado' : 'a fazer'}`;
          return leitor ? `<span class="${cls}" title="${tit}">${U.fmt(d)}</span>` : `<button class="${cls}" data-acao="rotina-feito" data-id="${r.id}" data-d="${d}" title="${tit}">${f ? '✓ ' : ''}${U.fmt(d)}</button>`; }).join('')}${oc.length > 120 ? '<span class="mudo">…</span>' : ''}</div>
      </article>`;
    };
    return `
      <div class="barra"><p class="mudo" style="margin:0">Tarefas que se repetem até uma data: envios, conferências, relatórios.</p><span class="espaco"></span>${leitor ? '' : '<button class="btn prim" data-acao="nova-rotina">+ Nova rotina</button>'}</div>
      ${todas.length ? `<div class="grade-2">
        <section class="cartao"><h3>Para fazer agora</h3>${pendentes.length ? `<ul class="lista">${pendentes.map(linhaOcorrencia).join('')}</ul>` : '<p class="mudo">Nada pendente. Tudo em dia.</p>'}</section>
        <section class="cartao"><h3>Próximos 14 dias</h3>${proximas.length ? `<ul class="lista">${proximas.map(linhaOcorrencia).join('')}</ul>` : '<p class="mudo">Nada nos próximos 14 dias.</p>'}</section>
      </div>
      <h2 class="sec-titulo">Rotinas ativas</h2>${ativas.length ? `<div class="rot-grade">${ativas.map(cartao).join('')}</div>` : '<p class="mudo">Nenhuma rotina ativa.</p>'}
      ${encerradas.length ? `<details class="rot-encerradas"><summary>Encerradas (${encerradas.length})</summary><div class="rot-grade">${encerradas.map(cartao).join('')}</div></details>` : ''}`
      : `<section class="cartao vazio"><p>Nenhuma rotina ainda.</p><p class="mudo">Exemplo: <i>toda segunda-feira, até 26/02/2027, enviar a lista de inscritos do acampamento dos homens para o irmão Alan Guimarães</i>.</p>${leitor ? '' : '<button class="btn prim" data-acao="nova-rotina">+ Criar a primeira rotina</button>'}</section>`}`;
  }
  // ================== LINKS ÚTEIS ==================
  const CATS_LINK = ['Drive e pastas', 'Formulários', 'Planilhas', 'Canva e design', 'Redes sociais', 'Igreja', 'Outros'];
  const linksUteis = () => db.linksUteis || [];
  const hostDe = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
  function vLinks() {
    const todos = linksUteis();
    const cats = [...new Set([...CATS_LINK, ...todos.map((l) => l.categoria || 'Outros')])].filter((c) => todos.some((l) => (l.categoria || 'Outros') === c));
    const item = (l) => `<li class="lu-item">
        <a class="lu-link" href="${esc(l.url)}" target="_blank" rel="noopener"><b>${esc(l.nome)}</b><small>${esc(hostDe(l.url))}</small></a>
        ${l.nota ? `<p class="mudo lu-nota">${esc(l.nota)}</p>` : ''}
        <div class="lu-acoes"><button class="btn peq" data-acao="copiar" data-texto="${esc(l.url)}">Copiar link</button>${leitor ? '' : `<button class="icone" data-acao="editar-link-util" data-id="${l.id}" aria-label="Editar ${esc(l.nome)}">✎</button>`}</div></li>`;
    return `
      <div class="barra"><p class="mudo" style="margin:0">Os links que você usa sempre, num lugar só. Tocar no nome abre em outra aba.</p><span class="espaco"></span>${leitor ? '' : '<button class="btn prim" data-acao="novo-link-util">+ Novo link</button>'}</div>
      ${todos.length ? `<div class="lu-grade">${cats.map((c) => `<section class="cartao"><h3>${esc(c)}</h3><ul class="lu-lista">${todos.filter((l) => (l.categoria || 'Outros') === c).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).map(item).join('')}</ul></section>`).join('')}</div>`
      : `<section class="cartao vazio"><p>Nenhum link ainda.</p>${leitor ? '' : '<p class="mudo">Exemplos: pasta do Drive da comunicação, planilha de inscrições, Canva da igreja, formulário de solicitações.</p><button class="btn prim" data-acao="novo-link-util">+ Adicionar o primeiro link</button>'}</section>`}`;
  }
  function editarLinkUtil(id) {
    const l = id ? linksUteis().find((x) => x.id === id) : { categoria: '' };
    const cats = [...new Set([...CATS_LINK, ...linksUteis().map((x) => x.categoria).filter(Boolean)])];
    UI.modal({ titulo: id ? 'Editar link' : 'Novo link',
      corpo: `<form id="form-link-util" class="form-grade" data-id="${esc(id || '')}">
        ${UI.campo({ k: 'nome', l: 'Nome', obrig: true, ph: 'Ex.: Pasta da comunicação no Drive', classe: 'larg' }, l.nome || '')}
        ${UI.campo({ k: 'url', l: 'Link', obrig: true, ph: 'Cole o endereço', classe: 'larg' }, l.url || '')}
        ${UI.campo({ k: 'categoria', l: 'Categoria', lista: 'cats-link', ph: 'Escolha ou escreva uma nova', ajuda: 'Para criar uma categoria nova, é só escrever o nome.' }, l.categoria || '')}
        <datalist id="cats-link">${cats.map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
        ${UI.campo({ k: 'nota', l: 'Observação', ph: 'Ex.: senha com a Letícia; só para inscrições de 2027' }, l.nota || '')}
      </form>`,
      rodape: `${id ? `<button class="btn perigo" data-acao="excluir-link-util" data-id="${id}">Excluir</button>` : ''}<span class="espaco"></span><button class="btn prim" data-acao="salvar-link-util">Salvar</button>` });
  }
  function editarRotina(id) {
    const r = id ? rotinas().find((x) => x.id === id) : { freq: 'semanal', diaSemana: '1', inicio: U.hoje() };
    const campos = [
      { k: 'titulo', l: 'O que fazer', obrig: true, classe: 'larg', ph: 'Ex.: Enviar a lista de inscritos do acampamento dos homens' },
      { k: 'para', l: 'Para quem', ph: 'Ex.: irmão Alan Guimarães' }, { k: 'contato', l: 'Contato', ph: 'WhatsApp ou e-mail' },
      { k: 'freq', l: 'Repete', t: 'select', vazio: false, opcoes: FREQ_ROT },
      { k: 'diaSemana', l: 'Dia da semana', t: 'select', vazio: false, opcoes: DIAS_SEM.map((l, v) => ({ v: String(v), l: l[0].toUpperCase() + l.slice(1) })), classe: 'so-semana' },
      { k: 'diaMes', l: 'Dia do mês', t: 'number', classe: 'so-mes', ph: 'Ex.: 5' },
      { k: 'inicio', l: 'A partir de', t: 'date', obrig: true }, { k: 'fim', l: 'Até', t: 'date', ajuda: 'Deixe em branco se não tiver data para acabar.' },
      { k: 'obs', l: 'Observações', t: 'area', rows: 2, classe: 'larg' },
      { k: 'noRelatorio', l: 'Mostrar no relatório de demandas (Produções fixas, para o Conselho)', t: 'bool', classe: 'larg' },
      { k: 'pausada', l: 'Pausar esta rotina (some do painel e do calendário)', t: 'bool', classe: 'larg' },
    ];
    UI.modal({ titulo: id ? 'Editar rotina' : 'Nova rotina',
      corpo: `<form id="form-rotina" class="form-grade freq-${esc(r.freq)}" data-id="${esc(id || '')}">${campos.map((f) => UI.campo(f, f.t === 'bool' ? !!r[f.k] : r[f.k] == null ? '' : String(r[f.k]))).join('')}</form>`,
      rodape: `${id ? `<button class="btn perigo" data-acao="excluir-rotina" data-id="${id}">Excluir</button>` : ''}<span class="espaco"></span><button class="btn prim" data-acao="salvar-rotina">Salvar</button>` });
    UI._camposRotina = campos;
  }

  // ================== PUBLICAÇÕES ==================
  function vPublicacoes() {
    const f = estado.filtros.pub || (estado.filtros.pub = { status: 'Publicado', mes: '', rede: '', linha: '', busca: '' });
    const meses = [...new Set(db.posts.map((p) => (p.data || '').slice(0, 7)).filter(Boolean))].sort().reverse();
    const lista = db.posts.filter((p) => (!f.status || p.status === f.status) && (!f.mes || (p.data || '').startsWith(f.mes)) && (!f.rede || (p.redes || []).includes(f.rede)) && (!f.linha || p.linha === f.linha)
      && (!f.busca || `${p.titulo} ${p.legenda || ''} ${p.notas || ''}`.toLowerCase().includes(f.busca.toLowerCase()))).sort((a, b) => (b.data || '').localeCompare(a.data || ''));
    return `
      <div class="barra filtros" data-filtro="pub">
        <select data-f="status"><option value="">Todos os status</option>${STATUS_POST.map((s) => `<option${f.status === s ? ' selected' : ''}>${s}</option>`).join('')}</select>
        <select data-f="mes"><option value="">Todos os meses</option>${meses.map((m) => `<option value="${m}"${f.mes === m ? ' selected' : ''}>${U.nomeMes(m)}</option>`).join('')}</select>
        <select data-f="rede"><option value="">Todas as redes</option>${db.config.redes.map((r) => `<option${f.rede === r ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select>
        <select data-f="linha"><option value="">Todas as linhas</option>${db.config.linhas.map((r) => `<option${f.linha === r ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select>
        <input type="search" data-f="busca" placeholder="Buscar nas legendas…" value="${esc(f.busca)}">
        <span class="espaco"></span>${leitor ? '' : '<button class="btn" data-acao="exportar-posts">Exportar CSV</button>'}
      </div>
      <p class="mudo">${lista.length} posts. Use a busca para reaproveitar legendas antigas.</p>
      <div class="pubs">${lista.map((p) => `
        <article class="pub">
          <header><span class="data">${U.fmt(p.data, { ano: true })}</span>${UI.chip(p.status, UI.statusClasse(p.status))}<span class="mudo">${esc((p.redes || []).join(', '))}${p.formato ? ' · ' + esc(p.formato) : ''}${p.linha ? ' · ' + esc(p.linha) : ''}</span></header>
          <h4><button class="link" data-acao="editar-post" data-id="${p.id}">${esc(p.titulo)}</button></h4>
          ${p.legenda ? `<p class="legenda-prev">${esc(p.legenda)}</p>` : '<p class="mudo">Sem legenda registrada.</p>'}
          <footer>${engaj(p) || p.metricas?.alcance ? `<span>Alcance ${U.num(p.metricas?.alcance)} · Interações ${U.num(engaj(p))}</span>` : ''}${linksPub(p)}${p.legenda ? `<button class="link" data-acao="copiar" data-texto="${esc(p.legenda)}">Copiar legenda</button>` : ''}</footer>
        </article>`).join('') || '<p class="mudo">Nada encontrado.</p>'}</div>`;
  }

  const linksPub = (p) => String(p.link || '').split(/[\s,;]+/).filter((u) => /^https?:\/\//.test(u)).map((u, i, l) => `<a href="${esc(u)}" target="_blank" rel="noopener">Abrir post${l.length > 1 ? ' ' + (i + 1) : ''} ↗</a>`).join('');

  // ================== DATAS ==================
  function vDatas(arg) {
    const f = estado.filtros.datas || (estado.filtros.datas = { ano: +U.hoje().slice(0, 4) + (U.hoje().slice(5, 7) === '12' ? 1 : 0), cat: '', ocultas: false });
    if (arg && /^\d{4}$/.test(arg)) f.ano = +arg;
    const hoje = U.hoje(), notas = db.datasNotas || {}, CAT = DATAS.CATEGORIAS;
    const todas = DATAS.doAno(f.ano, db.datasCustom, f.ocultas && !leitor ? [] : db.datasOcultas).filter((d) => !f.cat || d.cat === f.cat);
    const porMes = Array.from({ length: 12 }, () => ({ camp: [], datas: [] }));
    todas.forEach((d) => porMes[+d.inicio.slice(5, 7) - 1][d.mensal ? 'camp' : 'datas'].push(d));
    const cor = (d) => d.cor || CAT[d.cat]?.cor || '#999';
    const planejado = (d) => db.posts.some((p) => p.dataComemorativa === d.id && (p.data || '').startsWith(String(f.ano)));
    const acoes = (d, k, oculta) => (leitor ? '' : `<div class="dl-acoes">
      <button class="btn peq" data-acao="post-de-data" data-id="${d.id}" data-data="${d.inicio}">+ Post</button>
      <button class="btn peq leve" data-acao="nota-data" data-k="${k}">${notas[k] ? 'Editar ideia' : 'Anotar ideia'}</button>
      ${d.cat === 'igreja' ? `<button class="btn peq leve perigo" data-acao="excluir-data" data-id="${d.id}">Excluir</button>` : `<button class="btn peq leve" data-acao="ocultar-data" data-id="${d.id}">${oculta ? 'Mostrar' : 'Ocultar'}</button>`}</div>`);
    const textoIdeia = (d, k) => (notas[k] ? `<p class="dl-ideia sua">${esc(notas[k])}</p>` : d.ideia ? `<p class="dl-ideia">${esc(d.ideia)}</p>` : '');
    const catTag = (d) => `<span class="dl-cat" style="--c:${cor(d)}">${esc(CAT[d.cat]?.nome || '')}</span>`;
    const linha = (d) => {
      const k = `${f.ano}:${d.id}`, oculta = db.datasOcultas.includes(d.id), passou = (d.fim || d.inicio) < hoje;
      const dia = d.fim ? `${d.inicio.slice(8, 10)}–${d.fim.slice(8, 10)}${d.fim.slice(5, 7) !== d.inicio.slice(5, 7) ? '/' + d.fim.slice(5, 7) : ''}` : d.inicio.slice(8, 10);
      return `<li class="dl ${oculta ? 'oculta' : ''} ${passou ? 'passou' : ''}" style="--c:${cor(d)}">
        <div class="dl-dia"><strong>${dia}</strong><small>${U.diaSemana(d.inicio)}${d.fim ? ' a ' + U.diaSemana(d.fim) : ''}</small></div>
        <div class="dl-corpo"><div class="dl-nome">${esc(d.nome)}${planejado(d) ? ' ' + UI.chip('post planejado', 's-publicado') : ''}${oculta ? ' ' + UI.chip('oculta', 'cinza') : ''}</div>${catTag(d)}${textoIdeia(d, k)}</div>
        ${acoes(d, k, oculta)}</li>`;
    };
    const campanha = (d) => {
      const k = `${f.ano}:${d.id}`, oculta = db.datasOcultas.includes(d.id);
      return `<div class="camp-card ${oculta ? 'oculta' : ''}" style="--c:${cor(d)}"><strong>${esc(d.nome)}</strong>${planejado(d) ? ' ' + UI.chip('post planejado', 's-publicado') : ''}${textoIdeia(d, k)}${acoes(d, k, oculta)}</div>`;
    };
    const mesAtual = String(f.ano) === hoje.slice(0, 4) ? +hoje.slice(5, 7) - 1 : -1;
    return `
      <div class="barra filtros datas-barra" data-filtro="datas">
        <div class="nav-ano"><button class="btn" data-acao="ano-datas" data-ano="${f.ano - 1}" aria-label="Ano anterior">‹</button><h2>${f.ano}</h2><button class="btn" data-acao="ano-datas" data-ano="${f.ano + 1}" aria-label="Próximo ano">›</button></div>
        <span class="espaco"></span>
        ${leitor ? '' : `<label class="tog"><input type="checkbox" data-f="ocultas"${f.ocultas ? ' checked' : ''}> Mostrar ocultas</label><button class="btn prim" data-acao="nova-data">+ Data da IPJC</button>`}
      </div>
      <div class="cat-filtro" role="group" aria-label="Filtrar por categoria">
          <button class="cat-chip ${!f.cat ? 'ativo' : ''}" data-acao="cat-datas" data-cat="">Todas</button>
          ${Object.entries(CAT).map(([k, c]) => `<button class="cat-chip ${f.cat === k ? 'ativo' : ''}" data-acao="cat-datas" data-cat="${k}" style="--c:${c.cor}"><span class="pont" style="background:${c.cor}"></span>${c.nome}</button>`).join('')}
        </div>

      <nav class="meses-salto" aria-label="Ir para o mês">${porMes.map((m, i) => { const n = m.camp.length + m.datas.length; return `<button class="${i === mesAtual ? 'atual' : ''}" data-acao="ir-mes-datas" data-m="${i}"${n ? '' : ' disabled'}>${U.MESES[i].slice(0, 3)}<small>${n || ''}</small></button>`; }).join('')}</nav>
      <div class="datas-ano">${porMes.map((m, i) => (m.camp.length || m.datas.length ? `
        <section class="cartao mes-datas ${i === mesAtual ? 'atual' : ''}" id="mes-datas-${i}">
          <header class="md-cab"><h3>${U.MESES[i][0].toUpperCase() + U.MESES[i].slice(1)}</h3><span class="mudo">${m.datas.length ? `${m.datas.length} ${m.datas.length > 1 ? 'datas' : 'data'}` : ''}${m.datas.length && m.camp.length ? ' · ' : ''}${m.camp.length ? `${m.camp.length} ${m.camp.length > 1 ? 'campanhas do mês' : 'campanha do mês'}` : ''}</span></header>
          ${m.camp.length ? `<div class="camp-grade">${m.camp.map(campanha).join('')}</div>` : ''}
          ${m.datas.length ? `<ul class="dl-lista">${m.datas.map(linha).join('')}</ul>` : ''}
        </section>` : '')).join('') || '<p class="mudo">Nenhuma data nessa categoria.</p>'}</div>
      <p class="mudo nota">As datas do calendário da IPB e as móveis (Páscoa e as que dependem dela) são calculadas para qualquer ano. As campanhas mensais não têm calendário oficial único: variam entre fontes.</p>`;
  }

  // ================== MÉTRICAS ==================
  function vMetricas(arg) {
    const mes = arg && /^\d{4}-\d{2}$/.test(arg) ? arg : (estado.mesMet || U.mesAnterior(U.hoje().slice(0, 7)));
    estado.mesMet = mes;
    const notas = db.meses[mes] || {};
    const postsMes = db.posts.filter((p) => (p.data || '').startsWith(mes) && p.status === 'Publicado');
    const ultimos = []; let x = mes; for (let i = 0; i < 12; i++) { ultimos.unshift(x); x = U.mesAnterior(x); }
    const reg = (rede, m) => db.metricas.find((r) => r.mes === m && r.rede === rede) || {};
    return `
      <div class="barra"><div class="nav-mes"><a class="btn" href="#metricas/${U.mesAnterior(mes)}">‹</a><h2>${U.nomeMesCap(mes)}</h2><a class="btn" href="#metricas/${U.mesSeguinte(mes)}">›</a></div>
        <span class="espaco"></span><button class="btn" data-acao="importar-csv">Importar dados das redes</button><a class="btn prim" href="#relatorios">Gerar relatório</a></div>
      ${(() => { const ult = db.config.redes.map((r) => (db.importacoes || []).filter((x) => x.rede === r).pop()).filter(Boolean); return ult.length ? `<p class="mudo nota imp-ultimas">Última importação: ${ult.map((x) => `<b>${esc(x.rede)}</b> ${U.fmt(x.de)} a ${U.fmt(x.ate)} <small>(em ${U.fmt(x.em)})</small>`).join(' · ')}</p>` : ''; })()}
      <form id="form-met" data-mes="${mes}">
        <div class="grade-redes">${REDES_MET().map((rede) => { const r = reg(rede, mes), ant = reg(rede, U.mesAnterior(mes)); return `
          <section class="cartao"><h3>${esc(nomeRede(rede))}</h3><div class="form-grade">
          ${camposMet(rede).map(([k, l]) => { const v = U.pct(r[k], ant[k]); return `<div class="campo"><label>${esc(l)}</label><input type="number" inputmode="decimal" step="any" name="${esc(rede)}::${k}" value="${esc(r[k] ?? '')}">${v != null ? `<small class="${v >= 0 ? 'sobe' : 'desce'}">${v >= 0 ? '▲' : '▼'} ${Math.abs(v).toFixed(1).replace('.', ',')}% vs. mês anterior</small>` : ''}</div>`; }).join('')}
          </div><div class="campo">${rede === 'Google' ? `<label>Principais termos de pesquisa <small class="mudo">(aparece no relatório)</small></label><textarea name="Google::termos" rows="2" placeholder="Ex.: igreja presbiteriana jardim camburi, igreja perto de mim">${esc(r.termos || '')}</textarea></div><div class="campo">` : ''}<label>Observação sobre o ${esc(nomeRede(rede))} <small class="mudo">(aparece no relatório)</small></label><textarea name="${esc(rede)}::obs" rows="2" placeholder="Ex.: nenhum episódio novo publicado no mês.">${esc(r.obs || '')}</textarea></div></section>`; }).join('')}</div>
        ${(() => { const a = analisarMes(mes); const bloco = (t, l, c) => l.length ? `<div class="sug ${c}"><h4>${t}</h4><ul>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''; return `
        <section class="cartao"><h3>Sugestões do portal</h3>
          <p class="mudo nota" style="margin:0 0 .6rem">Leitura automática dos números do mês. Revise antes de usar: o portal não sabe o contexto, como um culto especial ou um feriado.</p>
          ${a.certo.length + a.atencao.length + a.testar.length ? `<div class="grade-3 sugs">${bloco('Deu certo', a.certo, 'ok')}${bloco('Atenção', a.atencao, 'atn')}${bloco('Para testar', a.testar, 'tst')}</div>` : '<p class="mudo">Registre as métricas e os resultados dos posts para ver as sugestões.</p>'}
          <div class="acoes-form"><button class="btn" type="button" data-acao="copiar-claude" data-mes="${mes}">Copiar dados para analisar com o Claude</button><button class="btn" type="button" data-acao="usar-sugestoes" data-mes="${mes}">Usar como rascunho da análise</button></div>
        </section>`; })()}
        <section class="cartao"><h3>Análise do mês</h3><div class="form-grade">
          ${UI.campo({ k: 'funcionou', l: 'O que deu certo', t: 'area', classe: 'larg' }, notas.funcionou)}
          ${UI.campo({ k: 'naoFuncionou', l: 'O que não funcionou', t: 'area', classe: 'larg' }, notas.naoFuncionou)}
          ${UI.campo({ k: 'proximos', l: 'O que vamos testar no próximo mês', t: 'area', classe: 'larg' }, notas.proximos)}
        </div><div class="acoes-form"><button class="btn prim" type="button" data-acao="salvar-metricas">Salvar métricas do mês</button></div></section>
      </form>
      <section class="cartao"><h3>Desempenho dos posts publicados em ${U.nomeMes(mes)}</h3>${tabelaPosts(postsMes)}${resumoPorChave(postsMes)}</section>
      ${publicoHTML() ? `<section class="cartao publico"><h3>Público</h3>${publicoHTML()}<p class="mudo nota">Importe o arquivo de público do Meta (Insights › Público › Exportar) para atualizar.</p></section>` : ''}
      <section class="cartao"><h3>Evolução (12 meses)</h3><div class="graficos">${db.config.redes.map((rede) => UI.barras(ultimos.map((m) => ({ rotulo: U.MESES[+m.slice(5) - 1].slice(0, 3), dica: U.nomeMes(m), valor: reg(rede, m).seguidores })), { titulo: `${rede}: ${rede === 'YouTube' ? 'inscritos' : 'seguidores'}` })).join('')}</div></section>`;
  }
  function tabelaPosts(posts, limite = 0) {
    if (!posts.length) return '<p class="mudo">Nenhum post publicado neste período.</p>';
    const ord = [...posts].sort((a, b) => engaj(b) - engaj(a) || (Number(b.metricas?.alcance) || 0) - (Number(a.metricas?.alcance) || 0));
    const l = limite ? ord.slice(0, limite) : ord;
    return `<table class="tabela"><thead><tr><th>Data</th><th>Post</th><th>Formato</th><th class="n">Alcance</th><th class="n">Interações</th><th class="n">Salv.</th><th class="n">Compart.</th></tr></thead><tbody>
      ${l.map((p) => `<tr><td class="nw">${U.fmt(p.data)}</td><td><button class="link" data-acao="editar-post" data-id="${p.id}">${esc(p.titulo)}</button><small class="mudo"> ${esc((p.redes || []).join(', '))}</small>${(() => { const ls = String(p.link || '').split(/[\s,;]+/).filter((u) => /^https?:\/\//.test(u)); return ls.length ? `<br><small class="links-rel">${ls.map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener">Ver post${ls.length > 1 ? ` (${/facebook|fb\./.test(u) ? 'Facebook' : /instagram/.test(u) ? 'Instagram' : /youtu/.test(u) ? 'YouTube' : 'link'})` : ''}</a>`).join(' · ')}</small>` : ''; })()}</td><td>${esc(p.formato || '')}</td><td class="n">${U.num(p.metricas?.alcance)}</td><td class="n">${U.num(engaj(p))}</td><td class="n">${U.num(p.metricas?.salvamentos)}</td><td class="n">${U.num(p.metricas?.compartilhamentos)}</td></tr>`).join('')}</tbody></table>`;
  }
  function resumoPorChave(posts) {
    if (posts.length < 2) return '';
    const grupo = (k) => { const g = {}; posts.forEach((p) => { const c = p[k] || (k === 'linha' ? '(sem linha editorial)' : '(sem)'); (g[c] = g[c] || []).push(p); }); return Object.entries(g).map(([c, ps]) => ({ c, n: ps.length, media: Math.round(ps.reduce((s, p) => s + engaj(p), 0) / ps.length), alc: Math.round(ps.reduce((s, p) => s + (Number(p.metricas?.alcance) || 0), 0) / ps.length) })).sort((a, b) => b.media - a.media); };
    const tab = (t, k) => { const gs = grupo(k); const melhor = gs.find((g) => !/^\(sem/.test(g.c) && g.media > 0);
      return `<div class="junto"><h4>${t}</h4><table class="tabela tab-melhor"><thead><tr><th></th><th class="n">Posts</th><th class="n">Média alcance</th><th class="n">Média interações</th></tr></thead><tbody>${gs.map((g) => `<tr${g === melhor ? ' class="melhor"' : ''}><td>${esc(g.c)}${g === melhor ? ' <span class="selo-melhor">Melhor resultado</span>' : ''}</td><td class="n">${g.n}</td><td class="n">${U.num(g.alc)}</td><td class="n">${U.num(g.media)}</td></tr>`).join('')}</tbody></table></div>`; };
    return `${tab('Por formato', 'formato')}${tab('Por linha editorial', 'linha')}<p class="mudo nota">"Melhor resultado" é o que teve a maior média de interações por publicação (curtidas, comentários, compartilhamentos e salvamentos).</p>`;
  }
  // ---------- Sugestões automáticas (regras sobre os números do mês) ----------
  const DIAS_NOME = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const media = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const fmtN = (n) => U.num(Math.round(n));
  function analisarMes(mes) {
    const certo = [], atencao = [], testar = [];
    const pub = db.posts.filter((p) => (p.data || '').startsWith(mes) && p.status === 'Publicado');
    const comMet = pub.filter((p) => engaj(p) > 0 || Number(p.metricas?.alcance) > 0);
    const ant = U.mesAnterior(mes);
    const pubAnt = db.posts.filter((p) => (p.data || '').startsWith(ant) && p.status === 'Publicado');

    if (!pub.length) atencao.push('Nenhum post registrado como publicado neste mês.');
    else if (pub.length - comMet.length > 0) atencao.push(`${pub.length - comMet.length} dos ${pub.length} posts publicados ainda estão sem resultados. Importe o CSV do Meta para completar.`);

    // Seguidores por rede
    for (const r of db.config.redes) {
      const a = db.metricas.find((x) => x.mes === mes && x.rede === r)?.seguidores, b = db.metricas.find((x) => x.mes === ant && x.rede === r)?.seguidores;
      if (a === '' || a == null) { atencao.push(`Métricas do ${r} não foram registradas neste mês.`); continue; }
      if (b === '' || b == null) continue;
      const d = a - b, pc = b ? (d / b) * 100 : 0;
      if (d > 0) certo.push(`${r} ganhou ${fmtN(d)} ${r === 'YouTube' ? 'inscritos' : 'seguidores'} (+${pc.toFixed(1).replace('.', ',')}%).`);
      else if (d < 0) atencao.push(`${r} perdeu ${fmtN(-d)} ${r === 'YouTube' ? 'inscritos' : 'seguidores'} (${pc.toFixed(1).replace('.', ',')}%).`);
    }

    // Frequência
    if (pubAnt.length && pub.length) {
      const v = ((pub.length - pubAnt.length) / pubAnt.length) * 100;
      if (Math.abs(v) >= 30) {
        const igA = db.metricas.find((x) => x.mes === mes && x.rede === 'Instagram')?.alcance, igB = db.metricas.find((x) => x.mes === ant && x.rede === 'Instagram')?.alcance;
        const alc = igA && igB ? ((igA - igB) / igB) * 100 : null;
        (v > 0 ? certo : atencao).push(`Foram ${pub.length} publicações, contra ${pubAnt.length} no mês anterior (${v > 0 ? '+' : ''}${Math.round(v)}%)${alc != null ? `; o alcance do Instagram ${alc >= 0 ? 'subiu' : 'caiu'} ${Math.abs(alc).toFixed(0)}%` : ''}.`);
      }
    }

    if (comMet.length >= 3) {
      const mGeral = media(comMet.map(engaj));
      const grupo = (f) => { const g = {}; comMet.forEach((p) => { const k = f(p); if (k) (g[k] = g[k] || []).push(p); }); return Object.entries(g).map(([k, ps]) => ({ k, n: ps.length, eng: media(ps.map(engaj)), alc: media(ps.map((p) => Number(p.metricas?.alcance) || 0)) })); };
      const comparar = (nome, gs, artigo) => {
        if (gs.length < 2) return;
        gs.sort((a, b) => b.eng - a.eng);
        const top = gs[0], low = gs[gs.length - 1];
        if (mGeral && top.eng >= mGeral * 1.25) {
          certo.push(`${nome} "${top.k}" teve a maior média de interações: ${fmtN(top.eng)} por post, ${Math.round((top.eng / mGeral - 1) * 100)}% acima da média do mês (${top.n} post${top.n > 1 ? 's' : ''}).`);
          testar.push(`Aumentar a proporção de ${artigo} "${top.k}" no próximo mês.`);
        }
        if (low.n >= 2 && mGeral && low.eng <= mGeral * 0.7) {
          atencao.push(`${nome} "${low.k}" ficou abaixo da média: ${fmtN(low.eng)} interações por post (${low.n} posts).`);
          testar.push(`Repensar ${artigo} "${low.k}": testar outro gancho na primeira frase, outra capa ou outro horário.`);
        }
      };
      comparar('O formato', grupo((p) => p.formato), 'posts em');
      comparar('A linha editorial', grupo((p) => p.linha), 'conteúdos de');

      const dias = grupo((p) => DIAS_NOME[new Date(p.data + 'T12:00:00').getDay()]).filter((g) => g.n >= 2).sort((a, b) => b.alc - a.alc);
      if (dias.length >= 2 && dias[0].alc > dias[dias.length - 1].alc * 1.3) testar.push(`Publicar os conteúdos mais importantes às ${dias[0].k}s: foi o dia com maior alcance médio (${fmtN(dias[0].alc)}), contra ${fmtN(dias[dias.length - 1].alc)} às ${dias[dias.length - 1].k}s.`);
      const turno = (p) => { const h = parseInt(p.hora); return isNaN(h) ? '' : h < 12 ? 'manhã' : h < 18 ? 'tarde' : 'noite'; };
      const turnos = grupo(turno).filter((g) => g.n >= 2).sort((a, b) => b.alc - a.alc);
      if (turnos.length >= 2 && turnos[0].alc > turnos[turnos.length - 1].alc * 1.3) testar.push(`Os posts da ${turnos[0].k} alcançaram em média ${fmtN(turnos[0].alc)} pessoas, contra ${fmtN(turnos[turnos.length - 1].alc)} à ${turnos[turnos.length - 1].k}. Vale priorizar esse horário.`);

      const top = [...comMet].sort((a, b) => engaj(b) - engaj(a))[0];
      certo.push(`Post com mais interações: "${top.titulo}" (${top.formato || 'formato não definido'}, ${fmtN(engaj(top))} interações, alcance ${U.num(top.metricas?.alcance)}).`);
      const guardados = comMet.filter((p) => Number(p.metricas?.alcance) > 0).map((p) => ({ p, t: ((Number(p.metricas.salvamentos) || 0) + (Number(p.metricas.compartilhamentos) || 0)) / Number(p.metricas.alcance) })).sort((a, b) => b.t - a.t);
      if (guardados.length >= 3 && guardados[0].t > 0 && guardados[0].p !== top) {
        certo.push(`"${guardados[0].p.titulo}" foi o mais salvo e compartilhado em proporção ao alcance (${(guardados[0].t * 100).toFixed(1).replace('.', ',')}%). É um conteúdo que as pessoas querem guardar ou enviar a alguém.`);
        testar.push(`Fazer mais conteúdos parecidos com "${guardados[0].p.titulo}" (tema e formato).`);
      }
      if (comMet.length >= 4) { const low = [...comMet].sort((a, b) => engaj(a) - engaj(b))[0]; atencao.push(`Post com menos interações: "${low.titulo}" (${low.formato || '—'}, ${fmtN(engaj(low))} interações).`); }
      const semLinha = comMet.filter((p) => !p.linha).length;
      if (semLinha) atencao.push(`${semLinha} posts estão sem linha editorial. Preencha para as comparações por linha ficarem completas.`);
    }

    // Programação sem divulgação
    const evs = db.eventos.filter((e) => e.tipo === 'evento' && e.divulgar && e.data.startsWith(mes));
    const semPost = evs.filter((e) => !db.posts.some((p) => p.eventoId === e.id && p.status === 'Publicado'));
    if (evs.length && semPost.length) {
      atencao.push(`${semPost.length} de ${evs.length} programações do mês não tiveram post de divulgação vinculado (ex.: ${semPost.slice(0, 3).map((e) => e.titulo.replace(/^\d{1,2}h\d{0,2}( às ?\d{1,2}h\d{0,2})? – /, '').slice(0, 45)).join('; ')}).`);
      testar.push('Planejar a divulgação de cada programação com pelo menos 7 dias de antecedência (o Painel mostra as pendentes).');
    } else if (evs.length) certo.push(`Todas as ${evs.length} programações do mês tiveram divulgação.`);

    // Demandas e manual de marca
    const dms = db.demandas.filter((d) => pedidoEm(d).startsWith(mes));
    const fora = dms.filter(foraDoPrazo).length;
    if (fora) { atencao.push(`${fora} de ${dms.length} solicitações chegaram com menos de ${db.config.prazoMinimoDias} dias de antecedência.`); testar.push(`Relembrar os ministérios do prazo de ${db.config.prazoMinimoDias} dias, enviando o formulário de solicitação pelo WhatsApp.`); }
    const comEmoji = pub.filter((p) => U.temEmoji(p.legenda)).length;
    if (comEmoji) atencao.push(`${comEmoji} legendas publicadas têm emoji, o que o manual de marca pede para evitar.`);

    return { certo, atencao, testar, pub, comMet };
  }

  function textoParaClaude(mes) {
    const a = analisarMes(mes), prox = U.mesSeguinte(mes), ano = +prox.slice(0, 4);
    const reg = (r, m) => db.metricas.find((x) => x.mes === m && x.rede === r) || {};
    const n = db.meses[mes] || {};
    const L = [];
    L.push(`Análise das redes sociais da IPJC (Igreja Presbiteriana em Jardim Camburi): ${U.nomeMes(mes)}.`);
    L.push('Tom de voz da igreja: acolhedor, reverente, claro e bíblico; sem emojis e sem gírias.', '');
    L.push('## Métricas por rede (mês anterior → este mês)');
    for (const r of REDES_MET()) L.push(`- ${nomeRede(r)}: ` + camposMet(r).map(([k, l]) => `${l.replace(' (fim do mês)', '')}: ${U.num(reg(r, U.mesAnterior(mes))[k])} → ${U.num(reg(r, mes)[k])}`).join('; '));
    L.push('', `## Posts publicados (${a.pub.length})`);
    for (const p of [...a.pub].sort((x, y) => x.data.localeCompare(y.data))) {
      const m = p.metricas || {};
      L.push(`- ${U.fmt(p.data)} (${U.diaSemana(p.data)}${p.hora ? ' ' + p.hora : ''}) | ${p.titulo} | ${(p.redes || []).join('+')} | ${p.formato || 'formato?'} | ${p.linha || 'linha?'} | alcance ${U.num(m.alcance)}, curtidas ${U.num(m.curtidas)}, coment. ${U.num(m.comentarios)}, salv. ${U.num(m.salvamentos)}, compart. ${U.num(m.compartilhamentos)}${p.legenda ? ` | legenda: "${p.legenda.replace(/\s+/g, ' ').slice(0, 160)}${p.legenda.length > 160 ? '…' : ''}"` : ''}`);
    }
    if (n.funcionou || n.naoFuncionou || n.proximos) { L.push('', '## Minhas anotações'); if (n.funcionou) L.push('Deu certo: ' + n.funcionou); if (n.naoFuncionou) L.push('Não funcionou: ' + n.naoFuncionou); if (n.proximos) L.push('Quero testar: ' + n.proximos); }
    L.push('', '## Leitura automática do portal'); [...a.certo, ...a.atencao].forEach((t) => L.push('- ' + t));
    L.push('', `## Contexto de ${U.nomeMes(prox)}`);
    const tema = db.temas.find((t) => t.ano === ano && t.mes === +prox.slice(5));
    if (tema) L.push('Tema do mês na igreja: ' + tema.tema);
    const datas = datasAno(ano).filter((d) => d.inicio.startsWith(prox) || (d.mensal && d.inicio.startsWith(prox)));
    if (datas.length) L.push('Datas: ' + datas.map((d) => `${d.mensal ? 'mês todo' : U.fmt(d.inicio)} ${d.nome}`).join('; '));
    const evs = db.eventos.filter((e) => e.tipo === 'evento' && e.data.startsWith(prox));
    if (evs.length) L.push('Programação: ' + evs.map((e) => `${U.fmt(e.data)} ${e.titulo.slice(0, 70)} (${e.ministerio})`).join('; '));
    const dem = db.demandas.filter((d) => ABERTAS.includes(d.status));
    if (dem.length) L.push('Demandas abertas: ' + dem.map((d) => `${d.titulo} (${nomeMin(d)}, até ${U.fmt(d.prazoPublicacao)})`).join('; '));
    L.push('', `Pedido: analise o desempenho de ${U.nomeMes(mes)}, diga o que funcionou e o que não funcionou (com os números), sugira melhorias concretas e monte uma proposta de calendário editorial para ${U.nomeMes(prox)} (datas, formato, linha editorial e ideia de cada post), considerando a programação e as datas acima.`);
    return L.join('\n');
  }

  function salvarMetricas() {
    const f = $('#form-met'), mes = f.dataset.mes, fd = new FormData(f);
    for (const rede of REDES_MET()) {
      let r = db.metricas.find((x) => x.mes === mes && x.rede === rede);
      const vals = {}; let algum = false;
      for (const [k] of camposMet(rede)) { const v = fd.get(`${rede}::${k}`); vals[k] = v === '' || v == null ? '' : Number(String(v).replace(',', '.')); if (vals[k] !== '') algum = true; }
      const obs = String(fd.get(`${rede}::obs`) || '').trim(); if (obs || fd.get(`${rede}::termos`)) algum = true;
      if (!algum && !r) continue;
      if (!r) { r = { mes, rede }; db.metricas.push(r); }
      Object.assign(r, vals); if (obs) r.obs = obs; else delete r.obs;
      const termos = String(fd.get(`${rede}::termos`) || '').trim(); if (termos) r.termos = termos; else delete r.termos;
    }
    db.meses[mes] = { funcionou: fd.get('funcionou') || '', naoFuncionou: fd.get('naoFuncionou') || '', proximos: fd.get('proximos') || '' };
    salvar(`Métricas de ${mes}`); UI.toast('Métricas salvas.'); render();
  }

  // ================== IMPORTAÇÃO DE DADOS DAS REDES ==================
  // Vários arquivos de uma vez: conteúdo do Meta (Instagram/Facebook), visão geral do Meta (uma métrica por dia),
  // YouTube Studio (zip ou "Dados da tabela") e episódios do Spotify for Creators.
  const semAcento = (s) => String(s || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const ytId = (s) => (String(s || '').match(/(?:v=|youtu\.be\/|shorts\/|live\/|embed\/)([\w-]{11})/) || [])[1] || '';
  const idsYT = (p) => String(p.link || '').split(/[\s,;]+/).map(ytId).filter(Boolean);
  function numBR(s) {
    s = String(s ?? '').trim().replace(/%$/, '').replace(/\s/g, '');
    if (!s || s === '--' || s === '-') return '';
    if (s.includes('.') && s.includes(',')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    else if (/^-?\d{1,3}(,\d{3})+$/.test(s) && !/,\d{1,2}$/.test(s)) s = s.replace(/,/g, '');
    else s = s.replace(',', '.');
    return isNaN(s) ? '' : Number(s);
  }
  const MES_ABREV = { jan: 1, fev: 2, feb: 2, mar: 3, abr: 4, apr: 4, mai: 5, may: 5, jun: 6, jul: 7, ago: 8, aug: 8, set: 9, sep: 9, out: 10, oct: 10, nov: 11, dez: 12, dec: 12 };
  function leitorData(amostras) {
    // O Meta costuma exportar MM/DD/AAAA; se algum "dia" passar de 12, o arquivo está em DD/MM/AAAA.
    const dmy = amostras.some((s) => { const m = String(s).match(/(\d{1,2})\/(\d{1,2})\/\d{4}/); return m && +m[1] > 12; });
    const p2 = (n) => String(n).padStart(2, '0');
    return (s) => {
      s = String(s || ''); let m = s.match(/(\d{4})-(\d{2})-(\d{2})/); if (m) return m[0];
      m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (m) { const [d, mm] = dmy ? [m[1], m[2]] : [m[2], m[1]]; return `${m[3]}-${p2(mm)}-${p2(d)}`; }
      const t = semAcento(s);
      m = t.match(/(\d{1,2})\s+(?:de\s+)?([a-z]{3})[a-z]*\.?\s+(?:de\s+)?(\d{4})/); if (m && MES_ABREV[m[2]]) return `${m[3]}-${p2(MES_ABREV[m[2]])}-${p2(m[1])}`;
      m = t.match(/([a-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/); if (m && MES_ABREV[m[1]]) return `${m[3]}-${p2(MES_ABREV[m[1]])}-${p2(m[2])}`;
      return '';
    };
  }
  const horaDe = (s) => { const mt = String(s || '').match(/(\d{1,2}):(\d{2})/); return mt ? `${mt[1].padStart(2, '0')}:${mt[2]}` : ''; };
  async function textoDe(bytes) {
    if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
    if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes);
    return new TextDecoder('utf-8').decode(bytes);
  }
  // Leitor mínimo de .zip (o YouTube Studio exporta assim): devolve [{nome, bytes}] dos .csv.
  async function abrirZip(buf) {
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength), out = [];
    let e = buf.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('zip inválido');
    let p = dv.getUint32(e + 16, true); const n = dv.getUint16(e + 10, true);
    for (let i = 0; i < n; i++) {
      const metodo = dv.getUint16(p + 10, true), tam = dv.getUint32(p + 20, true), ln = dv.getUint16(p + 28, true), lx = dv.getUint16(p + 30, true), lc = dv.getUint16(p + 32, true), ofs = dv.getUint32(p + 42, true);
      const nome = new TextDecoder().decode(buf.subarray(p + 46, p + 46 + ln)); p += 46 + ln + lx + lc;
      if (!/\.(csv|tsv|txt)$/i.test(nome)) continue;
      const ini = ofs + 30 + dv.getUint16(ofs + 26, true) + dv.getUint16(ofs + 28, true), dados = buf.subarray(ini, ini + tam);
      let bytes = dados;
      if (metodo === 8) bytes = new Uint8Array(await new Response(new Blob([dados]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      else if (metodo !== 0) continue;
      out.push({ nome: nome.split('/').pop(), bytes });
    }
    return out;
  }
  async function lerArquivos(lista) {
    const saida = [];
    for (const arq of lista) {
      const buf = new Uint8Array(await arq.arrayBuffer());
      if (buf[0] === 0x50 && buf[1] === 0x4b) {
        try { for (const z of await abrirZip(buf)) saida.push({ nome: `${arq.name} › ${z.nome}`, texto: await textoDe(z.bytes) }); }
        catch { saida.push({ nome: arq.name, erro: 'Não consegui abrir este .zip. Descompacte e envie os arquivos .csv.' }); }
      } else saida.push({ nome: arq.name, texto: await textoDe(buf) });
    }
    return saida;
  }
  const redeNoTexto = (t) => (/instagram|\big\b/.test(t) ? 'Instagram' : /facebook|\bfb\b|pagina/.test(t) ? 'Facebook' : /youtube/.test(t) ? 'YouTube' : /spotify|podcast/.test(t) ? 'Spotify' : '');
  const CAMPO_SERIE = [
    [/unfollow|deixaram de seguir|deixou de seguir/, 'deixaramDeSeguir'],
    [/novos seguidores|seguidores ganhos|new follow|follows|seguimentos|seguidores|followers/, 'novosSeguidores'],
    [/novos inscritos|inscritos|subscribers/, 'novosSeguidores'],
    [/alcance|reach|viewers|espectadores|contas alcancadas/, 'alcance'],
    [/visitas|visits|profile visit/, 'visitasPerfil'],
    [/clique|link click|link tap|toques no link/, 'cliquesLink'],
    [/interac|engajamento|engagement|content interactions/, 'interacoes'],
    [/tempo de exibicao|watch time|horas/, 'horas'],
    [/reproduc|plays|streams|inicios|starts/, 'reproducoes'],
    [/ouvintes|listeners/, 'ouvintes'],
    [/visualiza|impress|views/, 'visualizacoes'],
  ];
  // Arquivo de público do Meta (cidades, países, idade e gênero): retrato do momento, por rede.
  function lerPublico(nome, linhas) {
    const pub = { cidades: [], paises: [], idade: [] }; let sec = '', i = 0;
    const cheias = (l) => l.filter((c) => c.trim() !== '');
    while (i < linhas.length) {
      const l = linhas[i], t = semAcento(l.join(' '));
      if (cheias(l).length === 1 && !/^\d/.test(cheias(l)[0])) { sec = /cit|cidade/.test(t) ? 'cidades' : /countr|pais/.test(t) ? 'paises' : /age|idade|genero|gender/.test(t) ? 'idade' : ''; i++; continue; }
      if ((sec === 'cidades' || sec === 'paises') && linhas[i + 1]) { const nums = linhas[i + 1]; pub[sec] = l.map((n, j) => [n.replace(/, Brazil$/, '').replace(/, Brasil$/, ''), numBR(nums[j])]).filter(([n, v]) => n && v !== ''); i += 2; sec = ''; continue; }
      if (sec === 'idade') { if (/\d/.test(l[0] || '')) pub.idade.push([l[0], numBR(l[1]), numBR(l[2])]); i++; continue; }
      i++;
    }
    const rede = redeNoTexto(semAcento(nome));
    if (!pub.cidades.length && !pub.idade.length) return { nome, erro: 'Arquivo de público sem cidades nem faixa etária.' };
    return { nome, tipo: 'Público (cidades, idade e gênero)', itens: [], conta: [], rede, publico: pub };
  }
  // Lê um arquivo e diz o que ele é: posts (itens) e/ou números do perfil por mês (conta).
  function interpretar({ nome, texto }, mesAlvo, op = {}) {
    const linhas = U.csv(texto);
    if (linhas.slice(0, 4).some((l) => /top cities|top countries|age & gender|principais cidades|principais paises|idade e genero|faixa etaria/.test(semAcento(l.join(' '))))) { const rp = lerPublico(nome, linhas); if (op.rede && !rp.erro) { if (rp.rede && rp.rede !== op.rede) rp.aviso = `O nome do arquivo fala em ${rp.rede}; foi salvo em ${op.rede}.`; rp.rede = op.rede; } return rp; }
    const h = linhas.findIndex((l, i) => i < 6 && l.filter((c) => c.trim()).length >= 2);
    if (h < 0) return { nome, erro: 'Não reconheci o conteúdo deste arquivo.' };
    const titulo = semAcento(linhas.slice(0, h).map((l) => l.join(' ')).join(' '));
    const cab = linhas[h].map(semAcento), corpo = linhas.slice(h + 1);
    const col = (...nomes) => cab.findIndex((c) => nomes.some((n) => c === n || c.startsWith(n)));
    const ctx = semAcento(nome) + ' ' + titulo + ' ' + cab.join(' ');
    const v = (l, i) => (i >= 0 ? String(l[i] ?? '').trim() : '');
    const R = { nome, itens: [], conta: [], rede: redeNoTexto(ctx) };
    // Rede escolhida na importação (cada rede tem o seu campo): vale ela, e o que for de outra rede é avisado.
    const forc = op.rede, outraRede = (det) => forc && det && det !== forc;
    if (forc) { if (outraRede(R.rede)) R.aviso = `O arquivo parece ser do ${R.rede}, mas está no campo ${forc}. Confira.`; R.rede = forc; }
    const noPeriodo = (d) => (!op.de || d >= op.de) && (!op.ate || d <= op.ate);

    // YouTube Studio: "Dados da tabela" (Conteúdo, Título do vídeo, Horário de publicação…)
    const cConteudo = col('conteudo', 'content'), cTitVideo = col('titulo do video', 'video title');
    if (cConteudo >= 0 && cTitVideo >= 0) {
      const ix = { data: col('horario de publicacao do video', 'video publish time', 'data de publicacao'), views: col('visualizacoes', 'views'), horas: col('tempo de exibicao', 'watch time'), inscritos: col('inscritos', 'subscribers'),
        curtidas: col('marcacoes gostei', 'gostei', 'likes'), comentarios: col('comentarios adicionados', 'comentarios', 'comments'), compart: col('compartilhamentos', 'shares'), impress: col('impressoes', 'impressions') };
      const dt = leitorData(corpo.map((l) => v(l, ix.data)));
      if (forc && forc !== 'YouTube') return { nome, erro: `Este arquivo é do YouTube Studio, mas está no campo ${forc}.` };
      R.tipo = 'YouTube Studio'; R.rede = 'YouTube';
      for (const l of corpo) {
        const id = v(l, cConteudo);
        if (/^total$/i.test(id)) {
          for (const [k, i] of [['visualizacoes', ix.views], ['horas', ix.horas], ['novosSeguidores', ix.inscritos]]) { const n = numBR(v(l, i)); if (n !== '') R.conta.push({ mes: mesAlvo, rede: 'YouTube', campo: k, valor: n }); }
          R.totalNoMes = true; continue;
        }
        R.itens.push({ rede: 'YouTube', ytId: /^[\w-]{11}$/.test(id) ? id : ytId(id), titulo: v(l, cTitVideo), legenda: '', data: dt(v(l, ix.data)), hora: '', link: '',
          metricas: { visualizacoes: numBR(v(l, ix.views)), horas: numBR(v(l, ix.horas)), curtidas: numBR(v(l, ix.curtidas)), comentarios: numBR(v(l, ix.comentarios)), compartilhamentos: numBR(v(l, ix.compart)) } });
      }
      return R;
    }
    // Spotify for Creators: lista de episódios
    const cPlays = col('reproducoes', 'plays', 'streams', 'inicios', 'starts');
    const cEp = col('episodio', 'episode', 'titulo do episodio', 'nome', 'name', 'titulo', 'title');
    if (cPlays >= 0 && cEp >= 0 && (/spotify|episod|podcast/.test(ctx))) {
      const cData = col('data de lancamento', 'lancamento', 'release', 'publicado', 'published', 'data', 'date'), cOuv = col('ouvintes', 'listeners');
      const dt = leitorData(corpo.map((l) => v(l, cData)));
      if (forc && forc !== 'Spotify') return { nome, erro: `Este arquivo é do Spotify, mas está no campo ${forc}.` };
      R.tipo = 'Spotify'; R.rede = 'Spotify';
      for (const l of corpo) if (v(l, cEp) && !/^total$/i.test(v(l, cEp))) R.itens.push({ rede: 'Spotify', titulo: v(l, cEp), legenda: '', data: dt(v(l, cData)), hora: '', link: '', metricas: { visualizacoes: numBR(v(l, cPlays)), ouvintes: numBR(v(l, cOuv)) } });
      return R;
    }
    // Meta Business Suite: conteúdo (um post por linha)
    const cLink = col('link permanente', 'permalink'), cAlc = col('alcance', 'reach'), cCurt = col('curtidas', 'reacoes', 'likes', 'reactions');
    const arqStories = /stor/.test(semAcento(nome) + ' ' + titulo + ' ' + cab.join(' '));
    if (cLink >= 0 || (cAlc >= 0 && (cCurt >= 0 || arqStories) && cab.length > 3)) {
      const ix = { link: cLink, desc: col('descricao', 'description', 'titulo', 'legenda'), data: col('horario de publicacao', 'publish time', 'data'), tipo: col('tipo de post', 'post type', 'tipo'), alcance: cAlc,
        visualizacoes: col('visualizacoes', 'impressoes', 'views', 'impressions'), curtidas: cCurt, comentarios: col('comentarios', 'comments'), compartilhamentos: col('compartilhamentos', 'shares'), salvamentos: col('salvamentos', 'saves') };
      const dt = leitorData(corpo.map((l) => v(l, ix.data)));
      if (forc && !['Instagram', 'Facebook'].includes(forc)) return { nome, erro: `Este arquivo é do Meta (Instagram/Facebook), mas está no campo ${forc}.` };
      R.tipo = 'Posts do Meta';
      for (const l of corpo) {
        const it = { link: v(l, ix.link), legenda: v(l, ix.desc), titulo: '', data: dt(v(l, ix.data)), hora: horaDe(v(l, ix.data)), tipo: v(l, ix.tipo), metricas: {} };
        for (const k of ['alcance', 'visualizacoes', 'curtidas', 'comentarios', 'compartilhamentos', 'salvamentos']) it.metricas[k] = numBR(v(l, ix[k]));
        it.story = /stor/i.test(it.tipo) || /\/stories\//i.test(it.link) || (arqStories && !it.tipo);
        const pelaUrl = /facebook\.com|fb\.com|fb\.watch/i.test(it.link) ? 'Facebook' : /instagram\.com/i.test(it.link) ? 'Instagram' : '';
        if (forc) { if (outraRede(pelaUrl)) { R.outra = (R.outra || 0) + 1; continue; } it.rede = forc; } else it.rede = pelaUrl || R.rede || 'Instagram';
        if (it.data || it.link) R.itens.push(it);
      }
      return R;
    }
    // Série diária (visão geral do Meta, "Totais"/"Dados do gráfico" do YouTube, reproduções do Spotify): data + números
    const cData = col('data', 'date', 'dia');
    if (cData >= 0) {
      const dt = leitorData(corpo.map((l) => v(l, cData)));
      const cols = cab.map((c, i) => i).filter((i) => i !== cData && corpo.some((l) => numBR(v(l, i)) !== ''));
      R.tipo = 'Números por dia';
      for (const i of cols) {
        const desc = semAcento(cab[i] === 'primary' || cab[i] === 'principal' || cab[i] === 'valor' || cab[i] === 'value' ? titulo + ' ' + semAcento(nome) : cab[i] + ' ' + titulo + ' ' + semAcento(nome));
        const campo = (CAMPO_SERIE.find(([re]) => re.test(desc)) || [])[1];
        if (!campo) continue;
        const rede = forc || redeNoTexto(desc) || R.rede;
        const pts = corpo.map((l) => ({ d: dt(v(l, cData)), n: numBR(v(l, i)) })).filter((x) => x.d && x.n !== '' && noPeriodo(x.d)).sort((a, b) => a.d.localeCompare(b.d));
        // Total de seguidores dia a dia (números grandes e quase constantes): vale o último dia de cada mês, não a soma.
        const ns = pts.map((x) => x.n), total = campo === 'novosSeguidores' && ns.length > 2 && Math.min(...ns) >= 100 && (Math.max(...ns) - Math.min(...ns)) <= 0.1 * Math.max(...ns);
        const porMes = {}, dias = {};
        for (const x of pts) { const k = x.d.slice(0, 7); porMes[k] = total ? x.n : (porMes[k] || 0) + x.n; (dias[k] = dias[k] || []).push(x.d); }
        for (const [mes, valor] of Object.entries(porMes)) {
          // O Meta exporta "últimos 28/30 dias", que costuma pegar pedaços de dois meses. Mês incompleto não substitui o número do mês.
          const ult = U.addDias(U.mesSeguinte(mes) + '-01', -1), d0 = dias[mes][0], d1 = dias[mes][dias[mes].length - 1];
          // Mês atual exportado do dia 1 até ontem/hoje: é o mês em andamento, entra marcado (reimporte no fim do mês para fechar).
          // Com o período informado, vale ele; sem período, o portal deduz pelas datas do arquivo.
          const ini = op.de ? (op.de <= mes + '-01' ? mes + '-01' : op.de) : d0, fim = op.ate ? (op.ate >= ult ? ult : op.ate) : d1;
          const andamento = !total && mes === U.hoje().slice(0, 7) && ini === mes + '-01' && fim >= U.addDias(U.hoje(), -2) && fim < ult ? U.fmt(d1 < fim ? d1 : fim) : '';
          const parcial = !total && !andamento && (ini > mes + '-01' || fim < ult) ? `só de ${U.fmt(ini)} a ${U.fmt(fim)}` : '';
          R.conta.push({ mes, rede, campo: total ? 'seguidores' : campo, valor: Math.round(valor * 100) / 100, soma: !total, parcial, andamento });
        }
      }
      if (!R.conta.length) return { nome, erro: 'Achei datas, mas não reconheci qual métrica é (alcance, seguidores, visualizações…). Renomeie o arquivo com o nome da métrica e da rede, por exemplo "alcance instagram.csv".' };
      return R;
    }
    return { nome, erro: 'Formato não reconhecido. Se for uma exportação nova, me envie o arquivo para eu ensinar o portal a ler.' };
  }
  // Liga cada item (post/vídeo/episódio) a um post do calendário: link › texto › data.
  function casarItens(itens) {
    const usados = new Set();
    for (const it of itens) {
      const casar = (p, como) => { usados.add(p.id + it.rede); it.post = p; it.como = como; };
      const livre = (p) => p.status !== 'Cancelado' && !usados.has(p.id + it.rede);
      let p;
      if (it.ytId) p = db.posts.find((x) => livre(x) && idsYT(x).includes(it.ytId));
      else if (it.link) { const lk = normLink(it.link); p = lk && db.posts.find((x) => livre(x) && linksDo(x).includes(lk)); }
      if (p) { casar(p, 'link'); continue; }
      const texto = normTexto(it.legenda || it.titulo), janela = it.legenda ? 2 : 7;
      if (texto.length >= 10 && !it.story) {
        p = db.posts.find((x) => livre(x) && [x.legenda, x.titulo].some((t) => t && normTexto(t) === texto) && (!it.data || !x.data || Math.abs(U.difDias(x.data, it.data)) <= janela));
        if (p) { casar(p, it.legenda ? 'legenda' : 'título'); continue; }
      }
      if (it.data) {
        const cand = db.posts.filter((x) => livre(x) && x.data === it.data && (x.redes || []).includes(it.rede) && (x.formato === 'Stories') === !!it.story);
        if (cand.length === 1) casar(cand[0], 'data');
      }
    }
    return itens;
  }
  const NOME_CAMPO = (rede, k) => (camposMet(rede).find(([c]) => c === k) || [, k])[1];
  function importarCSV() {
    const mesAlvo = estado.mesMet || U.mesAnterior(U.hoje().slice(0, 7));
    UI.modal({
      titulo: 'Importar dados das redes', largura: 'larga',
      corpo: `<p>Cada rede tem o seu campo. Coloque ali só os arquivos daquela rede e diga de qual período eles são. Se algum arquivo parecer de outra rede, o portal avisa.</p>
        <div class="imp-redes">${db.config.redes.map((rede) => { const ult = (db.importacoes || []).filter((x) => x.rede === rede).pop();
          const como = { Instagram: 'Meta Business Suite › Insights, com a conta do <b>Instagram</b>: <b>Conteúdo</b> › Exportar (posts e stories) e <b>Visão geral</b> › Exportar (números do perfil).',
            Facebook: 'Meta Business Suite › Insights, com a página do <b>Facebook</b>: <b>Conteúdo</b> › Exportar (posts e stories) e <b>Visão geral</b> › Exportar (números da página).',
            YouTube: 'YouTube Studio › Análises › <b>Modo avançado</b> › escolha o período › Exportar › CSV. Envie o .zip inteiro.',
            Spotify: 'Spotify for Creators › Análises › <b>Episódios</b> › Exportar.' }[rede] || 'Exportação da plataforma em CSV.';
          return `<section class="cartao imp-rede" data-rede="${esc(rede)}"><h4>${esc(rede)}</h4><p class="mudo">${como}</p>
            <div class="imp-periodo"><label>De <input type="date" data-imp="de" value="${mesAlvo}-01"></label><label>até <input type="date" data-imp="ate" value="${[U.addDias(U.mesSeguinte(mesAlvo) + '-01', -1), U.hoje()].sort()[0]}"></label></div>
            <input type="file" multiple accept=".csv,.tsv,.txt,.zip,text/csv" data-imp="arq" aria-label="Arquivos do ${esc(rede)}">
            ${ult ? `<small class="mudo">Última importação: ${U.fmt(ult.de, { ano: true })} a ${U.fmt(ult.ate, { ano: true })}, feita em ${U.fmt(ult.em)}.</small>` : ''}</section>`; }).join('')}</div>
        <div id="prev-csv"></div>`,
      rodape: `<span class="espaco"></span><button class="btn prim" data-acao="confirmar-csv" disabled>Importar</button>`,
      aoAbrir: (m) => {
        const ler = async (e) => {
          if (!e.target.closest('.imp-rede')) return;
          const prev = m.querySelector('#prev-csv'), btn = m.querySelector('[data-acao=confirmar-csv]');
          const secoes = [...m.querySelectorAll('.imp-rede')].map((x) => ({ rede: x.dataset.rede, de: x.querySelector('[data-imp=de]').value, ate: x.querySelector('[data-imp=ate]').value, arqs: [...x.querySelector('[data-imp=arq]').files] })).filter((x) => x.arqs.length);
          m._secoes = secoes; btn.disabled = true;
          if (!secoes.length) { prev.innerHTML = ''; return; }
          const semPer = secoes.filter((x) => !x.de || !x.ate || x.de > x.ate);
          if (semPer.length) { prev.innerHTML = `<p class="alerta-txt">Preencha o período (de e até) de: ${semPer.map((x) => esc(x.rede)).join(', ')}.</p>`; return; }
          prev.innerHTML = '<p class="mudo">Lendo…</p>';
          const res = [];
          for (const sec of secoes) {
            const mesS = sec.ate.slice(0, 7);
            for (const a of await lerArquivos(sec.arqs)) {
              const r = a.erro ? a : interpretar(a, mesS, sec); r.secao = sec.rede;
              if (!r.erro) {
                const antes = r.itens.length; r.itens = r.itens.filter((i) => !i.data || (i.data >= sec.de && i.data <= sec.ate)); r.foraPeriodo = antes - r.itens.length;
                if (r.totalNoMes && sec.de.slice(0, 7) !== mesS) r.aviso = `Os totais do YouTube vão para ${U.nomeMes(mesS)}. Para não misturar meses, exporte um mês por vez.`;
              }
              res.push(r);
            }
          }
          const itens = casarItens(res.flatMap((r) => r.itens || []));
          m._res = res; m._itens = itens;
          const novos = itens.filter((i) => !i.post && !i.story).length, nStories = itens.filter((i) => i.story).length;
          const como = { link: 'pelo link', legenda: 'pela legenda', 'título': 'pelo título', data: 'pela data' };
          let nId = 0; res.forEach((r) => (r.conta || []).forEach((c) => { c._id = nId++; }));
          const todas = res.flatMap((r, ri) => (r.conta || []).map((c) => ({ ...c, ri })));
          const linhasConta = todas.filter((c) => !c.soma || !todas.some((x) => !x.soma && x.mes === c.mes && x.rede === c.rede && x.campo === c.campo));
          prev.innerHTML = `
            <h4>Arquivos</h4><ul class="arquivos-lidos">${res.map((r, ri) => `<li>${r.erro ? '<span class="alerta-txt">✕</span>' : '✓'} <span class="chip">${esc(r.secao || '')}</span> <b>${esc(r.nome)}</b> ${r.erro ? `<span class="alerta-txt">${esc(r.erro)}</span>` : `<span class="mudo">${esc(r.tipo)}${r.itens.length ? `, ${r.itens.length} ${r.itens.length === 1 ? 'item' : 'itens'}` : ''}</span>`}${r.aviso ? `<br><small class="alerta-txt">${esc(r.aviso)}</small>` : ''}${r.outra ? `<br><small class="alerta-txt">${r.outra} ${r.outra === 1 ? 'post é' : 'posts são'} de outra rede (pelo link) e ${r.outra === 1 ? 'ficou' : 'ficaram'} de fora.</small>` : ''}${r.foraPeriodo ? `<br><small class="mudo">${r.foraPeriodo} ${r.foraPeriodo === 1 ? 'item fora do período ficou' : 'itens fora do período ficaram'} de fora.</small>` : ''}
              ${!r.erro && ((r.conta.length && r.conta.some((c) => !c.rede)) || (r.publico && !r.rede)) ? `<label> Rede: <select data-rede-arq="${ri}"><option value="">escolha…</option>${db.config.redes.map((x) => `<option>${esc(x)}</option>`).join('')}</select></label>` : ''}</li>`).join('')}</ul>
            ${linhasConta.length ? `<h4>Números do perfil</h4><div class="rolagem"><table class="tabela compacta"><thead><tr><th>Importar</th><th>Mês</th><th>Rede</th><th>Métrica</th><th class="n">Valor</th></tr></thead><tbody>${linhasConta.map((c) => `<tr${c.parcial ? ' class="mudo"' : ''}><td><input type="checkbox" data-conta="${c._id}"${c.parcial ? '' : ' checked'}></td><td>${esc(U.nomeMes(c.mes))}${c.parcial ? `<br><small class="alerta-txt">mês incompleto: ${esc(c.parcial)}</small>` : ''}${c.andamento ? `<br><small class="mudo">mês em andamento, até ${esc(c.andamento)}. Importe de novo no fim do mês.</small>` : ''}</td><td>${esc(c.rede || '(escolha acima)')}</td><td>${esc(NOME_CAMPO(c.rede || 'Facebook', c.campo))}${c.soma ? ' <small class="mudo">soma dos dias</small>' : ''}</td><td class="n">${U.num(c.valor)}</td></tr>`).join('')}</tbody></table></div>
              ${linhasConta.some((c) => c.parcial) ? '<p class="mudo nota">Meses incompletos vêm desmarcados, para não substituir o número do mês inteiro por um pedaço dele. Para ter o mês completo, exporte no Meta o período do dia 1 ao último dia do mês.</p>' : ''}
              ${linhasConta.some((c) => c.soma && c.campo === 'alcance') ? '<p class="mudo nota">O alcance somado dia a dia conta a mesma pessoa mais de uma vez. Se quiser o alcance exato do mês, digite o número que aparece no painel do Meta.</p>' : ''}
              ${res.some((r) => r.totalNoMes) ? '<p class="mudo nota">Os totais do YouTube entram no mês do período informado (o mês do "até").</p>' : ''}` : ''}
            ${itens.length ? `<h4>Posts, vídeos e episódios</h4><p><b>${itens.length - nStories}</b> posts: <b>${itens.filter((i) => i.post && !i.story).length}</b> casados com o calendário; <b>${novos}</b> sem correspondência.${nStories ? ` <b>${nStories}</b> stories: entram como contagem de stories do mês (não viram posts no calendário).` : ''}</p>
            ${novos ? `<label class="check"><input type="checkbox" id="criar-novos" checked> Criar os ${novos} sem correspondência como posts "Publicado"</label>` : ''}
            <div class="rolagem"><table class="tabela"><thead><tr><th>Data</th><th>Texto</th><th class="n">Alcance / visualiz.</th><th class="n">Interações</th><th>No portal</th></tr></thead><tbody>${itens.slice(0, 150).map((i) => `<tr><td class="nw">${U.fmt(i.data)} <small class="mudo">${esc(i.rede)}</small></td><td>${esc((i.legenda || i.titulo).slice(0, 60))}</td><td class="n">${U.num(i.metricas.alcance !== '' && i.metricas.alcance != null ? i.metricas.alcance : i.metricas.visualizacoes)}</td><td class="n">${U.num(['curtidas', 'comentarios', 'compartilhamentos', 'salvamentos'].reduce((s, k) => s + (Number(i.metricas[k]) || 0), 0))}</td><td>${i.post ? `${UI.chip(como[i.como], 's-agendado')} ${esc(i.post.titulo.slice(0, 40))}` : i.story ? UI.chip('story', 's-pronto') : UI.chip('novo', 's-ideia')}</td></tr>`).join('')}</tbody></table></div>
            <p class="mudo nota">Dica: depois de publicar, cole o link do post (ou do vídeo) no calendário. O casamento pelo link é o mais seguro.</p>` : ''}`;
          const pubs = res.filter((r) => r.publico);
          if (pubs.length) prev.insertAdjacentHTML('beforeend', `<h4>Público</h4>${pubs.map((r) => `<p><b>${esc(r.rede || 'Rede a escolher')}</b>: ${r.publico.cidades.slice(0, 3).map(([c, v]) => `${esc(c)} ${String(v).replace('.', ',')}%`).join(', ')}${r.publico.idade.length ? `; maior faixa: ${esc(r.publico.idade.slice().sort((a, b) => (b[1] + b[2]) - (a[1] + a[2]))[0][0])} anos` : ''}.</p>`).join('')}`);
          btn.disabled = !(itens.length || linhasConta.length || pubs.length);
        };
        m.addEventListener('change', ler);
      },
    });
  }
  function confirmarCSV() {
    const m = $('.modal-fundo'), itens = m._itens || [], res = m._res || [], criar = $('#criar-novos')?.checked;
    // redes escolhidas para arquivos sem rede identificada
    const semRede = [];
    res.forEach((r, ri) => { const s = m.querySelector(`[data-rede-arq="${ri}"]`); (r.conta || []).forEach((c) => { if (!c.rede) { if (s?.value) c.rede = s.value; else if (m.querySelector(`[data-conta="${c._id}"]`)?.checked !== false) semRede.push(r.nome); } }); if (r.publico && !r.rede) { if (s?.value) r.rede = s.value; else semRede.push(r.nome); } });
    if (semRede.length) { alert('Escolha a rede de: ' + [...new Set(semRede)].join(', ')); return; }
    let at = 0, nv = 0, nc = 0;
    // Totais exatos (ex.: linha Total do YouTube) têm prioridade sobre somas dia a dia.
    for (const r of res) if (r.publico && r.rede) { db.publico = db.publico || {}; db.publico[r.rede] = { ...r.publico, atualizadoEm: U.hoje() }; nc++; }
    for (const c of res.flatMap((r) => r.conta || []).sort((a, b) => !!b.soma - !!a.soma)) {
      if (m.querySelector(`[data-conta="${c._id}"]`)?.checked === false) continue;
      if (!c.rede || !camposMet(c.rede).some(([k]) => k === c.campo)) continue;
      let r = db.metricas.find((x) => x.mes === c.mes && x.rede === c.rede);
      if (!r) { r = { mes: c.mes, rede: c.rede }; db.metricas.push(r); }
      r[c.campo] = c.valor; nc++;
    }
    const contStories = {};
    for (const i of itens) if (i.story && i.data) { const ch = i.data.slice(0, 7) + '|' + i.rede; contStories[ch] = (contStories[ch] || 0) + 1; }
    for (const [ch, n] of Object.entries(contStories)) { const [mes, rede] = ch.split('|'); let r = db.metricas.find((x) => x.mes === mes && x.rede === rede); if (!r) { r = { mes, rede }; db.metricas.push(r); } r.stories = n; nc++; }
    for (const i of itens) {
      const met = Object.fromEntries(Object.entries(i.metricas).filter(([, v]) => v !== '' && v != null));
      const link = i.ytId ? `https://youtu.be/${i.ytId}` : i.link;
      if (i.post) {
        const p = i.post;
        p.metricasRede = p.metricasRede || {};
        p.metricasRede[i.rede] = { ...met, importadoEm: U.hoje() };
        p.metricas = somarRedes(p.metricasRede);
        if (link && !(i.ytId ? idsYT(p).includes(i.ytId) : linksDo(p).includes(normLink(link)))) p.link = [p.link, link].filter(Boolean).join(' ');
        if (!(p.redes || []).includes(i.rede)) p.redes = [...(p.redes || []), i.rede];
        if (p.status !== 'Publicado' && p.status !== 'Cancelado') { p.status = 'Publicado'; p.publicadoEm = p.publicadoEm || new Date().toISOString(); }
        if (!p.hora && i.hora) p.hora = i.hora;
        if (!p.legenda && i.legenda) p.legenda = i.legenda;
        at++;
      } else if (criar && !i.story) {
        const formato = i.rede === 'YouTube' ? 'Vídeo no YouTube' : i.rede === 'Spotify' ? 'Episódio no Spotify' : /reel|video|vídeo/i.test(i.tipo) ? 'Reels' : /carrossel|carousel/i.test(i.tipo) ? 'Carrossel' : /stor/i.test(i.tipo) ? 'Stories' : 'Feed (imagem)';
        db.posts.push({ id: U.id(), criadoEm: new Date().toISOString(), titulo: ((i.titulo || i.legenda).split('\n')[0] || 'Post importado').slice(0, 80), data: i.data, hora: i.hora, redes: [i.rede], formato, status: 'Publicado', legenda: i.legenda, link, metricasRede: { [i.rede]: { ...met, importadoEm: U.hoje() } }, metricas: met, notas: 'Importado do arquivo da rede. Defina a linha editorial para entrar nas análises.' });
        nv++;
      }
    }
    db.importacoes = [...(db.importacoes || []), ...(m._secoes || []).map((x) => ({ id: U.id(), rede: x.rede, de: x.de, ate: x.ate, arquivos: x.arqs.map((a) => a.name), em: U.hoje() }))].slice(-60);
    salvar('Importa dados das redes'); UI.fechar(); UI.toast(`${at} posts atualizados, ${nv} criados, ${nc} números do perfil.`); render();
  }

  // ================== RELATÓRIOS ==================
  function vRelatorios() {
    const f = estado.filtros.rel || (estado.filtros.rel = { tipo: 'mensal', mes: U.mesAnterior(U.hoje().slice(0, 7)), ini: '', fim: '' });
    const per = periodoRel(f);
    return `
      <div class="barra filtros nao-imprime" data-filtro="rel">
        <select data-f="tipo">${[['mensal', 'Redes sociais: relatório do mês'], ['conselho', 'Redes sociais: por período (ex.: trimestre)'], ['demandas', 'Demandas: por período']].map(([v, t]) => `<option value="${v}"${f.tipo === v ? ' selected' : ''}>${t}</option>`).join('')}</select>
        ${f.tipo === 'mensal' ? `<input type="month" data-f="mes" value="${f.mes}">` : `<label>De <input type="date" data-f="ini" value="${per.ini}"></label><label>até <input type="date" data-f="fim" value="${per.fim}"></label>
          <span class="atalhos">${atalhosPeriodo()}</span>`}
        <span class="espaco"></span><button class="btn" data-acao="copiar-relatorio">Copiar resumo em texto</button><button class="btn prim" data-acao="imprimir">Imprimir / salvar PDF</button>
      </div>
      ${leitor ? '' : '<p class="mudo nao-imprime nota">Os textos com fundo tracejado podem ser editados direto no relatório antes de imprimir.</p>'}
      <div class="folha" id="relatorio">${f.tipo === 'mensal' ? relMensal(f.mes) : relConselho(per.ini, per.fim, f.tipo === 'demandas' ? 'demandas' : 'redes')}</div>`;
  }
  function periodoRel(f) {
    if (f.tipo === 'mensal') return { ini: f.mes + '-01', fim: U.addDias(U.mesSeguinte(f.mes) + '-01', -1) };
    const h = U.hoje();
    return { ini: f.ini || U.mesAnterior(U.mesAnterior(U.mesAnterior(h.slice(0, 7)))) + '-01', fim: f.fim || U.addDias(h.slice(0, 7) + '-01', -1) };
  }
  function atalhosPeriodo() {
    const a = +U.hoje().slice(0, 4), q = Math.floor((+U.hoje().slice(5, 7) - 1) / 3);
    const tri = (ano, t) => [`${ano}-${String(t * 3 + 1).padStart(2, '0')}-01`, U.addDias(`${t === 3 ? ano + 1 : ano}-${String(t === 3 ? 1 : t * 3 + 4).padStart(2, '0')}-01`, -1)];
    const [pi, pf] = q === 0 ? tri(a - 1, 3) : tri(a, q - 1);
    const mp = U.mesAnterior(U.hoje().slice(0, 7));
    return `<button class="link" data-acao="periodo" data-ini="${mp}-01" data-fim="${U.addDias(U.hoje().slice(0, 7) + '-01', -1)}">mês passado</button> · <button class="link" data-acao="periodo" data-ini="${pi}" data-fim="${pf}">último trimestre</button> · <button class="link" data-acao="periodo" data-ini="${a}-01-01" data-fim="${a}-06-30">1º semestre</button> · <button class="link" data-acao="periodo" data-ini="${a}-01-01" data-fim="${a}-12-31">ano de ${a}</button> · <button class="link" data-acao="periodo" data-ini="${a - 1}-01-01" data-fim="${a - 1}-12-31">ano de ${a - 1}</button>`;
  }
  const cabRel = (titulo, sub) => `<header class="rel-cab"><div><h1>${esc(titulo)}</h1><p>${esc(sub)}</p></div><img src="assets/logo.svg" alt="Igreja Presbiteriana em Jardim Camburi"></header>`;
  const editavel = (k, ph) => (leitor ? (db.relNotas?.[k] ? `<div class="nota-rel pre">${esc(db.relNotas[k])}</div>` : '')
    : `<div class="editavel" contenteditable="true" data-rel="${esc(k)}" data-ph="${esc(ph)}">${esc(db.relNotas?.[k] || '')}</div>`);
  // Seguidores: o Meta não entrega o histórico mês a mês, então o acompanhamento começa quando o número passa a ser registrado.
  function notaSeguidores(mesIni, mesFim) {
    const comSeg = db.metricas.filter((x) => x.seguidores !== '' && x.seguidores != null && !isNaN(x.seguidores)).map((x) => x.mes).sort();
    const primeiro = comSeg[0];
    if (primeiro && primeiro < mesIni) return '';
    const txt = !primeiro || primeiro > mesFim
      ? 'O número de seguidores ainda não era registrado neste período. Como o Meta não informa o histórico mês a mês, o acompanhamento começa a partir de agora, e o crescimento aparecerá nos próximos relatórios.'
      : `O número de seguidores passou a ser registrado em ${U.nomeMes(primeiro)}. Como o Meta não informa o histórico mês a mês, ainda não há comparação com os meses anteriores; o crescimento aparecerá nos próximos relatórios.`;
    return `<p class="mudo nota">${txt}</p>`;
  }
  function relMensal(mes) {
    const posts = db.posts.filter((p) => (p.data || '').startsWith(mes) && p.status === 'Publicado');
    const n = db.meses[mes] || {};
    const reg = (r, m) => db.metricas.find((x) => x.mes === m && x.rede === r) || {};
    const ant = U.mesAnterior(mes);
    const linhaVar = (a, b) => { const v = U.pct(a, b); return v == null ? '<td class="n mudo">—</td>' : `<td class="n ${v >= 0 ? 'sobe' : 'desce'}">${v >= 0 ? '+' : ''}${v.toFixed(1).replace('.', ',')}%</td>`; };
    const ultimos = []; let x = mes; for (let i = 0; i < 6; i++) { ultimos.unshift(x); x = U.mesAnterior(x); }
    const temNum = (v) => v !== '' && v != null && !isNaN(v);
    // Só entram as redes com algum número neste mês ou no anterior
    const comDados = (r) => !!reg(r, mes).obs || [mes, ant].some((m) => Object.entries(reg(r, m)).some(([k, v]) => !['mes', 'rede', 'obs'].includes(k) && temNum(v)));
    const redesOk = REDES_MET().filter(comDados), semDados = REDES_MET().filter((r) => !comDados(r));
    const meta = redesOk.filter((r) => ['Instagram', 'Facebook'].includes(r)), outras = redesOk.filter((r) => !meta.includes(r) && r !== 'Google'), google = redesOk.includes('Google');
    const listaNomes = (l) => l.map(nomeRede).join(', ').replace(/, ([^,]*)$/, ' e $1');
    const termosHTML = (t) => (t ? `<p class="obs-rede termos"><b>Como procuraram a igreja no Google:</b> ${esc(t)}</p>` : '');
    const tabelaRede = (r) => `<h3>${esc(nomeRede(r))}</h3><table class="tabela"><thead><tr><th>Métrica</th><th class="n">${esc(U.nomeMes(ant))}</th><th class="n">${esc(U.nomeMes(mes))}</th><th class="n">Variação</th></tr></thead><tbody>
        ${camposMet(r).filter(([k]) => temNum(reg(r, mes)[k]) || temNum(reg(r, ant)[k])).map(([k, l]) => `<tr><td>${esc(l)}${explica(r, k) ? `<br><small class="mudo explica">${esc(explica(r, k))}</small>` : ''}</td><td class="n">${U.num(reg(r, ant)[k])}</td><td class="n"><b>${U.num(reg(r, mes)[k])}</b></td>${linhaVar(reg(r, mes)[k], reg(r, ant)[k])}</tr>`).join('')}</tbody></table>${reg(r, mes).obs ? `<p class="obs-rede"><b>Observação:</b> ${esc(reg(r, mes).obs)}</p>` : ''}${termosHTML(reg(r, mes).termos)}`;
    // Evolução de seguidores: tabela com os meses que têm registro; gráfico só para redes com 2 ou mais meses
    const mesesSeg = ultimos.filter((m) => db.config.redes.some((r) => temNum(reg(r, m).seguidores)));
    const redesSeg = db.config.redes.filter((r) => mesesSeg.some((m) => temNum(reg(r, m).seguidores)));
    const evolucao = !mesesSeg.length ? '' : `<section class="${mesesSeg.length < 2 ? 'nao-imprime' : ''}"><h2>Evolução de seguidores</h2>
      <div class="mets">${redesSeg.map((r) => { const vs = mesesSeg.map((m) => [m, reg(r, m).seguidores]).filter(([, v]) => temNum(v)); const [m0, v0] = vs[0], [m1, v1] = vs[vs.length - 1]; const d = vs.length > 1 ? v1 - v0 : null;
        const rot = (m) => `${U.MESES[+m.slice(5) - 1].slice(0, 3).toLowerCase()}/${m.slice(2, 4)}`;
        return cartaoMet(U.num(v1), `${r === 'YouTube' ? 'Inscritos' : 'Seguidores'} no ${r}`, d == null ? `Registrado em ${rot(m1)}.` : `${d >= 0 ? '+' : ''}${U.num(d)} desde ${rot(m0)}.`, vs.length > 1 ? vs.map(([m, v]) => `${rot(m)} ${U.num(v)}`).join(' · ') : ''); }).join('')}</div>
      ${mesesSeg.length < 2 ? '<p class="mudo nota">A comparação e o gráfico de evolução aparecem a partir do segundo mês registrado.</p>'
        : `<div class="graficos">${redesSeg.filter((r) => mesesSeg.filter((m) => temNum(reg(r, m).seguidores)).length > 1).map((r) => UI.barras(mesesSeg.map((m) => ({ rotulo: U.MESES[+m.slice(5) - 1].slice(0, 3), dica: U.nomeMes(m), valor: reg(r, m).seguidores })), { titulo: r, altura: 140 })).join('')}</div>`}</section>`;
    return `${cabRel('Relatório de redes sociais', U.nomeMesCap(mes))}
      <section><h2>Resumo</h2><div class="kpis rel">
        <div class="kpi"><strong>${posts.filter((p) => p.formato !== 'Stories').length}</strong><span>posts e vídeos publicados</span></div>
        ${(() => { const im = db.config.redes.map((r) => reg(r, mes).stories).filter(temNum).map(Number); const st = im.length ? Math.max(...im) : posts.filter((p) => p.formato === 'Stories').reduce((t, p) => t + (+p.qtdStories || 0), 0); return st ? `<div class="kpi"><strong>${U.num(st)}</strong><span>stories publicados</span></div>` : ''; })()}
        ${db.config.redes.filter((r) => temNum(reg(r, mes).seguidores)).map((r) => { const v = reg(r, mes).seguidores; const d = v !== '' && v != null && reg(r, ant).seguidores ? v - reg(r, ant).seguidores : null; return `<div class="kpi"><strong>${U.num(v)}</strong><span>${r === 'YouTube' ? 'inscritos' : 'seguidores'} no ${esc(r)}${d != null ? ` (${d >= 0 ? '+' : ''}${U.num(d)})` : ''}</span></div>`; }).join('')}
      </div>${notaSeguidores(mes, mes)}</section>
      ${meta.length ? `<section><h2>Instagram e Facebook</h2>${meta.map(tabelaRede).join('')}</section>` : ''}
      <section><h2>Posts com melhor desempenho</h2>${tabelaPosts(posts, 5)}</section>
      ${resumoPorChave(posts) ? `<section><h2>O que funcionou melhor</h2>${resumoPorChave(posts)}</section>` : ''}
      ${outras.length ? `<section><h2>${esc(listaNomes(outras))}</h2>${outras.map(tabelaRede).join('')}</section>` : ''}
      ${google ? `<section><h2>Google Meu Negócio</h2><p class="mudo nota">Como as pessoas encontram a igreja quando procuram no Google e no Google Maps.</p>${tabelaRede('Google').replace(/^<h3>[^<]*<\/h3>/, '')}</section>` : ''}
      ${semDados.length ? `<p class="mudo nota">Sem números registrados neste mês: ${semDados.map((r) => esc(nomeRede(r))).join(', ')}.</p>` : ''}
      ${evolucao}
      ${publicoHTML() ? `<section><h2>Quem nos acompanha</h2>${publicoHTML()}</section>` : ''}
      <section class="${n.funcionou || n.naoFuncionou || n.proximos ? '' : 'nao-imprime'}"><h2>Análise</h2>
        <h3>O que deu certo</h3><p class="pre">${esc(n.funcionou || '—')}</p>
        <h3>O que não funcionou</h3><p class="pre">${esc(n.naoFuncionou || '—')}</p>
        <h3>Próximos passos</h3><p class="pre">${esc(n.proximos || '—')}</p></section>`;
  }
  // Links de um post, com o nome da rede de cada um (para clicar no relatório).
  const linksPost = (p) => String(p.link || '').split(/[\s,;]+/).filter((u) => /^https?:\/\//.test(u)).map((u) => ({ u, rede: /instagram/.test(u) ? 'Instagram' : /facebook|fb\./.test(u) ? 'Facebook' : /youtu/.test(u) ? 'YouTube' : /spotify/.test(u) ? 'Spotify' : 'Link' }));
  const alcanceDe = (p) => { const a = Number(p.metricas?.alcance), v = Number(p.metricas?.visualizacoes); return a > 0 ? a : v > 0 ? v : null; };
  // Cartão de uma métrica: número, nome e o que ele quer dizer
  function cartaoMet(valor, nome, texto, detalhe = '') {
    return `<div class="met" data-texto="${esc(`- ${nome}: ${valor.replace(/<[^>]+>/g, '')}${detalhe ? ` (${detalhe})` : ''}${texto ? ` — ${texto}` : ''}`)}"><strong>${valor}</strong><b>${esc(nome)}</b>${texto ? `<p>${esc(texto)}</p>` : ''}${detalhe ? `<small class="mudo">${esc(detalhe)}</small>` : ''}</div>`;
  }
  const pct = (v) => String(Math.round(Number(v) * 10) / 10).replace('.', ',') + '%';
  // Barras horizontais simples (uma cor só; o rótulo e o número ficam escritos ao lado)
  const barrasPub = (itens, max) => `<div class="pb-barras">${itens.map(([n, v]) => `<div class="pb-linha" data-texto="${esc(`  ${n}: ${pct(v)}`)}"><span class="pb-nome">${esc(n)}</span><span class="pb-trilho"><i style="width:${Math.max(2, Number(v) / max * 100)}%"></i></span><span class="pb-v">${pct(v)}</span></div>`).join('')}</div>`;
  function publicoHTML() {
    const pub = db.publico || {}, redes = [...db.config.redes.filter((r) => pub[r]), ...Object.keys(pub).filter((r) => !db.config.redes.includes(r))].filter((r) => pub[r] && ((pub[r].cidades || []).length || (pub[r].idade || []).length || pub[r].genero));
    if (!redes.length) return '';
    const cartoes = redes.map((r) => { const x = pub[r]; const idade = x.idade || [];
      let mul = null; if (x.genero) mul = Number(x.genero[0]); else if (idade.length) { const tot = idade.reduce((s, [, w, m]) => s + (Number(w) || 0) + (Number(m) || 0), 0) || 100; mul = idade.reduce((s, [, w]) => s + (Number(w) || 0), 0) / tot * 100; }
      const faixas = idade.map(([f, w, m]) => [f, (Number(w) || 0) + (Number(m) || 0)]); const maxF = Math.max(...faixas.map((f) => f[1]), 1);
      const principal = faixas.length ? faixas.reduce((a, b) => (b[1] > a[1] ? b : a)) : null;
      const cid = (x.cidades || []).slice(0, 5); const pais = (x.paises || [])[0];
      return `<div class="pub-rede"><h3>${esc(r)} <small class="mudo">dados de ${U.fmt(x.atualizadoEm, { ano: true })}</small></h3>
        ${mul != null ? `<div class="pb-bloco"><b class="pb-tit">Gênero</b><p class="pb-ajuda" data-texto="">Quem segue o perfil, por gênero.</p>
          <div class="pb-genero" data-texto="${esc(`Gênero: ${pct(mul)} mulheres e ${pct(100 - mul)} homens.`)}"><span class="pb-m" style="width:${mul}%"></span><span class="pb-h" style="width:${100 - mul}%"></span></div>
          <div class="pb-leg"><span><i class="pb-m"></i>Mulheres <b>${pct(mul)}</b></span><span><i class="pb-h"></i>Homens <b>${pct(100 - mul)}</b></span></div></div>` : ''}
        ${faixas.length ? `<div class="pb-bloco"><b class="pb-tit">Idade</b><p class="pb-ajuda" data-texto="${esc(`Idade (maior grupo: ${principal[0]} anos):`)}">A maior parte tem entre <b>${esc(principal[0])} anos</b>.</p>${barrasPub(faixas.map(([f, v]) => [f + ' anos', v]), maxF)}</div>` : ''}
        ${x.horarios ? `<div class="pb-bloco"><b class="pb-tit">Quando estão mais on-line</b><p class="pb-ajuda" data-texto="${esc('Quando estão mais on-line: ' + x.horarios)}">${esc(x.horarios)}</p></div>` : ''}
        ${cid.length ? `<div class="pb-bloco"><b class="pb-tit">Principais cidades</b><p class="pb-ajuda" data-texto="Principais cidades:">De onde são as pessoas que seguem.</p>${barrasPub(cid, Math.max(...cid.map((c) => Number(c[1])), 1))}</div>` : ''}
        ${pais ? `<p class="pb-ajuda" data-texto="${esc(`${pct(pais[1])} no ${pais[0]}.`)}"><b>${pct(pais[1])}</b> estão no ${esc(pais[0])}${(x.paises || []).length > 1 ? `; os demais, em ${(x.paises || []).slice(1, 3).map((p) => esc(p[0])).join(', ')} e outros países` : ''}.</p>` : ''}
      </div>`; });
    return `<div class="pub-redes">${cartoes.join('')}</div>`;
  }
  function relConselho(ini, fim, parte = 'redes') {
    const R = parte === 'redes';
    const dentro = (d) => d && d >= ini && d <= fim;
    const pubs = db.posts.filter((p) => p.status === 'Publicado' && dentro(p.data));
    const ehStory = (p) => p.formato === 'Stories';
    const posts = pubs.filter((p) => !ehStory(p));
    const mesIni = ini.slice(0, 7), mesFim = fim.slice(0, 7);
    const meses = []; for (let m = mesIni; m <= mesFim; m = U.mesSeguinte(m)) meses.push(m);
    const reg = (r, m) => db.metricas.find((x) => x.mes === m && x.rede === r) || {};
    const temNum = (v) => v !== '' && v != null && !isNaN(v);
    // Stories: no culto são vários stories, mas no calendário ficam como um registro só (um dia de stories).
    // Conta pelo número importado do Meta; se não houver, pela quantidade informada em cada registro; sem ela, pelos dias com stories.
    const storyPosts = pubs.filter(ehStory);
    const qtdDe = (l) => l.reduce((s, p) => s + (Number(p.qtdStories) || 0), 0);
    const semQtd = (l) => l.filter((p) => !(Number(p.qtdStories) > 0)).length;
    const diasDe = (l) => new Set(l.map((p) => p.data)).size;
    const importadoRede = (r) => { const v = meses.map((m) => reg(r, m).stories).filter(temNum); return v.length ? v.reduce((a, b) => a + Number(b), 0) : null; };
    const storiesRede = (r) => {
      const imp = importadoRede(r); if (imp != null) return U.num(imp);
      const l = storyPosts.filter((p) => (p.redes || []).includes(r)); if (!l.length) return '—';
      const q = qtdDe(l), dias = diasDe(l);
      return q ? `${U.num(q)}${semQtd(l) ? '+' : ''} <small class="mudo">em ${dias} ${dias === 1 ? 'dia' : 'dias'}</small>` : `${dias} ${dias === 1 ? 'dia' : 'dias'}`;
    };
    const imps = db.config.redes.map(importadoRede).filter((v) => v != null);
    const diasStories = diasDe(storyPosts), qtdStories = qtdDe(storyPosts), faltaQtd = semQtd(storyPosts);
    const kpiStories = imps.length ? { n: U.num(Math.max(...imps)), t: 'stories publicados (dados do Meta)' }
      : qtdStories ? { n: U.num(qtdStories) + (faltaQtd ? '+' : ''), t: `stories em ${diasStories} ${diasStories === 1 ? 'dia' : 'dias'} de culto e programação` }
      : { n: String(diasStories), t: diasStories === 1 ? 'dia com stories' : 'dias com stories (cultos e programações)' };
    const totalStories = storyPosts.length + imps.length;
    const dems = db.demandas.filter((d) => !d.avulsa && dentro(pedidoEm(d)));
    const ent = db.demandas.filter((d) => d.status === 'Concluída' && dentro((d.concluidaEm || '').slice(0, 10))).sort((a, b) => (a.concluidaEm || '').localeCompare(b.concluidaEm || ''));
    const and = db.demandas.filter((d) => ABERTAS.includes(d.status) && pedidoEm(d) <= fim).sort((a, b) => (a.prazoPublicacao || '9').localeCompare(b.prazoPublicacao || '9'));
    const foraPrazo = dems.filter(foraDoPrazo).length;
    // Uma linha por demanda: entregues no período primeiro (por data de entrega), depois as que estão em andamento (por prazo)
    const lista = [...ent, ...and.filter((d) => !ent.includes(d))];
    const eventosDiv = db.eventos.filter((e) => dentro(e.data) && e.tipo === 'evento');
    const divulgados = eventosDiv.filter((e) => db.posts.some((p) => p.eventoId === e.id && p.status === 'Publicado'));
    const conta = (lista, chave) => { const o = {}; lista.forEach((x) => { const k = chave(x); if (k) o[k] = (o[k] || 0) + 1; }); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
    const segIni = (r) => { let m = mesIni, v; for (let i = 0; i < 3 && !temNum(v); i++) { m = U.mesAnterior(m); v = reg(r, m).seguidores; } return temNum(v) ? v : reg(r, mesIni).seguidores; };
    const segFim = (r) => db.metricas.filter((x) => x.rede === r && x.mes <= mesFim && x.mes >= mesIni && temNum(x.seguidores)).sort((a, b) => b.mes.localeCompare(a.mes))[0]?.seguidores;
    const k = `conselho:${ini}:${fim}`;
    const tab = (cab, linhas, classe = 'compacta') => `<table class="tabela ${classe}"><thead><tr>${cab.map((c, i) => `<th${i && /^n:/.test(c) ? ' class="n"' : ''}>${esc(c.replace(/^n:/, ''))}</th>`).join('')}</tr></thead><tbody>${linhas.map((l) => `<tr>${l.map((c, i) => `<td${i && /^n:/.test(cab[i]) ? ' class="n"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

    // Números das redes no período (soma dos meses; seguidores = último registrado)
    const numerosRede = (r) => {
      const campos = camposMet(r).filter(([c]) => !['seguidores', 'stories'].includes(c) && meses.some((m) => temNum(reg(r, m)[c])));
      const obs = meses.map((m) => reg(r, m).obs).filter(Boolean), termos = meses.map((m) => reg(r, m).termos).filter(Boolean);
      const obsHTML = (obs.length ? `<p class="obs-rede"><b>Observação:</b> ${obs.map(esc).join(' ')}</p>` : '') + (termos.length ? `<p class="obs-rede termos"><b>Como procuraram a igreja no Google:</b> ${termos.map(esc).join('; ')}</p>` : '');
      if (!campos.length) return obsHTML ? `<h3>${esc(nomeRede(r))}</h3>${obsHTML}` : '';
      const porMes = meses.length > 1 && meses.length <= 6;
      const cab = ['Métrica', ...(porMes ? meses.map((m) => 'n:' + U.MESES[+m.slice(5) - 1].slice(0, 3)) : []), 'n:' + (meses.length > 1 ? 'Total' : U.nomeMes(mesIni))];
      return `<h3>${esc(nomeRede(r))}</h3><div class="mets">${campos.map(([c, l]) => { const vs = meses.map((m) => reg(r, m)[c]); const ok = vs.filter(temNum); const tot = NAO_SOMA.includes(c) ? Number(ok[ok.length - 1]) : ok.reduce((a, b) => a + Number(b), 0);
        return cartaoMet(U.num(Math.round(tot * 10) / 10), l, explica(r, c), porMes ? meses.map((m, i) => `${U.MESES[+m.slice(5) - 1].slice(0, 3)} ${U.num(vs[i])}`).join(' · ') : ''); }).join('')}</div>${obsHTML}`;
    };
    // Assuntos tratados
    const porLinha = {}; posts.forEach((p) => { const l = p.linha || '(sem linha editorial definida)'; (porLinha[l] = porLinha[l] || []).push(p); });
    const nomeData = (id) => { for (let a = +ini.slice(0, 4); a <= +fim.slice(0, 4); a++) { const d = datasAno(a).find((x) => x.id === id); if (d) return d.nome.split(' — ')[0]; } return ''; };
    const datasTrab = [...new Set(posts.map((p) => p.dataComemorativa && nomeData(p.dataComemorativa)).filter(Boolean))];
    const minDoPost = (p) => { const d = p.demandaId && db.demandas.find((x) => x.id === p.demandaId); if (d) return nomeMin(d); const e = p.eventoId && db.eventos.find((x) => x.id === p.eventoId); return e?.ministerio || ''; };
    const minPosts = conta(posts, minDoPost);

    return `${cabRel(R ? 'Relatório de redes sociais' : 'Relatório de demandas', `Período: ${U.fmt(ini, { ano: true })} a ${U.fmt(fim, { ano: true })}`)}
      <section><h2>Resumo do período</h2><div class="kpis rel">
        ${R ? `<div class="kpi"><strong>${posts.length}</strong><span>publicações (feed, vídeos e episódios)</span></div>
        <div class="kpi"><strong>${kpiStories.n}</strong><span>${kpiStories.t}</span></div>
        <div class="kpi"><strong>${divulgados.length}</strong><span>de ${eventosDiv.length} programações divulgadas</span></div>`
        : `<div class="kpi"><strong>${dems.length}</strong><span>demandas recebidas</span></div>
        <div class="kpi"><strong>${ent.length}</strong><span>artes, materiais e demandas entregues</span></div>
        <div class="kpi"><strong>${and.length}</strong><span>em andamento</span></div>
        ${foraPrazo ? `<div class="kpi"><strong>${foraPrazo}</strong><span>solicitadas com menos de ${db.config.prazoMinimoDias} dias de antecedência</span></div>` : ''}`}
      </div>
      ${editavel(k + (R ? ':intro' : ':intro-dem'), 'Escreva aqui uma apresentação breve do período (opcional).')}</section>

      ${R ? `
      <section><h2>Redes sociais</h2>
        <h3>Seguidores e publicações</h3>
        ${tab(['Rede', 'n:Início', 'n:Fim', 'n:Crescimento', 'n:Publicações', 'n:Stories'], db.config.redes.map((r) => { const antes = db.metricas.some((x) => x.rede === r && x.mes < mesIni && temNum(x.seguidores)), b = segFim(r), a0 = segIni(r), um = !antes && db.metricas.filter((x) => x.rede === r && x.mes >= mesIni && x.mes <= mesFim && temNum(x.seguidores)).length < 2, a = um ? null : a0, d = temNum(a) && temNum(b) ? b - a : null; return [esc(r), U.num(a), U.num(b), d == null ? '—' : (d >= 0 ? '+' : '') + U.num(d), String(posts.filter((p) => (p.redes || []).includes(r)).length), storiesRede(r)]; }), '')}
        ${notaSeguidores(mesIni, mesFim)}
        ${REDES_MET().map(numerosRede).join('') ? `<h3 class="sub">Números do período</h3>${REDES_MET().map(numerosRede).join('')}` : ''}
        <h3>Formatos publicados</h3>
        ${pubs.length || totalStories ? tab(['Formato', 'n:Quantidade'], [...conta(posts, (p) => p.formato || 'Outro'), ].map(([f, n]) => [esc(f), String(n)]).concat(totalStories ? [[imps.length ? 'Stories' : `Stories <small class="mudo">(${diasStories} ${diasStories === 1 ? 'dia' : 'dias'})</small>`, qtdStories ? kpiStories.n : '—']] : [])) : '<p class="mudo">Nenhuma publicação registrada.</p>'}
        ${!imps.length && faltaQtd ? `<p class="mudo nota nao-imprime">${faltaQtd === 1 ? '1 registro de stories está' : `${faltaQtd} registros de stories estão`} sem a quantidade. Abra o post de stories no calendário e preencha "Quantos stories?" (ou importe os números do Meta em Métricas) para o relatório mostrar o total.</p>` : ''}
      </section>

      ${publicoHTML() ? `<section><h2>Quem nos acompanha</h2>${publicoHTML()}</section>` : ''}

      <section><h2>Assuntos tratados</h2>
        ${Object.keys(porLinha).length ? tab(['Linha editorial', 'n:Publicações', 'Exemplos'], Object.entries(porLinha).sort((a, b) => b[1].length - a[1].length).map(([l, ps]) => [esc(l), String(ps.length), esc(ps.slice(0, 3).map((p) => p.titulo).join('; ')) ])) : '<p class="mudo">Nenhuma publicação no período.</p>'}
        ${datasTrab.length ? `<p><b>Datas e campanhas trabalhadas:</b> ${datasTrab.map(esc).join(', ')}.</p>` : ''}
        ${minPosts.length ? `<p><b>Ministérios e sociedades contemplados nas publicações:</b> ${minPosts.map(([m, n]) => `${esc(m)} (${n})`).join(', ')}.</p>` : ''}
        ${editavel(k + ':assuntos', 'Comentário sobre os assuntos do período (opcional).')}
      </section>

      ` : ''}
      ${R ? '' : `
      <section><h2>Demandas</h2>
        <p>${dems.length ? `Foram recebidas <b>${dems.length}</b> ${dems.length === 1 ? 'demanda' : 'demandas'} no período${foraPrazo ? `, ${foraPrazo === 1 ? 'sendo que' : 'das quais'} <b>${foraPrazo}</b> ${foraPrazo === 1 ? 'chegou' : 'chegaram'} com menos de ${db.config.prazoMinimoDias} dias de antecedência` : ''}.` : 'Nenhuma demanda recebida no período.'}
          ${ent.length ? ` ${ent.length === 1 ? 'Foi entregue' : 'Foram entregues'} <b>${ent.length}</b> ${ent.length === 1 ? 'item' : 'itens'}: ${conta(ent, (d) => nomeTipoCurto(d.tipo)).map(([t, n]) => `${esc(t.toLowerCase())} (${n})`).join(', ')}.` : ''}</p>
        ${lista.length ? `<h3>Demandas do período</h3>${tab(['Demanda', 'Ministério', 'Solicitado em', 'Situação'], lista.map((d) => {
          const entregue = d.status === 'Concluída';
          const resumo = [nomeTipoCurto(d.tipo), (d.objetivo || d.textoBase || '').replace(/\s+/g, ' ').trim(), d.quantidade ? `quantidade: ${d.quantidade}` : '', foraDoPrazo(d) ? 'solicitada fora do prazo mínimo' : ''].filter(Boolean);
          const curto = (t) => (t.length > 140 ? t.slice(0, 137).replace(/\s\S*$/, '') + '…' : t);
          const situacao = entregue ? `<b>Entregue</b> ${U.fmt(d.concluidaEm)}` : `${esc(d.status)}${d.prazoPublicacao ? `<br><small class="mudo">${esc(rotuloPrazo(d).toLowerCase())} ${U.fmt(d.prazoPublicacao)}</small>` : ''}`;
          return [`<b>${esc(d.titulo)}</b><br><small class="mudo">${resumo.map((t) => esc(curto(t))).join(' · ')}</small>` + linksRel(d), esc(nomeMin(d)), `<span class="nw">${d.avulsa ? '<small class="mudo">sem solicitação formal</small>' : U.fmt(pedidoEm(d))}</span>`, `<span class="nw">${situacao}</span>`];
        }))}` : ''}
        ${(() => { const pm = {}; [...dems, ...ent].forEach((d) => { const m = nomeMin(d); pm[m] = pm[m] || { rec: new Set(), ent: new Set() }; if (dems.includes(d)) pm[m].rec.add(d.id); if (ent.includes(d)) pm[m].ent.add(d.id); });
          return Object.keys(pm).length ? `<h3>Por ministério e sociedade</h3>${tab(['Ministério', 'n:Recebidas', 'n:Entregues'], Object.entries(pm).sort((a, b) => b[1].rec.size + b[1].ent.size - a[1].rec.size - a[1].ent.size).map(([m, v]) => [esc(m), String(v.rec.size), String(v.ent.size)]))}` : ''; })()}
        ${editavel(k + ':producoes', 'Comentário sobre as demandas e produções do período (opcional).')}
      </section>

      `}
      ${R ? `
      <section><h2>Destaques</h2>${tabelaPosts(posts, 5)}${editavel(k + ':destaques', 'Comente os destaques: campanhas, coberturas, retorno da igreja…')}</section>
      ${meses.some((m) => db.meses[m] && (db.meses[m].funcionou || db.meses[m].naoFuncionou)) ? `<section><h2>Aprendizados registrados</h2>${meses.filter((m) => db.meses[m] && (db.meses[m].funcionou || db.meses[m].naoFuncionou)).map((m) => `<h3>${U.nomeMesCap(m)}</h3>${db.meses[m].funcionou ? `<p class="pre"><b>Deu certo:</b> ${esc(db.meses[m].funcionou)}</p>` : ''}${db.meses[m].naoFuncionou ? `<p class="pre"><b>A melhorar:</b> ${esc(db.meses[m].naoFuncionou)}</p>` : ''}`).join('')}</section>` : ''}
      <section><h2>Próximos passos e solicitações ao Conselho</h2>${editavel(k + ':proximos', 'Planos para o próximo período, necessidades (equipamentos, voluntários, aprovações)…')}</section>
      <section class="quebra"><h2>Anexo: publicações do período</h2>${posts.length ? (() => {
        const lin = [...posts].sort((a, b) => a.data.localeCompare(b.data)).map((p) => { const ls = linksPost(p), al = alcanceDe(p), en = engaj(p);
          return [`<span class="nw">${U.fmt(p.data)}</span>`, (ls.length ? `<a href="${esc(ls[0].u)}" target="_blank" rel="noopener">${esc(p.titulo)}</a>` : esc(p.titulo)) + (ls.length > 1 ? ` <small>${ls.slice(1).map((l) => `<a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.rede)}</a>`).join(' · ')}</small>` : ''), esc(p.linha || ''), esc((p.redes || []).join(', ')), esc(p.formato || ''), al == null ? '—' : U.num(al), al == null && !en ? '—' : U.num(en)]; });
        const comRes = posts.filter((p) => alcanceDe(p) != null);
        const med = (f) => (comRes.length ? U.num(Math.round(comRes.reduce((s, p) => s + f(p), 0) / comRes.length)) : '—');
        return tab(['Data', 'Publicação', 'Linha', 'Redes', 'Formato', 'n:Alcance', 'n:Interações'], lin) + (comRes.length ? `<p class="media-rel"><b>Média por publicação</b> (${comRes.length} com resultados importados): alcance ${med(alcanceDe)} e ${med(engaj)} interações.</p>` : '') + '<p class="mudo nota">Clique no título para abrir a publicação. Alcance usa o número de visualizações quando o alcance não existe (vídeos e episódios).</p>';
      })() : '<p class="mudo">Nenhuma publicação registrada.</p>'}</section>
      ` : `
      ${(() => {
        const ate = fim < U.hoje() ? fim : U.hoje();
        const fixas = rotinas().filter((r) => r.noRelatorio).map((r) => ({ r, oc: ocorrencias(r, ate).filter((d) => d >= ini) })).filter((x) => x.oc.length);
        if (!fixas.length) return '';
        return `<section class="junto"><h2>Produções fixas</h2><p class="mudo" data-texto="">Tarefas que se repetem toda semana ou todo mês. ✓ feito · ✗ não feito.</p>
          ${fixas.map(({ r, oc }) => { const f = oc.filter((d) => r.feitos?.[d]);
            return `<div class="fixa"><h3>${esc(r.titulo)}</h3><p data-texto="${esc(`${f.length} de ${oc.length} feitas (${descRotina(r).toLowerCase()}).${f.length < oc.length ? ` Não feitas: ${oc.filter((d) => !r.feitos?.[d]).map((d) => U.fmt(d)).join(', ')}.` : ''}`)}"><b>${f.length} de ${oc.length}</b> ${oc.length === 1 ? 'feita' : 'feitas'} no período <span class="mudo">· ${esc(descRotina(r))}</span></p>
              <div class="fixa-datas">${oc.map((d) => `<span class="${r.feitos?.[d] ? 'ok' : 'nao'}">${r.feitos?.[d] ? '✓' : '✗'} ${U.fmt(d)}</span>`).join('')}</div></div>`; }).join('')}
        </section>`;
      })()}
      <section><h2>Próximos passos</h2>${editavel(k + ':proximos-dem', 'Combinados, prazos e ajustes no fluxo de solicitações para o próximo período…')}</section>
      `}`;
  }
  // Links da entrega no relatório: clicáveis na tela, com o endereço no texto copiado e no papel
  function linksRel(d) {
    const ls = (d.links || []).filter((l) => l && l.url);
    return ls.length ? `<br><small class="links-rel">Links: ${ls.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.rotulo || 'Link')}</a>`).join(' · ')}</small>` : '';
  }
  function textoCelula(c) {
    if (!c.querySelector('.links-rel a, br, .selo-melhor')) return c.textContent.trim();
    const k = c.cloneNode(true);
    k.querySelectorAll('.selo-melhor').forEach((x) => { x.textContent = ' (melhor resultado)'; });
    k.querySelectorAll('.links-rel').forEach((sm) => { if (sm.previousElementSibling?.tagName === 'BR') sm.previousElementSibling.remove(); sm.textContent = ' — Links: ' + [...sm.querySelectorAll('a')].map((a) => `${a.textContent.trim()}: ${a.getAttribute('href')}`).join(' · '); });
    k.querySelectorAll('br').forEach((b) => b.replaceWith(' · '));
    return k.textContent.replace(/\s+/g, ' ').trim();
  }
  function textoRelatorio() {
    const el = $('#relatorio'); if (!el) return '';
    const linhas = [];
    el.querySelectorAll('h1,h2,h3,h4,p,.kpi,tr,.editavel,[data-texto]').forEach((n) => {
      if (n.matches('[data-texto]')) { if (n.dataset.texto && !n.parentElement.closest('[data-texto]')) linhas.push(n.dataset.texto); return; }
      if (n.closest('details') || n.closest('[data-texto]')) return;
      if (n.matches('.kpi')) linhas.push(`• ${n.querySelector('strong').textContent} ${n.querySelector('span').textContent}`);
      else if (n.matches('h1')) linhas.push(`*${n.textContent.trim()}*`);
      else if (n.matches('h2')) linhas.push(`\n*${n.textContent.trim()}*`);
      else if (n.matches('h3, h4')) linhas.push(`_${n.textContent.trim()}_`);
      else if (n.matches('tr')) { if (n.closest('thead')) return; linhas.push('- ' + [...n.children].map(textoCelula).filter(Boolean).join(' | ')); }
      else if (n.textContent.trim() && !n.closest('.kpi')) linhas.push(n.textContent.trim());
    });
    return linhas.join('\n');
  }

  // ================== CHECKLISTS E MARCA ==================
  function vChecklists() {
    const cores = [['Azul IPJC (logo)', '#2A5F6F'], ['Verde IPJC (logo)', '#4A7C3F'], ['Grafite IPJC (logo)', '#3A3835'], ['Noite', '#0F3240'], ['Azul Profundo', '#1B4D5E'], ['Azul Petróleo', '#2A6F7F'], ['Azul Claro', '#5E9AAD'], ['Verde Escuro', '#2D5E4A'], ['Verde Litúrgico', '#3D6E54'], ['Verde Sálvia', '#5A8A6E'], ['Rosé', '#C4908A'], ['Borgonha', '#7A3B4E'], ['Mostarda', '#C49A3C'], ['Areia', '#C8B89A'], ['Creme', '#F2EDE4'], ['Grafite', '#3A3530'], ['Branco', '#FFFFFF']];
    const pre = ['Informações completas: dia, horário e local (e valor/inscrição, se houver)', 'Nomes, cargos e títulos conferidos (Rev., Presb., Diác.)', 'Versículo em itálico, com referência por extenso (ex.: Lucas 21.33)', 'Sem emojis, sem gírias, sem excesso de pontuação', 'Logo na versão correta para o fundo (branca sobre foto/fundo escuro), com área de proteção de 2X', 'Cores da paleta de comunicações e fontes Poppins / Source Serif 4 (Caveat só em detalhes)', 'Logo nunca sobre fundo heterogêneo, distorcido, com sombra ou contorno', 'Autorização de uso de imagem (atenção redobrada com crianças e adolescentes, ECA/LGPD)', 'Texto alternativo / descrição da imagem para acessibilidade', 'Link da bio, inscrição ou transmissão testado', 'Legenda com convite claro (o que fazer, até quando)', 'Revisão final de ortografia', 'Agendado ou publicado em todas as redes previstas (Instagram, Facebook, YouTube, Spotify)', 'Post registrado no portal com legenda e link'];
    return `
      <div class="grade-2">
        <section class="cartao"><h3>Revisor de legenda</h3><p class="mudo">Cole a legenda para conferir as regras do manual de marca: emojis, gírias, referência bíblica, limites do Instagram e informações de convite.</p>
          <textarea id="rev-texto" rows="8" placeholder="Cole a legenda aqui…"></textarea><div id="rev-saida" class="revisor"></div></section>
        <section class="cartao"><h3>Checklist antes de publicar</h3><ul class="checklist">${pre.map((i, n) => `<li><label class="check"><input type="checkbox" id="pre${n}"> ${esc(i)}</label></li>`).join('')}</ul><button class="link" data-acao="limpar-checks">Limpar marcações</button></section>
      </div>
      <section class="cartao"><h3>O que perguntar em cada tipo de demanda</h3><p class="mudo">Escolha o tipo e copie o formulário para mandar no WhatsApp para quem fez a solicitação.</p>
        <div class="barra"><select id="tipo-whats">${tiposAtivos().map(([k, t]) => `<option value="${k}">${esc(t.nome)}</option>`).join('')}</select><button class="btn prim" data-acao="copiar-whats">Copiar formulário</button></div>
        <pre class="whats" id="prev-whats">${esc(textoWhats('evento'))}</pre></section>
      <section class="cartao"><h3>Manual de marca: consulta rápida</h3>
        <h4>Cores <small class="mudo">(clique para copiar o código)</small></h4>
        <div class="paleta">${cores.map(([n, h]) => `<button class="cor" data-acao="copiar" data-texto="${h}"><span style="background:${h}"></span><b>${n}</b><code>${h}</code></button>`).join('')}</div>
        <div class="grade-3">
          <div><h4>Tipografia</h4><p><b style="font-family:Poppins">Poppins</b>: títulos (SemiBold/Bold) e corpo (Regular/Light).</p><p><i style="font-family:'Source Serif 4'">Source Serif 4 Itálico</i>: versículos e textos litúrgicos.</p><p><span style="font-family:Caveat;font-size:1.3em">Caveat</span>: só detalhes e anotações.</p></div>
          <div><h4>Tom de voz</h4><p><b>Acolhedora</b>, <b>reverente</b>, <b>clara e direta</b> e <b>bíblica</b>.</p><p class="ok-txt">Sim: "Você está convidado para o culto de ação de graças neste domingo, às 19h."</p><p class="alerta-txt">Não: "Eaí galera, bora pro culto domingo!!!"</p></div>
          <div><h4>Logo</h4><p>A assinatura horizontal é a prioritária. Na dúvida, use <b>logo branca sobre azul petróleo</b>. Tamanho mínimo digital: 120 px de largura. Perfil das redes: @ipbjardimcamburi.</p></div>
        </div></section>`;
  }

  // ================== CONFIGURAÇÕES ==================
  function vConfig() {
    const c = Store.cfg || {}, cf = db.config;
    const lista = (k, l, ajuda) => `<div class="campo larg"><label for="cfg_${k}">${l}</label><textarea id="cfg_${k}" name="${k}" rows="5">${esc((cf[k] || []).join('\n'))}</textarea><small>${ajuda || 'Um item por linha.'}</small></div>`;
    return `
      <p class="mudo nota">Versão do portal: ${esc(VERSAO)}</p>
      <div class="grade-2">
        <section class="cartao"><h3>Sincronização com o GitHub</h3>
          <p class="mudo">Os dados ficam criptografados no arquivo <code>data/db.enc.json</code> do seu repositório. Para gravar, o portal precisa de um token do GitHub. Ele fica guardado só neste aparelho, cifrado com a sua senha.</p>
          <form id="form-gh" class="form-grade">
            ${UI.campo({ k: 'owner', l: 'Usuário do GitHub' }, c.owner)}${UI.campo({ k: 'repo', l: 'Repositório' }, c.repo)}
            ${UI.campo({ k: 'branch', l: 'Branch', ph: 'main' }, c.branch || 'main')}
            ${UI.campo({ k: 'token', l: 'Token (fine-grained, permissão Contents: read and write)', t: 'password', classe: 'larg', ajuda: 'GitHub › Settings › Developer settings › Fine-grained tokens. Dê acesso só a este repositório.' }, c.token)}
          </form>
          <div class="acoes-form"><button class="btn" data-acao="testar-gh">Testar conexão</button><button class="btn prim" data-acao="salvar-gh">Salvar e sincronizar</button></div>
          <p>${Store.pendente ? '<span class="alerta-txt">Há alterações ainda não enviadas ao GitHub.</span>' : '<span class="ok-txt">Tudo sincronizado.</span>'}</p></section>
        <section class="cartao"><h3>Senha</h3><p class="mudo">A mesma senha abre o portal e criptografa os dados. Se esquecer, não há como recuperar: guarde-a num gerenciador de senhas.</p>
          <form id="form-senha" class="form-grade">${UI.campo({ k: 'nova', l: 'Nova senha (mín. 10 caracteres)', t: 'password' })}${UI.campo({ k: 'conf', l: 'Repita a senha', t: 'password' })}</form>
          <div class="acoes-form"><button class="btn prim" data-acao="trocar-senha">Trocar senha</button></div>
          <h3>Backup</h3><div class="acoes-form"><button class="btn" data-acao="backup">Baixar backup (criptografado)</button><button class="btn" data-acao="restaurar">Restaurar backup</button></div>
          <h3>Recuperar o que não sincronizou</h3><p class="mudo">Se algo que você criou neste aparelho sumiu (por exemplo, depois de uma troca de senha), confira as cópias que ficaram guardadas aqui.${Store.copiasAntigas().length ? ` Há ${Store.copiasAntigas().length} ${Store.copiasAntigas().length > 1 ? 'cópias guardadas' : 'cópia guardada'}.` : ' Nenhuma cópia antiga guardada.'}</p>
          <div class="acoes-form"><button class="btn" data-acao="recuperar-copias"${Store.copiasAntigas().length ? '' : ' disabled'}>Conferir cópias deste aparelho</button></div></section>
      </div>
      <section class="cartao"><h3>Acessos de visualização</h3>
        <p class="mudo">Para outra pessoa acompanhar o trabalho sem poder editar. Ela entra no mesmo endereço do portal com a senha dela e vê só o <b>calendário editorial</b> e as <b>demandas em aberto</b>. Métricas, relatórios, contatos e configurações não vão para ela: o arquivo que ela abre contém apenas isso. O que você salvar aparece para ela alguns minutos depois.</p>
        ${(cf.acessos?.usuarios || []).length ? `<ul class="acessos-lista">${cf.acessos.usuarios.map((u) => `<li><b>${esc(u.nome)}</b> <small class="mudo">desde ${U.fmt(u.criadoEm, { ano: true })}</small><button class="link" data-acao="ver-senha-acesso" data-id="${u.id}">ver senha</button><button class="link alerta-txt" data-acao="remover-acesso" data-id="${u.id}">remover</button></li>`).join('')}</ul>` : '<p>Nenhum acesso criado.</p>'}
        ${c.token ? `<form id="form-acesso" class="form-grade">${UI.campo({ k: 'nome', l: 'Nome da pessoa', ph: 'Ex.: Fulana (liderança 2027)' })}${UI.campo({ k: 'senha', l: 'Senha dela (mín. 8 caracteres)', t: 'text' })}</form>
        <div class="acoes-form"><button class="btn prim" data-acao="criar-acesso">Criar acesso</button></div>` : '<p class="alerta-txt">Configure a sincronização com o GitHub neste aparelho para criar acessos.</p>'}
      </section>
      <section class="cartao"><h3>Instalar como aplicativo</h3>
        ${window._instalar ? '<p><button class="btn prim" data-acao="instalar">Instalar o portal neste aparelho</button></p>' : ''}
        <div class="grade-2"><div><h4>Android (Chrome)</h4><p>Abra o endereço do portal, toque no menu <b>⋮</b> e escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</p></div>
        <div><h4>iPhone (Safari)</h4><p>Abra o endereço no <b>Safari</b>, toque em <b>Compartilhar</b> (quadrado com seta) e escolha <b>Adicionar à Tela de Início</b>.</p></div></div>
        <p class="mudo">O ícone da IPJC aparece na tela do celular e o portal abre em tela cheia, como um aplicativo. Para não digitar a senha toda vez, deixe o gerenciador de senhas do celular salvá-la no primeiro acesso.</p></section>
      <section class="cartao"><h3>Listas do portal</h3>
        <form id="form-cfg" class="form-grade">
          ${lista('ministerios', 'Ministérios e sociedades', 'Um por linha. Deixe "Outros" na lista para solicitações de grupos não listados.')}
          ${lista('linhas', 'Linhas editoriais')}${lista('formatos', 'Formatos')}${lista('redes', 'Redes')}
          ${UI.campo({ k: 'prazoMinimoDias', l: 'Antecedência mínima para solicitações (dias)', t: 'number' }, cf.prazoMinimoDias)}
        </form><div class="acoes-form"><button class="btn prim" data-acao="salvar-cfg">Salvar listas</button></div></section>`;
  }

  // ================== AÇÕES ==================
  // ================== RECUPERAR CÓPIAS DESTE APARELHO ==================
  const COLS_REC = { demandas: 'Demanda', posts: 'Post', eventos: 'Programação', datasCustom: 'Data da IPJC' };
  function faltandoEm(antigo) {
    const out = [];
    for (const [col, rot] of Object.entries(COLS_REC)) {
      const ids = new Set((db[col] || []).map((x) => x.id));
      for (const it of antigo?.[col] || []) if (it && it.id && !ids.has(it.id)) out.push({ col, rot, it });
    }
    return out;
  }
  let recuperaveis = [];
  function mostrarRecuperacao(itens, origem) {
    const vistos = new Set(); recuperaveis = itens.filter((x) => { const k = x.col + ':' + x.it.id; if (vistos.has(k)) return false; vistos.add(k); return true; });
    if (!recuperaveis.length) { alert(`Conferi ${origem}: nada ficou de fora. Tudo o que estava ali já está no portal.`); return; }
    const desc = (x) => { const i = x.it, dt = i.criadoEm || i.data || i.inicio || ''; return `<b>${esc(i.titulo || i.nome || '(sem título)')}</b> <small class="mudo">${esc(x.rot)}${x.col === 'demandas' && i.tipo ? ' · ' + esc(nomeTipoCurto(i.tipo)) : ''}${dt ? ' · ' + U.fmt(dt.slice(0, 10), { ano: true }) : ''}${i.status ? ' · ' + esc(i.status) : ''}</small>`; };
    UI.modal({ titulo: 'Itens que não chegaram ao GitHub', corpo: `<p>Encontrei em ${esc(origem)} itens que não estão no portal. Marque o que quer trazer de volta (desmarque o que você excluiu de propósito):</p>
      <ul class="lista-simples rec-lista">${recuperaveis.map((x, n) => `<li><label class="check"><input type="checkbox" data-rec="${n}" checked> ${desc(x)}</label></li>`).join('')}</ul>`,
      rodape: '<span class="espaco"></span><button class="btn" data-acao="fechar">Agora não</button><button class="btn prim" data-acao="confirmar-recuperacao">Recuperar marcados</button>' });
  }
  async function conferirCopias(silencioso = false) {
    const copias = Store.copiasAntigas(); if (!copias.length) { if (!silencioso) alert('Não há cópias antigas guardadas neste aparelho.'); return; }
    const abertas = []; let fechadas = [];
    for (const c of copias) { try { abertas.push(await Store.abrirCopia(c.copia, Store.senha)); } catch { fechadas.push(c); } }
    if (fechadas.length && !silencioso) {
      const ant = prompt(`${fechadas.length === 1 ? 'Uma cópia guardada neste aparelho foi salva' : fechadas.length + ' cópias guardadas neste aparelho foram salvas'} com uma senha anterior do portal.\n\nDigite a senha anterior para conferir (ex.: a senha provisória):`);
      if (ant) for (const c of fechadas) { try { abertas.push(await Store.abrirCopia(c.copia, ant)); } catch {} }
      if (ant && abertas.length < copias.length) alert('Algumas cópias não abriram com essa senha. Se quiser, tente de novo com outra senha anterior.');
    }
    const itens = abertas.flatMap(faltandoEm);
    if (silencioso) { if (itens.length) mostrarRecuperacao(itens, 'uma cópia guardada neste aparelho'); return; }
    localStorage.setItem('ipjc.copias.conferidas', String(copias.length));
    mostrarRecuperacao(itens, copias.length > 1 ? 'as cópias guardadas neste aparelho' : 'a cópia guardada neste aparelho');
  }

  const A = {
    'recuperar-copias': () => conferirCopias(false),
    'confirmar-recuperacao': () => {
      const marcados = $$('[data-rec]').filter((c) => c.checked).map((c) => recuperaveis[+c.dataset.rec]);
      if (!marcados.length) { UI.fechar(); return; }
      for (const x of marcados) { db[x.col] = db[x.col] || []; if (!db[x.col].some((i) => i.id === x.it.id)) db[x.col].push(x.it); }
      localStorage.setItem('ipjc.copias.conferidas', String(Store.copiasAntigas().length));
      UI.fechar(); salvar(`Recupera ${marcados.length} ${marcados.length > 1 ? 'itens' : 'item'} deste aparelho`); render();
      alert(`${marcados.length} ${marcados.length > 1 ? 'itens recuperados' : 'item recuperado'}. Já estão sendo enviados ao GitHub.`);
    },
    fechar: () => UI.fechar(),
    sair: () => { if (salvar.pendente() && !confirm('Há alterações ainda sendo salvas. Sair mesmo assim?')) return; Store.sair(); },
    menu: () => document.body.classList.toggle('menu-aberto'),
    'novo-post': (el) => editarPost(null, { data: el.dataset.data || U.hoje() }),
    'editar-post': (el) => editarPost(el.dataset.id),
    'salvar-post': salvarPost,
    'excluir-post': (el) => { if (!confirm('Excluir este post?')) return; db.posts = db.posts.filter((p) => p.id !== el.dataset.id); salvar('Exclui post'); UI.fechar(); render(); },
    'duplicar-post': (el) => { const p = db.posts.find((x) => x.id === el.dataset.id); const n = { ...structuredClone(p), id: U.id(), status: 'Ideia', link: '', metricas: {}, titulo: p.titulo + ' (cópia)' }; db.posts.push(n); salvar('Duplica post'); editarPost(n.id); },
    'copiar-legenda': () => U.copiar($('#form-post [name=legenda]').value),
    copiar: (el) => U.copiar(el.dataset.texto),
    'post-de-evento': (el) => {
      const e = db.eventos.find((x) => x.id === el.dataset.id);
      const sugest = U.addDias(e.data, -7) < U.hoje() ? U.hoje() : U.addDias(e.data, -7);
      const linha = db.config.linhas.find((l) => /agenda|convite|programa/i.test(l)) || '';
      editarPost(null, { titulo: `Divulgação: ${e.titulo.replace(/^\d{1,2}h\d{0,2}( às ?\d{1,2}h\d{0,2})? – /, '').slice(0, 80)}`, data: sugest, eventoId: e.id, linha, formato: 'Feed (imagem)', notas: `Evento em ${U.fmt(e.data, { ano: true })}${e.hora ? ' às ' + e.hora : ''}. Considere também stories de lembrete na véspera.` });
    },
    'post-de-data': (el) => {
      const d = datasAno(+el.dataset.data.slice(0, 4)).find((x) => x.id === el.dataset.id);
      editarPost(null, { titulo: d.nome.split(' — ')[0], data: d.mensal ? U.hoje() > d.inicio ? U.hoje() : d.inicio : d.inicio, dataComemorativa: d.id, linha: db.config.linhas.find((l) => /data|comemor/i.test(l)) || '', notas: d.ideia || '' });
    },
    'post-de-demanda': (el) => { const d = db.demandas.find((x) => x.id === el.dataset.id); editarPost(null, { titulo: d.titulo, demandaId: d.id, eventoId: d.eventoId || '', redes: d.redes?.length ? d.redes.filter((r) => db.config.redes.includes(r)) : ['Instagram', 'Facebook'], formato: (d.formatos || [])[0] || '', data: d.prazoPublicacao && d.prazoPublicacao >= U.hoje() ? d.prazoPublicacao : U.hoje(), notas: [d.objetivo, d.textoBase].filter(Boolean).join('\n') }); },
    'abrir-dia': (el, ev) => { if (ev.target.closest('[data-acao=editar-post]')) return; const a = ev.target.closest('a.entrega'); if (a) { location.hash = a.getAttribute('href'); return; } abrirDia(el.dataset.data); },
    mes: (el) => { estado.mes = el.dataset.ir; render(); },
    'vista-cal': (el) => { estado.vistaCal = el.dataset.v; render(); },
    'exportar-mes': (el) => exportarPostsCSV(db.posts.filter((p) => (p.data || '').startsWith(el.dataset.mes)), `planejamento-${el.dataset.mes}.csv`),
    'exportar-posts': () => exportarPostsCSV(db.posts, 'publicacoes-ipjc.csv'),
    'novo-evento': (el) => editarEvento(null, { data: el.dataset.data || U.hoje() }),
    'editar-evento': (el) => editarEvento(el.dataset.id),
    'salvar-evento': () => {
      const f = $('#form-evento'), o = UI.lerForm(f, UI._camposEvento);
      if (!o.titulo || !o.data) { UI.toast('Preencha programação e data.'); return; }
      let e = db.eventos.find((x) => x.id === f.dataset.id);
      if (!e) { e = { id: U.id() }; db.eventos.push(e); }
      Object.assign(e, o);
      if (f.resolver?.checked) e.alerta = '';
      salvar(`Programação: ${e.titulo.slice(0, 50)}`); UI.fechar(); render();
    },
    'excluir-evento': (el) => { if (!confirm('Excluir esta programação?')) return; db.eventos = db.eventos.filter((e) => e.id !== el.dataset.id); salvar('Exclui programação'); UI.fechar(); render(); },
    'importar-agenda': importarAgenda,
    'nova-demanda': () => { UI.fechar(); location.hash = '#demandas/nova'; },
    'menu-novo': () => UI.modal({ titulo: 'Criar', corpo: `<div class="menu-novo">
        <button class="btn prim" data-acao="novo-post">Post no calendário</button>
        <button class="btn" data-acao="nova-demanda">Demanda (solicitação de ministério)</button>
        <button class="btn" data-acao="producao-avulsa">Registrar algo já feito (arte, material…)</button>
        <button class="btn" data-acao="novo-evento">Programação da igreja</button></div>` }),
    instalar: async () => { if (!window._instalar) return; window._instalar.prompt(); await window._instalar.userChoice; window._instalar = null; render(); },
    'editar-demanda': (el) => { const d = db.demandas.find((x) => x.id === el.dataset.id); $('#conteudo').innerHTML = formDemanda(d); },
    'salvar-demanda': salvarDemanda,
    'producao-avulsa': () => { UI.fechar(); UI.modal({ titulo: 'Registrar algo já feito', corpo: `<p class="mudo">Para artes, materiais ou slides feitos sem uma solicitação formal. Entram no relatório do Conselho como entregues.</p>
      <form id="form-avulsa" class="form-grade">
        ${UI.campo({ k: 'titulo', l: 'O que foi feito', obrig: true, ph: 'Ex.: Arte para o grupo de WhatsApp da UMP', classe: 'larg' })}
        ${UI.campo({ k: 'tipo', l: 'Tipo', t: 'select', vazio: false, opcoes: tiposAtivos().map(([k]) => ({ v: k, l: nomeTipoCurto(k) })) }, 'arte')}
        ${UI.campo({ k: 'data', l: 'Entregue em', t: 'date' }, U.hoje())}
        ${UI.campo({ k: 'ministerio', l: 'Para qual ministério', t: 'select', opcoes: db.config.ministerios })}
        ${UI.campo({ k: 'quantidade', l: 'Quantidade (se houver)', ph: 'Ex.: 3 artes, 50 unidades' })}
        ${UI.campo({ k: 'link', l: 'Link do que foi feito (opcional)', t: 'url', ph: 'Ex.: pasta no Drive', classe: 'larg' })}
        ${UI.campo({ k: 'obs', l: 'Observação', t: 'area', rows: 2, classe: 'larg' })}
      </form>`, rodape: '<span class="espaco"></span><button class="btn prim" data-acao="salvar-avulsa">Registrar</button>' }); },
    'salvar-avulsa': () => {
      const f = $('#form-avulsa'), o = Object.fromEntries(new FormData(f));
      if (!o.titulo.trim()) return UI.toast('Diga o que foi feito.');
      const url = normUrl(o.link); if (url && !urlValida(url)) return UI.toast('Esse link não parece válido. Cole o endereço completo (https://…).');
      const quando = (o.data || U.hoje()) + 'T12:00:00';
      db.demandas.push({ id: U.id(), criadoEm: quando, concluidaEm: quando, status: 'Concluída', avulsa: true, check: {}, titulo: o.titulo.trim(), tipo: o.tipo, ministerio: o.ministerio, quantidade: o.quantidade, obs: o.obs, solicitante: '—', ...(url ? { links: [{ id: U.id(), rotulo: sugestoesLink(o.tipo)[0], url, em: new Date().toISOString() }] } : {}) });
      salvar(`Registro: ${o.titulo}`); UI.fechar(); UI.toast('Registrado. Vai aparecer no relatório do Conselho.'); render();
    },
    'briefing-whats': () => UI.modal({ titulo: 'Formulário para WhatsApp', largura: 'larga', corpo: `<div class="barra"><select id="tipo-whats">${tiposAtivos().map(([k, t]) => `<option value="${k}">${esc(t.nome)}</option>`).join('')}</select></div><pre class="whats" id="prev-whats">${esc(textoWhats('evento'))}</pre>`, rodape: '<span class="espaco"></span><button class="btn prim" data-acao="copiar-whats">Copiar</button>' }),
    'copiar-whats': () => U.copiar($('#prev-whats').textContent),
    'devocional-recebido': (el) => { const d = db.demandas.find((x) => x.id === el.dataset.id); d.devocional = d.devocional === 'Recebido' ? 'Aguardando' : 'Recebido'; salvar(`Boletim: devocional ${d.devocional.toLowerCase()}`); render(); },
    'aviso-texto': (el) => {
      const d = db.demandas.find((x) => x.id === el.dataset.id), m = d.ministeriosAvisos[+el.dataset.i]; d.avisos = d.avisos || {};
      const t = prompt(`Aviso de ${m} (deixe em branco para apagar):`, d.avisos[m]?.texto || ''); if (t == null) return;
      d.avisos[m] = { ...(d.avisos[m] || {}), texto: t.trim(), ...(t.trim() ? { status: 'Recebido' } : {}) }; salvar(`Boletim: aviso de ${m}`); render();
    },
    'proximo-boletim': (el) => {
      const d = db.demandas.find((x) => x.id === el.dataset.id), ym = U.mesSeguinte(d.edicao);
      const n = { id: U.id(), criadoEm: new Date().toISOString(), solicitadoEm: U.hoje(), check: {}, status: 'Nova', tipo: 'boletim', titulo: 'Boletim de ' + U.nomeMes(ym), edicao: ym, devocional: 'Aguardando',
        solicitante: d.solicitante, contato: d.contato, ministerio: d.ministerio, objetivo: d.objetivo, boletimFormato: d.boletimFormato, quantidade: d.quantidade, ministeriosAvisos: [...(d.ministeriosAvisos || [])], avisos: {},
        ...(d.prazoAvisos ? { prazoAvisos: U.addDias(d.prazoAvisos, U.difDias(d.edicao + '-01', ym + '-01')) } : {}), ...(d.prazoPublicacao ? { prazoPublicacao: U.addDias(d.prazoPublicacao, U.difDias(d.edicao + '-01', ym + '-01')) } : {}) };
      db.demandas.push(n); salvar(`Demanda: ${n.titulo}`); UI.toast(`${n.titulo} criado. Confira os prazos.`); location.hash = '#demandas/' + n.id;
    },
    'adicionar-link': (el) => {
      const d = db.demandas.find((x) => x.id === el.dataset.id), l = lerLink('link-novo', d);
      if (l === null) return UI.toast('Cole o link primeiro.'); if (!l) return;
      d.links = [...(d.links || []), l]; salvar(`Link na demanda: ${d.titulo}`); UI.toast('Link guardado.'); render();
    },
    'remover-link': (el) => {
      const d = db.demandas.find((x) => x.id === el.dataset.id), l = (d.links || []).find((x) => x.id === el.dataset.l);
      if (!l || !confirm(`Remover o link "${l.rotulo}"?`)) return;
      d.links = d.links.filter((x) => x.id !== l.id); salvar(`Remove link: ${d.titulo}`); render();
    },
    'concluir-demanda': (el) => perguntarEntrega(el.dataset.id),
    'data-entrega': (el) => perguntarEntrega(el.dataset.id),
    'confirmar-entrega': (el) => {
      const d = db.demandas.find((x) => x.id === el.dataset.id), data = $('#data-entrega').value;
      if (!data) return UI.toast('Escolha a data.');
      if (data > U.hoje()) return UI.toast('A data de entrega não pode ser no futuro.');
      const nova = d.status !== 'Concluída';
      if (nova) { const l = lerLink('link-entrega', d); if (l === false) return; if (l) d.links = [...(d.links || []), l]; }
      d.status = 'Concluída'; d.concluidaEm = data === U.hoje() ? new Date().toISOString() : data + 'T12:00:00';
      salvar(`${nova ? 'Demanda concluída' : 'Data de entrega'}: ${d.titulo}`); UI.fechar(); UI.toast(nova ? `Demanda concluída em ${U.fmt(data)}.` : `Data de entrega alterada para ${U.fmt(data)}.`); render();
    },
    'novo-link-util': () => editarLinkUtil(null),
    'editar-link-util': (el) => editarLinkUtil(el.dataset.id),
    'salvar-link-util': () => {
      const f = $('#form-link-util'), o = UI.lerForm(f, [{ k: 'nome' }, { k: 'url' }, { k: 'categoria' }, { k: 'nota' }]);
      if (!o.nome) { UI.toast('Dê um nome ao link.'); return; }
      o.url = normUrl(o.url);
      if (!urlValida(o.url)) { UI.toast('Esse link não parece válido. Cole o endereço completo.'); return; }
      o.categoria = o.categoria || 'Outros';
      db.linksUteis = db.linksUteis || [];
      let l = db.linksUteis.find((x) => x.id === f.dataset.id);
      if (!l) { l = { id: U.id(), criadoEm: new Date().toISOString() }; db.linksUteis.push(l); }
      Object.assign(l, o); salvar(`Link útil: ${l.nome.slice(0, 50)}`); UI.fechar(); render();
    },
    'excluir-link-util': (el) => { if (!confirm('Excluir este link?')) return; db.linksUteis = linksUteis().filter((x) => x.id !== el.dataset.id); salvar('Exclui link útil'); UI.fechar(); render(); },
    'nova-rotina': () => editarRotina(null),
    'editar-rotina': (el) => editarRotina(el.dataset.id),
    'salvar-rotina': () => {
      const f = $('#form-rotina'), o = UI.lerForm(f, UI._camposRotina);
      if (!o.titulo || !o.inicio) { UI.toast('Preencha o que fazer e a data de início.'); return; }
      if (o.fim && o.fim < o.inicio) { UI.toast('A data final é antes do início.'); return; }
      if (o.freq === 'mensal' && !(o.diaMes >= 1 && o.diaMes <= 31)) { UI.toast('Escolha o dia do mês (1 a 31).'); return; }
      db.rotinas = db.rotinas || [];
      let r = db.rotinas.find((x) => x.id === f.dataset.id);
      if (!r) { r = { id: U.id(), criadoEm: new Date().toISOString(), feitos: {} }; db.rotinas.push(r); }
      Object.assign(r, o);
      salvar(`Rotina: ${r.titulo.slice(0, 50)}`); UI.fechar(); render();
    },
    'excluir-rotina': (el) => { if (!confirm('Excluir esta rotina e o histórico do que foi feito?')) return; db.rotinas = rotinas().filter((x) => x.id !== el.dataset.id); salvar('Exclui rotina'); UI.fechar(); render(); },
    'rotina-feito': (el) => {
      const r = rotinas().find((x) => x.id === el.dataset.id), d = el.dataset.d; if (!r) return;
      r.feitos = r.feitos || {};
      if (r.feitos[d]) { if (!confirm(`Desmarcar ${U.fmt(d)} como feito?`)) return; delete r.feitos[d]; } else r.feitos[d] = new Date().toISOString();
      salvar(`Rotina ${r.feitos[d] ? 'feita' : 'desmarcada'}: ${r.titulo.slice(0, 40)} (${U.fmt(d)})`); render();
    },
    'add-pessoa': () => redesenharDem((v) => ({ ...v, pessoas: [...(v.pessoas || []), {}] })),
    'rem-pessoa': (el) => redesenharDem((v) => ({ ...v, pessoas: (v.pessoas || []).filter((_, i) => i !== +el.dataset.i) })),
    'excluir-demanda': (el) => {
      const d = db.demandas.find((x) => x.id === el.dataset.id); if (!d) return;
      const ps = db.posts.filter((p) => p.demandaId === d.id);
      if (!confirm(`Excluir a demanda "${d.titulo}"?${ps.length ? `\n\n${ps.length > 1 ? `Os ${ps.length} posts ligados a ela continuam` : 'O post ligado a ela continua'} no calendário, só sem o vínculo com a demanda.` : ''}\n\nSe ela só não vai mais acontecer, prefira mudar a situação para "Cancelada": assim fica o registro.`)) return;
      ps.forEach((p) => delete p.demandaId);
      db.demandas = db.demandas.filter((x) => x.id !== d.id);
      salvar(`Exclui demanda: ${d.titulo}`); UI.toast('Demanda excluída.'); location.hash = '#demandas';
    },
    'reabrir-demanda': (el) => { const d = db.demandas.find((x) => x.id === el.dataset.id); d.status = 'Em produção'; delete d.concluidaEm; salvar(`Demanda reaberta: ${d.titulo}`); UI.toast('Demanda reaberta.'); render(); },
    'copiar-confirmacao': (el) => U.copiar(textoConfirmacao(db.demandas.find((x) => x.id === el.dataset.id))),
    'cobrar-info':(el) => U.copiar(textoWhats(db.demandas.find((x) => x.id === el.dataset.id).tipo, db.demandas.find((x) => x.id === el.dataset.id))),
    'ano-datas': (el) => { estado.filtros.datas.ano = +el.dataset.ano; render(); },
    'cat-datas': (el) => { estado.filtros.datas.cat = el.dataset.cat; render(); },
    'ir-mes-datas': (el) => { const alvo = $('#mes-datas-' + el.dataset.m); if (alvo) window.scrollTo({ top: alvo.getBoundingClientRect().top + window.scrollY - ($('.topo').offsetHeight + ($('.meses-salto').offsetHeight || 0) + 12), behavior: 'smooth' }); },
    'ocultar-data': (el) => { const id = el.dataset.id; db.datasOcultas = db.datasOcultas.includes(id) ? db.datasOcultas.filter((x) => x !== id) : [...db.datasOcultas, id]; salvar('Datas ocultas'); render(); },
    'nota-data': (el) => { const t = prompt('Ideia de conteúdo para esta data:', db.datasNotas[el.dataset.k] || ''); if (t == null) return; db.datasNotas[el.dataset.k] = t; salvar('Ideia para data'); render(); },
    'nova-data': () => {
      const campos = [{ k: 'nome', l: 'Nome da data', obrig: true, classe: 'larg' }, { k: 'md', l: 'Dia e mês', t: 'date', ajuda: 'O ano escolhido é ignorado se a data se repetir todo ano.' }, { k: 'repete', l: 'Repete todo ano', t: 'bool' }, { k: 'ideia', l: 'Ideia de conteúdo', t: 'area', classe: 'larg' }];
      UI.modal({ titulo: 'Nova data da IPJC', corpo: `<form id="form-data" class="form-grade">${campos.map((f) => UI.campo(f, f.k === 'repete' ? true : '')).join('')}</form>`, rodape: '<span class="espaco"></span><button class="btn prim" data-acao="salvar-data">Salvar</button>' });
      UI._camposData = campos;
    },
    'salvar-data': () => {
      const o = UI.lerForm($('#form-data'), UI._camposData);
      if (!o.nome || !o.md) { UI.toast('Preencha nome e data.'); return; }
      db.datasCustom.push({ id: 'ipjc-' + U.id(), cat: 'igreja', nome: o.nome, ideia: o.ideia, regra: { r: 'data', md: o.md.slice(5), ano: o.repete ? null : +o.md.slice(0, 4) } });
      salvar('Nova data'); UI.fechar(); render();
    },
    'excluir-data': (el) => { if (!confirm('Excluir esta data?')) return; db.datasCustom = db.datasCustom.filter((d) => d.id !== el.dataset.id); salvar('Exclui data'); render(); },
    'salvar-metricas': salvarMetricas,
    'copiar-claude': (el) => U.copiar(textoParaClaude(el.dataset.mes)).then(() => UI.toast('Copiado! Cole na conversa com o Claude.')),
    'usar-sugestoes': (el) => {
      const a = analisarMes(el.dataset.mes), f = $('#form-met');
      const por = (campo, lista) => { if (!lista.length) return; const t = lista.map((x) => '- ' + x).join('\n'); f[campo].value = f[campo].value.trim() ? f[campo].value.trim() + '\n' + t : t; };
      por('funcionou', a.certo); por('naoFuncionou', a.atencao); por('proximos', a.testar);
      f.funcionou.scrollIntoView({ behavior: 'smooth', block: 'center' });
      UI.toast('Rascunho preenchido. Edite e clique em Salvar.');
    },
    'importar-csv': importarCSV,
    'confirmar-csv': confirmarCSV,
    periodo: (el) => { Object.assign(estado.filtros.rel, { ini: el.dataset.ini, fim: el.dataset.fim }); render(); },
    imprimir: () => window.print(),
    'copiar-relatorio': () => U.copiar(textoRelatorio()),
    'limpar-checks': () => $$('.checklist input').forEach((i) => (i.checked = false)),
    'testar-gh': async () => {
      const c = UI.lerForm($('#form-gh'), [{ k: 'owner' }, { k: 'repo' }, { k: 'branch' }, { k: 'token' }]);
      try { const r = await fetch(`https://api.github.com/repos/${c.owner}/${c.repo}`, { headers: { Authorization: `Bearer ${c.token}` } }); const j = await r.json(); if (!r.ok) throw new Error(r.status === 401 ? 'o token expirou ou foi apagado. Crie um token novo no GitHub e cole aqui.' : r.status === 404 ? 'o token não enxerga este repositório.' : j.message); UI.toast(j.permissions?.push ? 'Conexão OK, com permissão de escrita.' : 'Repositório encontrado, mas o token não tem permissão de escrita.'); }
      catch (e) { alert('Não consegui acessar: ' + e.message); }
    },
    'salvar-gh': async () => { Object.assign(Store.cfg, UI.lerForm($('#form-gh'), [{ k: 'owner' }, { k: 'repo' }, { k: 'branch' }, { k: 'token' }])); await Store.salvarConfig(); await Store.salvar('Sincroniza dados'); render(); },
    'criar-acesso': async () => {
      const f = $('#form-acesso'), nome = f.nome.value.trim(), senha = f.senha.value;
      if (!nome) return alert('Escreva o nome da pessoa.');
      if (senha.length < 8) return alert('Use uma senha com pelo menos 8 caracteres.');
      if (senha === Store.senha) return alert('Essa é a sua senha. Escolha uma senha diferente para a outra pessoa.');
      const ac = db.config.acessos || (db.config.acessos = { dek: Cripto.novaChave(), usuarios: [] });
      if (ac.usuarios.some((u) => u.senha === senha)) return alert('Essa senha já é usada por outro acesso.');
      UI.status('Criando acesso…');
      ac.usuarios.push({ id: U.id(), nome, senha, criadoEm: U.hoje(), slot: await Cripto.criarSlot(senha, ac.dek) });
      salvar(`Cria acesso de visualização: ${nome}`); render();
      alert(`Acesso criado para ${nome}.\n\nEm alguns minutos, ela já pode entrar no mesmo endereço do portal com a senha:\n${senha}`);
    },
    'ver-senha-acesso': (el) => { const u = db.config.acessos.usuarios.find((x) => x.id === el.dataset.id); alert(`Senha de ${u.nome}:\n${u.senha}`); },
    'remover-acesso': async (el) => {
      const ac = db.config.acessos, u = ac.usuarios.find((x) => x.id === el.dataset.id);
      if (!confirm(`Remover o acesso de ${u.nome}? Ela não vai mais conseguir entrar.`)) return;
      // Troca a chave: quem saiu não consegue abrir as próximas versões, nem guardando a chave antiga.
      ac.usuarios = ac.usuarios.filter((x) => x.id !== u.id);
      ac.dek = Cripto.novaChave();
      for (const x of ac.usuarios) x.slot = await Cripto.criarSlot(x.senha, ac.dek);
      salvar(`Remove acesso de visualização: ${u.nome}`); render(); UI.toast('Acesso removido.');
    },
    'trocar-senha': async () => {
      const f = $('#form-senha'), n = f.nova.value, c = f.conf.value;
      if (n.length < 10) return alert('Use pelo menos 10 caracteres.');
      if (n !== c) return alert('As senhas não conferem.');
      if (!Store.cfg.token || !Store.cfg.owner) return alert('Antes de trocar a senha, configure a sincronização com o GitHub (logo acima) e clique em Salvar e sincronizar. Assim a senha nova vale no GitHub e em todos os aparelhos.');
      if (!confirm('Trocar a senha agora? Os dados serão criptografados de novo com a nova senha.')) return;
      const ok = await Store.trocarSenha(n); f.reset();
      alert(ok ? 'Senha trocada e dados enviados ao GitHub. Use a senha nova em todos os aparelhos.' : 'Não consegui enviar ao GitHub, então a senha NÃO foi trocada. Continue usando a senha atual, confira o token e tente de novo.');
    },
    backup: async () => U.baixar(`backup-portal-ipjc-${U.hoje()}.json`, JSON.stringify(await Cripto.cifrar(db, Store.senha))),
    restaurar: () => {
      const i = document.createElement('input'); i.type = 'file'; i.accept = '.json';
      i.onchange = async () => { try { const p = JSON.parse(await i.files[0].text()); const novo = await Cripto.decifrar(p, prompt('Senha do backup:') || ''); if (!confirm('Substituir todos os dados atuais pelo backup?')) return; Migrar(novo); Object.keys(db).forEach((k) => delete db[k]); Object.assign(db, novo); salvar('Restaura backup'); render(); } catch { alert('Não foi possível abrir o backup (senha errada ou arquivo inválido).'); } };
      i.click();
    },
    'salvar-cfg': () => {
      const f = $('#form-cfg');
      for (const k of ['ministerios', 'linhas', 'formatos', 'redes']) db.config[k] = f[k].value.split('\n').map((s) => s.trim()).filter(Boolean);
      db.config.prazoMinimoDias = Number(f.prazoMinimoDias.value) || 10;
      salvar('Atualiza listas'); UI.toast('Listas salvas.'); render();
    },
  };

  function importarAgenda() {
    UI.modal({
      titulo: 'Importar programações', largura: 'larga',
      corpo: `<p>Cole as linhas da agenda no formato <code>DD – Dia – Programação</code>, com o nome do mês em uma linha antes (ex.: <code>MARÇO</code>). É o mesmo formato do documento da agenda anual.</p>
        <div class="form-grade">${UI.campo({ k: 'ano', l: 'Ano', t: 'number' }, +U.hoje().slice(0, 4) + 1)}</div>
        <textarea id="agenda-txt" rows="12" placeholder="JANEIRO&#10;03 – Domingo – 9h – Culto…"></textarea>`,
      rodape: '<span class="espaco"></span><button class="btn prim" id="btn-imp-ag">Importar</button>',
      aoAbrir: (m) => m.querySelector('#btn-imp-ag').addEventListener('click', () => {
        const ano = +m.querySelector('[name=ano]').value, txt = m.querySelector('#agenda-txt').value;
        const novos = parseAgenda(txt, ano);
        if (!novos.length) return alert('Não reconheci nenhuma linha.');
        db.eventos.push(...novos); salvar(`Importa ${novos.length} programações`); UI.fechar(); UI.toast(`${novos.length} programações importadas.`); render();
      }),
    });
  }
  function parseAgenda(txt, ano) {
    const MES = U.MESES.map((m) => m.toUpperCase());
    let mes = -1; const out = [];
    for (let l of txt.split('\n')) {
      l = l.trim().replace(/\s+/g, ' '); if (!l) continue;
      const mi = MES.indexOf(l.toUpperCase().replace(/[^A-ZÇ]/g, '')); if (mi >= 0) { mes = mi; continue; }
      const m = l.match(/^(\d{1,2})(?:\s*(?:a|e)\s*(\d{1,2}))?\s*[-–]\s*(.*)$/); if (!m || mes < 0) continue;
      const pad = (n) => String(n).padStart(2, '0');
      let resto = m[3].replace(/^(domingo|segunda|terça|quarta|quinta|sexta|sábado)(-feira)?\s*[-–]?\s*/i, '');
      const hora = (resto.match(/\b\d{1,2}h\d{0,2}\b/) || [''])[0];
      out.push({ id: U.id(), data: `${ano}-${pad(mes + 1)}-${pad(m[1])}`, fim: m[2] ? `${ano}-${pad(mes + 1)}-${pad(m[2])}` : '', hora, titulo: resto, ministerio: (resto.match(/\(([^()]+)\)\.?$/) || [])[1] || 'Igreja (geral)', tipo: /^feriado/i.test(resto) ? 'feriado' : /Culto, 10h50/.test(resto) ? 'rotina' : 'evento', divulgar: !/^feriado/i.test(resto), alerta: '', obs: '' });
    }
    return out;
  }
  function exportarPostsCSV(lista, nome) {
    const cols = ['data', 'hora', 'titulo', 'status', 'redes', 'formato', 'linha', 'legenda', 'link', 'alcance', 'interacoes'];
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const linhas = [cols.join(';'), ...lista.sort((a, b) => (a.data || '').localeCompare(b.data || '')).map((p) => [p.data, p.hora, p.titulo, p.status, (p.redes || []).join(', '), p.formato, p.linha, p.legenda, p.link, p.metricas?.alcance, engaj(p)].map(q).join(';'))];
    U.baixar(nome, '﻿' + linhas.join('\n'), 'text/csv;charset=utf-8');
  }

  function onClick(e) {
    if (document.body.classList.contains('menu-aberto') && !e.target.closest('.lateral') && !e.target.closest('[data-acao=menu]')) { document.body.classList.remove('menu-aberto'); e.preventDefault(); return; }
    const el = e.target.closest('[data-acao]');
    if (!el || el.tagName === 'SELECT' || (el.tagName === 'INPUT' && el.type !== 'button')) return;
    if (leitor && !ACOES_LEITOR.includes(el.dataset.acao)) return;
    const fn = leitor && el.dataset.acao === 'editar-post' ? (x) => verPost(x.dataset.id) : A[el.dataset.acao]; if (!fn) return;
    if (el.tagName === 'A' && !el.getAttribute('href')?.startsWith('#')) return;
    e.preventDefault(); fn(el, e);
  }
  function onChange(e) {
    const t = e.target;
    if (t.name === 'freq' && t.closest('#form-rotina')) { const f = $('#form-rotina'); f.className = f.className.replace(/freq-\S+/, 'freq-' + t.value); return; }
    if (t.name === 'formato' && t.closest('#form-post')) { $('#form-post').classList.toggle('eh-stories', t.value === 'Stories'); return; }
    if (t.dataset.camada) { estado.camadas[t.dataset.camada] = t.checked; render(); return; }
    const fil = t.closest('[data-filtro]');
    if (fil && t.dataset.f) { const f = estado.filtros[fil.dataset.filtro]; f[t.dataset.f] = t.type === 'checkbox' ? t.checked : t.value; if (t.type !== 'search') render(); return; }
    if ((['vaiParaRedes', 'ministerio', 'certModelo', 'finalidade'].includes(t.name) || t.dataset.acaoChange === 'tipo-dem') && t.closest('#form-dem')) { redesenharDem(); return; }
    if (t.dataset.acaoChange === 'aviso-dem') {
      const d = db.demandas.find((x) => x.id === t.dataset.id), m = d.ministeriosAvisos[+t.dataset.i]; d.avisos = d.avisos || {};
      d.avisos[m] = { ...(d.avisos[m] || {}), status: t.value }; salvar(`Boletim: ${m} ${t.value.toLowerCase()}`); render(); return;
    }
    if (t.dataset.acaoChange === 'check-dem') {
      const d = db.demandas.find((x) => x.id === t.dataset.id); d.check = d.check || {}; d.check[t.dataset.item] = t.checked;
      if (t.checked && d.status === 'Nova') d.status = 'Em produção';
      salvar('Checklist da demanda'); render(); return;
    }
    if (t.id === 'tipo-whats') { $('#prev-whats').textContent = textoWhats(t.value); return; }
  }
  function onInput(e) {
    const t = e.target;
    if (t.name === 'legenda' && t.closest('#form-post')) { $('#rev-legenda').innerHTML = legendaInfo(t.value); return; }
    if (t.id === 'rev-texto') { $('#rev-saida').innerHTML = legendaInfo(t.value); return; }
    if (t.type === 'search' && t.dataset.f) {
      const fil = t.closest('[data-filtro]'); estado.filtros[fil.dataset.filtro][t.dataset.f] = t.value;
      clearTimeout(onInput._t); onInput._t = setTimeout(() => { const pos = t.selectionStart; render(); const n = $(`[data-filtro=${fil.dataset.filtro}] [data-f=${t.dataset.f}]`); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }, 250);
      return;
    }
    if (t.classList.contains('editavel')) { db.relNotas = db.relNotas || {}; db.relNotas[t.dataset.rel] = t.innerText; salvar('Notas de relatório'); }
  }

  // ================== LOGIN ==================
  function telaLogin(erro = '') {
    document.body.innerHTML = `
      <div class="login"><form id="form-login" class="login-caixa">
        <img src="assets/logo.svg" alt="Igreja Presbiteriana em Jardim Camburi">
        <h1>Portal de Comunicação</h1>
        <input type="text" name="username" value="ipjc-portal" autocomplete="username" hidden>
        <label for="senha">Senha</label><input id="senha" type="password" autocomplete="current-password" required autofocus>
        <label class="ver-senha"><input type="checkbox" id="ver-senha"> Mostrar senha</label>
        ${erro ? `<p class="erro-login">${esc(erro)}</p>` : ''}
        <button class="btn prim" type="submit">Entrar</button>
        ${erro ? `<button class="link-limpar" type="button" id="limpar-aparelho">Não consegue entrar? Limpar os dados guardados neste aparelho</button>` : ''}
        <p class="versiculo">"Passará o céu e a terra, mas as minhas palavras não hão de passar."<br><b>Lucas 21.33</b></p>
      </form></div>`;
    $('#ver-senha').addEventListener('change', (e) => { $('#senha').type = e.target.checked ? 'text' : 'password'; });
    $('#limpar-aparelho')?.addEventListener('click', () => {
      if (!confirm('Isto apaga deste aparelho as configurações e a cópia local (o token precisará ser colado de novo). Os dados no GitHub não são alterados.\n\nDepois, entre com a senha que está valendo no GitHub.\n\nLimpar agora?')) return;
      for (const k of ['ipjc.cfg', 'ipjc.copia']) { const v = localStorage.getItem(k); if (v) { if (k === 'ipjc.copia') guardarCopiaAntiga(v); else localStorage.setItem(k + '.anterior', v); } localStorage.removeItem(k); }
      telaLogin(''); alert('Pronto. Agora entre com a senha que está valendo no GitHub.');
    });
    $('#form-login').addEventListener('submit', async (e) => {
      e.preventDefault();
      const b = e.target.querySelector('button'); b.disabled = true; b.textContent = 'Abrindo…';
      try { db = await Store.entrar($('#senha').value); leitor = Store.leitor; if (!leitor) migrarDemandas(); if (Store.cfgMigrar) await Store.salvarConfig(); const antiga = Store.copiaAntiga; if (leitor) estado.filtros.dem = { status: 'abertas', min: '', busca: '' }; montar(); if (!leitor && Store.cfg?.token && localStorage.getItem('ipjc.visao.versao') !== VERSAO) publicarVisao(true).then(() => { if (db.config.acessos?.publicada) localStorage.setItem('ipjc.visao.versao', VERSAO); }); if (!leitor && antiga) { localStorage.setItem('ipjc.copias.conferidas', String(Store.copiasAntigas().length)); const it = faltandoEm(antiga); if (it.length) setTimeout(() => mostrarRecuperacao(it, 'a cópia guardada neste aparelho com a senha anterior'), 300); }
        if (db.precisaTrocarSenha) { location.hash = '#config'; setTimeout(() => alert('Bem-vinda! Primeiro passo: configure o GitHub e troque a senha provisória (em Configurações).'), 100); } }
      catch (err) { telaLogin(err.message); }
    });
  }
  // a flag de senha provisória sai quando a senha é trocada
  const trocar = Store.trocarSenha.bind(Store);
  Store.trocarSenha = (n) => { delete db.precisaTrocarSenha; return trocar(n); };

  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window._instalar = e; });
  telaLogin();
})();

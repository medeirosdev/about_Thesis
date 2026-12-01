/* =========================================================
   Thesis — mock research engine
   Gera um relatório completo e determinístico a partir da
   ideia digitada (mesma ideia => mesmo relatório).
   Tudo aqui é SIMULADO para fins de demonstração.
   ========================================================= */
window.Engine = (() => {

  /* ---------- seeded random ---------- */
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const makeRng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let R = Math.random;
  const rand = (a, b) => a + R() * (b - a);
  const int = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(R() * arr.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (arr, n) => shuffle(arr).slice(0, n);
  const cap = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const titleCase = (s) => s.split(' ').map((w, i) => (i > 0 && ['of', 'for', 'and', 'the', 'in', 'from', 'with', 'to', 'a', 'on', 'via', 'at', 'as'].includes(w)) ? w : cap(w)).join(' ');
  const deaccent = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const slugify = (s) => deaccent(s.toLowerCase()).replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60);

  /* ---------- linguistics ---------- */
  const STOP = new Set(`a o as os de da do das dos em no na nos nas num numa para pra por pelo pela pelos pelas com sem um uma uns umas e ou que se ao aos à às como mais menos sobre entre partir através atraves usar usando utilizar utilizando uso aplicar aplicando fazer criar desenvolver desenvolvimento novo nova novos novas forma base baseado baseada baseados meio quero ideia minha meu meus minhas pesquisa estudo estudar tipo seus suas sua seu cada todo toda todos todas qual quais quando onde muito muitos the of for and to in on with using use from by an is are be this that via at as its into new based approach study real tempo tempos alguns algumas outro outros outra outras ser estar ter possível possivel`.split(/\s+/));
  const GENERIC = new Set(['sinais', 'dados', 'informações', 'informacoes', 'padrões', 'padroes', 'resultados', 'usos', 'modelo', 'modelos', 'técnicas', 'tecnicas', 'método', 'metodo', 'métodos', 'metodos', 'ferramenta', 'ferramentas', 'plataforma', 'solução', 'solucao', 'problema', 'problemas', 'impacto', 'efeito', 'efeitos', 'sistema', 'sistemas', 'abordagem', 'linguagem', 'aprendizado', 'aprendizagem', 'redes', 'rede']);
  const ADJ = new Set(['precoce', 'precoces', 'espontânea', 'espontânea', 'espontaneo', 'espontâneo', 'público', 'públicos', 'pública', 'públicas', 'ilegal', 'ilegais', 'tropical', 'tropicais', 'digital', 'digitais', 'aprovados', 'aprovadas', 'diabética', 'diabético', 'offshore', 'político', 'política', 'políticas', 'social', 'sociais', 'urbano', 'urbana', 'urbanos', 'rural', 'rurais', 'clínico', 'clínica', 'clínicos', 'brasileiro', 'brasileira', 'brasileiros', 'automático', 'automática', 'eficiente', 'sustentável', 'renovável', 'renováveis', 'genético', 'genética', 'crônico', 'crônica', 'crônicas', 'mental', 'neurais', 'neural', 'profundo', 'remoto', 'federado', 'escolar', 'escolares', 'industrial', 'agrícola', 'agrícolas', 'marinho', 'marinha', 'solar', 'eólica', 'eólicas', 'raras', 'rara', 'infantil', 'idosos', 'online']);

  const PHRASES = [
    ['modelos de linguagem', { method: true, en: 'large language models', pt: 'LLMs' }],
    ['modelo de linguagem', { method: true, en: 'language models', pt: 'modelos de linguagem' }],
    ['llms', { method: true, en: 'large language models', pt: 'LLMs' }],
    ['llm', { method: true, en: 'large language models', pt: 'LLMs' }],
    ['emissões de óxido nitroso', { subject: true, en: 'nitrous oxide emissions', pt: 'emissões de N₂O' }],
    ['óxido nitroso', { subject: true, en: 'nitrous oxide', pt: 'óxido nitroso' }],
    ['emissões de carbono', { subject: true, en: 'carbon emissions', pt: 'emissões de carbono' }],
    ['gases de efeito estufa', { subject: true, en: 'greenhouse gas emissions', pt: 'gases de efeito estufa' }],
    ['saúde mental', { subject: true, en: 'mental health', pt: 'saúde mental' }],
    ['aprendizado federado', { method: true, en: 'federated learning', pt: 'aprendizado federado' }],
    ['aprendizado profundo', { method: true, en: 'deep learning', pt: 'deep learning' }],
    ['deep learning', { method: true, en: 'deep learning', pt: 'deep learning' }],
    ['aprendizado de máquina', { method: true, en: 'machine learning', pt: 'aprendizado de máquina' }],
    ['machine learning', { method: true, en: 'machine learning', pt: 'machine learning' }],
    ['aprendizado por reforço', { method: true, en: 'reinforcement learning', pt: 'aprendizado por reforço' }],
    ['grafos de conhecimento', { method: true, en: 'knowledge graphs', pt: 'grafos de conhecimento' }],
    ['grafo de conhecimento', { method: true, en: 'knowledge graphs', pt: 'grafos de conhecimento' }],
    ['visão computacional', { method: true, en: 'computer vision', pt: 'visão computacional' }],
    ['sensoriamento remoto', { method: true, en: 'remote sensing', pt: 'sensoriamento remoto' }],
    ['redes neurais', { method: true, en: 'neural networks', pt: 'redes neurais' }],
    ['rede neural', { method: true, en: 'neural networks', pt: 'redes neurais' }],
    ['gêmeos digitais', { method: true, en: 'digital twins', pt: 'gêmeos digitais' }],
    ['gêmeo digital', { method: true, en: 'digital twins', pt: 'gêmeos digitais' }],
    ['transformers', { method: true, en: 'transformers', pt: 'transformers' }],
    ['ia generativa', { method: true, en: 'generative AI', pt: 'IA generativa' }],
    ['crispr', { method: true, en: 'CRISPR', pt: 'CRISPR' }],
    ['simulação', { method: true, en: 'simulation', pt: 'simulação' }],
    ['inteligência artificial', { method: true, en: 'artificial intelligence', pt: 'IA' }],
    ['algoritmos de recomendação', { subject: true, en: 'recommender systems', pt: 'algoritmos de recomendação' }],
    ['algoritmo de recomendação', { subject: true, en: 'recommender systems', pt: 'algoritmos de recomendação' }],
    ['redes sociais', { subject: true, en: 'social media', pt: 'redes sociais' }],
    ['tempo real', { modifier: true, en: 'real-time', pt: 'tempo real' }],
    ['mudanças climáticas', { subject: true, en: 'climate change', pt: 'mudanças climáticas' }],
    ['mudança climática', { subject: true, en: 'climate change', pt: 'mudanças climáticas' }],
  ];

  const GOALS = [
    [/detect|detecç|detecc|identific|rastre/, { en: 'detection', pt: 'detecção' }],
    [/prev[eê]r|previs|predi|predizer|forecast/, { en: 'prediction', pt: 'predição' }],
    [/diagn[oó]s/, { en: 'diagnosis', pt: 'diagnóstico' }],
    [/classific/, { en: 'classification', pt: 'classificação' }],
    [/descob|reposicion/, { en: 'discovery', pt: 'descoberta' }],
    [/monitor/, { en: 'monitoring', pt: 'monitoramento' }],
    [/reduz|mitig|diminu/, { en: 'mitigation', pt: 'mitigação' }],
    [/otimiz/, { en: 'optimization', pt: 'otimização' }],
    [/ger(ar|ação)|sintetiz/, { en: 'generation', pt: 'geração' }],
    [/impacto|efeito|influ/, { en: 'impact assessment', pt: 'avaliação de impacto' }],
    [/estim|quantific|medi[rç]/, { en: 'estimation', pt: 'estimativa' }],
  ];

  const DICT = {
    alzheimer: "Alzheimer's disease", fala: 'speech', voz: 'voice', espontânea: 'spontaneous', espontâneo: 'spontaneous', precoce: 'early', precoces: 'early',
    medicamentos: 'drugs', medicamento: 'drugs', fármacos: 'drugs', fármaco: 'drugs', aprovados: 'approved', retinopatia: 'retinopathy', diabética: 'diabetic',
    hospitais: 'hospitals', hospital: 'hospitals', públicos: 'public', público: 'public', pública: 'public', desmatamento: 'deforestation', ilegal: 'illegal',
    amazônia: 'the Amazon', amazonia: 'the Amazon', floresta: 'forests', florestas: 'forests', solo: 'soils', solos: 'soils', tropicais: 'tropical', tropical: 'tropical',
    cana: 'sugarcane', resíduos: 'residues', emissões: 'emissions', câncer: 'cancer', cancer: 'cancer', mama: 'breast', pulmão: 'lung', pele: 'skin',
    doença: 'disease', doenças: 'diseases', pacientes: 'patients', paciente: 'patients', idosos: 'older adults', crianças: 'children', escolas: 'schools',
    educação: 'education', polarização: 'polarization', política: 'political', político: 'political', eleições: 'elections', turbinas: 'turbines', turbina: 'turbines',
    eólicas: 'wind', eólica: 'wind', falhas: 'failures', falha: 'failures', baterias: 'batteries', bateria: 'batteries', hidrogênio: 'hydrogen', energia: 'energy',
    imagens: 'images', imagem: 'images', satélite: 'satellite', satélites: 'satellite', água: 'water', rios: 'rivers', chuva: 'rainfall', secas: 'droughts', seca: 'drought',
    pragas: 'pests', soja: 'soybean', milho: 'maize', café: 'coffee', gado: 'cattle', proteínas: 'proteins', proteína: 'proteins', genes: 'genes', genoma: 'genome',
    cérebro: 'brain', sono: 'sleep', depressão: 'depression', ansiedade: 'anxiety', saúde: 'health', mental: 'mental', texto: 'text', textos: 'texts', vídeos: 'videos',
    cidades: 'cities', cidade: 'cities', tráfego: 'traffic', trânsito: 'traffic', mobilidade: 'mobility', qualidade: 'quality', ar: 'air', poluição: 'pollution',
    estudantes: 'students', alunos: 'students', professores: 'teachers', desinformação: 'misinformation', notícias: 'news', biochar: 'biochar', nitrogênio: 'nitrogen',
    offshore: 'offshore', usuários: 'users', brasil: 'Brazil', brasileiro: 'Brazilian', brasileira: 'Brazilian', brasileiros: 'Brazilian', sus: 'the Brazilian public health system',
    rurais: 'rural', rural: 'rural', urbanos: 'urban', urbana: 'urban', urbano: 'urban', clima: 'climate', carbono: 'carbon', biodiversidade: 'biodiversity', espécies: 'species',
    vacinas: 'vaccines', vacina: 'vaccines', antibióticos: 'antibiotics', bactérias: 'bacteria', vírus: 'viruses', dengue: 'dengue', malária: 'malaria', tuberculose: 'tuberculosis',
    coração: 'heart', cardíaco: 'cardiac', cardíacas: 'cardiac', sangue: 'blood', exames: 'clinical exams', laudos: 'clinical reports', prontuários: 'health records',
  };
  const translate = (w) => {
    const l = w.toLowerCase();
    if (DICT[l]) return DICT[l];
    let e = deaccent(l);
    const rules = [[/ções$/, 'tions'], [/coes$/, 'tions'], [/ção$/, 'tion'], [/cao$/, 'tion'], [/patia$/, 'pathy'], [/logia$/, 'logy'], [/dades$/, 'ties'], [/dade$/, 'ty'],
      [/ância$/, 'ance'], [/ancia$/, 'ance'], [/ência$/, 'ence'], [/encia$/, 'ence'], [/mente$/, 'ly'], [/icos$/, 'ics'], [/icas$/, 'ics'], [/ico$/, 'ic'], [/ica$/, 'ic'],
      [/osos$/, 'ous'], [/oso$/, 'ous'], [/ário$/, 'ary'], [/ario$/, 'ary'], [/ismo$/, 'ism'], [/ista$/, 'ist'], [/ivo$/, 'ive'], [/iva$/, 'ive'], [/agem$/, 'age'], [/ia$/, 'y']];
    for (const [re, rep] of rules) if (re.test(e)) return e.replace(re, rep);
    return e;
  };

  /* ---------- field profiles ---------- */
  const FIELDS = {
    health: {
      name: 'Ciências da Saúde', match: /saúde|saude|doen|alzheimer|parkinson|c[aâ]ncer|diagn|pacient|cl[ií]nic|hospital|medicament|f[aá]rmac|retinopat|diabet|covid|neuro|card[ií]|genom|prote[ií]n|drug|clinical|medical|tumor|\bsus\b|vacina|dengue|mal[aá]ria|depress|ansiedad|sangue|exame|prontu/,
      venues: ['The Lancet Digital Health', 'Nature Medicine', 'npj Digital Medicine', 'JAMA Network Open', 'BMJ', 'PLOS Medicine', 'medRxiv', 'Journal of Biomedical Informatics', 'Scientific Reports', 'Cadernos de Saúde Pública'],
      methods: [{ en: 'deep learning', pt: 'deep learning' }, { en: 'machine learning', pt: 'aprendizado de máquina' }],
      metric: 'AUC / sensibilidade', pop: 'Pacientes adultos',
      institutions: [['Fiocruz', 'BR'], ['Karolinska Institutet', 'SE'], ['Johns Hopkins University', 'US'], ['Hospital Israelita Albert Einstein', 'BR'], ['Universidade Federal de São Paulo', 'BR']],
      datasets: [
        { name: 'MIMIC-IV', desc: 'Registros eletrônicos de UTI, notas clínicas e sinais vitais.', size: '~300k internações', license: 'PhysioNet (credenciado)', type: 'Clínico' },
        { name: 'UK Biobank', desc: 'Coorte com dados genéticos, de imagem e de estilo de vida.', size: '500k participantes', license: 'Acesso sob aplicação', type: 'Coorte' },
        { name: 'DATASUS', desc: 'Dados públicos do SUS: internações, mortalidade, atenção básica.', size: 'Nacional, desde 1992', license: 'Aberto', type: 'Saúde pública' },
        { name: 'ELSA-Brasil', desc: 'Estudo longitudinal de saúde do adulto em 6 capitais brasileiras.', size: '15k participantes', license: 'Sob solicitação', type: 'Coorte' },
        { name: 'PhysioNet', desc: 'Repositório de sinais fisiológicos e bases clínicas abertas.', size: '200+ bases', license: 'Variada', type: 'Sinais' },
      ],
      grantsExtra: [{ agency: 'NIH', name: 'R21 Exploratory/Developmental Research', value: 'US$ 275 mil', deadline: '2027-02-16', fit: 'Médio' }],
    },
    env: {
      name: 'Ciências Ambientais', match: /amaz[oô]nia|desmatamento|clima|clim[aá]t|carbono|emiss|floresta|[aá]gua|biodivers|sensoriamento|sat[eé]lit|ambient|polui|esp[eé]cies|queimad|cerrado|oceano|rios?\b/,
      venues: ['Nature Climate Change', 'Remote Sensing of Environment', 'Global Change Biology', 'Environmental Research Letters', 'PNAS', 'ISPRS Journal of Photogrammetry', 'Science Advances', 'EarthArXiv', 'Acta Amazonica'],
      methods: [{ en: 'remote sensing', pt: 'sensoriamento remoto' }, { en: 'deep learning', pt: 'deep learning' }],
      metric: 'F1 / acurácia por pixel', pop: 'Bioma Amazônia',
      institutions: [['INPE', 'BR'], ['Embrapa', 'BR'], ['University of Maryland', 'US'], ['Wageningen University', 'NL'], ['Instituto Nacional de Pesquisas da Amazônia', 'BR']],
      datasets: [
        { name: 'MapBiomas', desc: 'Mapas anuais de cobertura e uso da terra do Brasil desde 1985.', size: '30 m, anual', license: 'CC-BY', type: 'Uso do solo' },
        { name: 'PRODES / DETER (INPE)', desc: 'Monitoramento oficial de desmatamento na Amazônia Legal.', size: 'Anual + diário', license: 'Aberto', type: 'Desmatamento' },
        { name: 'Sentinel-2 (Copernicus)', desc: 'Imagens multiespectrais com revisita de 5 dias.', size: '10 m, global', license: 'Aberto', type: 'Satélite' },
        { name: 'Landsat Collection 2', desc: 'Série histórica de imagens desde os anos 1970.', size: '30 m, global', license: 'Domínio público', type: 'Satélite' },
        { name: 'Global Forest Watch', desc: 'Perda e ganho de cobertura florestal global anual.', size: '30 m, global', license: 'CC-BY', type: 'Floresta' },
      ],
      grantsExtra: [{ agency: 'Fundo Amazônia', name: 'Chamada de Ciência e Tecnologia', value: 'R$ 2 mi', deadline: '2027-03-30', fit: 'Alto' }],
    },
    agri: {
      name: 'Ciências Agrárias', match: /agr[ií]c|agro|\bcana\b|soja|milho|caf[eé]|plantio|safra|praga|gado|irriga|biochar|lavoura|fertiliz|cultivo/,
      venues: ['Nature Food', 'Field Crops Research', 'Agricultural Systems', 'Computers and Electronics in Agriculture', 'Soil Biology & Biochemistry', 'Pesquisa Agropecuária Brasileira', 'Geoderma', 'bioRxiv'],
      methods: [{ en: 'field experiments', pt: 'experimentos de campo' }, { en: 'machine learning', pt: 'aprendizado de máquina' }],
      metric: 'Produtividade (t/ha)', pop: 'Lavouras tropicais',
      institutions: [['Embrapa', 'BR'], ['ESALQ/USP', 'BR'], ['Wageningen University', 'NL'], ['UC Davis', 'US'], ['CIMMYT', 'MX']],
      datasets: [
        { name: 'CONAB — Séries de Safra', desc: 'Produção, área e produtividade por cultura e UF.', size: 'Desde 1976', license: 'Aberto', type: 'Produção' },
        { name: 'SoilGrids (ISRIC)', desc: 'Propriedades do solo modeladas globalmente.', size: '250 m, global', license: 'CC-BY', type: 'Solo' },
        { name: 'FAOSTAT', desc: 'Estatísticas agrícolas e de emissões de 245 países.', size: 'Desde 1961', license: 'Aberto', type: 'Estatística' },
        { name: 'PlantVillage', desc: 'Imagens de folhas saudáveis e doentes rotuladas.', size: '54k imagens', license: 'CC-BY', type: 'Imagem' },
        { name: 'MapBiomas Agricultura', desc: 'Mapas de culturas temporárias e perenes.', size: '30 m, anual', license: 'CC-BY', type: 'Uso do solo' },
      ],
      grantsExtra: [{ agency: 'Embrapa', name: 'Chamada de Inovação Aberta', value: 'R$ 500 mil', deadline: '2027-01-29', fit: 'Alto' }],
    },
    energy: {
      name: 'Energia & Materiais', match: /energia|solar|bateri|hidrog[eê]n|e[oó]lic|materia|grafeno|cat[aá]lis|pol[ií]mer|turbin|combust|fotovolt|semicondut|el[eé]trico/,
      venues: ['Nature Energy', 'Joule', 'Advanced Materials', 'Applied Energy', 'Energy & Environmental Science', 'IEEE Transactions on Sustainable Energy', 'ACS Nano', 'ChemRxiv'],
      methods: [{ en: 'digital twins', pt: 'gêmeos digitais' }, { en: 'machine learning', pt: 'aprendizado de máquina' }],
      metric: 'Eficiência / MAE', pop: 'Sistemas em operação',
      institutions: [['CNPEM', 'BR'], ['NREL', 'US'], ['Fraunhofer ISE', 'DE'], ['DTU', 'DK'], ['COPPE/UFRJ', 'BR']],
      datasets: [
        { name: 'Materials Project', desc: 'Propriedades calculadas de 150k+ materiais inorgânicos.', size: '150k materiais', license: 'CC-BY', type: 'Materiais' },
        { name: 'NSRDB (NREL)', desc: 'Base de radiação solar com alta resolução temporal.', size: '4 km, horária', license: 'Aberto', type: 'Solar' },
        { name: 'Open Catalyst (OC20)', desc: 'Simulações DFT para descoberta de catalisadores.', size: '1.3M relaxações', license: 'CC-BY', type: 'Química' },
        { name: 'ONS — Dados Abertos', desc: 'Geração, carga e intercâmbio do sistema elétrico brasileiro.', size: 'Horária, nacional', license: 'Aberto', type: 'Rede elétrica' },
        { name: 'SCADA eólico (Kelmarsh)', desc: 'Dados SCADA abertos de parque eólico real.', size: '6 turbinas, 5 anos', license: 'CC-BY', type: 'Sensores' },
      ],
      grantsExtra: [{ agency: 'ANEEL', name: 'Programa de P&D', value: 'R$ 3 mi', deadline: '2027-04-14', fit: 'Alto' }],
    },
    social: {
      name: 'Ciências Sociais', match: /polariz|pol[ií]tic|educa|social|desigual|elei[cç]|econom|pobreza|g[eê]nero|viol[eê]ncia|desinforma|not[ií]cia|recomenda|m[ií]dia|escola|alunos|estudantes|democr/,
      venues: ['Nature Human Behaviour', 'American Political Science Review', 'Journal of Communication', 'Political Communication', 'Science Advances', 'SocArXiv', 'Opinião Pública', 'New Media & Society'],
      methods: [{ en: 'computational social science', pt: 'ciência social computacional' }, { en: 'causal inference', pt: 'inferência causal' }],
      metric: 'Efeito causal (ATE)', pop: 'Usuários brasileiros',
      institutions: [['FGV', 'BR'], ['Universidade de Brasília', 'BR'], ['Oxford Internet Institute', 'UK'], ['Princeton University', 'US'], ['Sciences Po', 'FR']],
      datasets: [
        { name: 'ESEB', desc: 'Estudo Eleitoral Brasileiro — survey pós-eleitoral nacional.', size: 'Desde 2002', license: 'CESOP/Unicamp', type: 'Survey' },
        { name: 'TSE — Dados Abertos', desc: 'Resultados, candidaturas e prestação de contas eleitorais.', size: 'Desde 1945', license: 'Aberto', type: 'Eleitoral' },
        { name: 'PNAD Contínua (IBGE)', desc: 'Pesquisa domiciliar sobre trabalho, renda e educação.', size: '~210k domicílios/tri', license: 'Aberto', type: 'Survey' },
        { name: 'GDELT', desc: 'Eventos e notícias globais codificados automaticamente.', size: 'Desde 1979', license: 'Aberto', type: 'Mídia' },
        { name: 'World Values Survey', desc: 'Valores e crenças em ~100 países ao longo de 7 ondas.', size: '400k+ respostas', license: 'Não comercial', type: 'Survey' },
      ],
      grantsExtra: [{ agency: 'Fundação Lemann', name: 'Pesquisa em Educação Pública', value: 'R$ 400 mil', deadline: '2027-02-27', fit: 'Médio' }],
    },
    ai: {
      name: 'Ciência da Computação & IA', match: /./,
      venues: ['NeurIPS', 'ICML', 'ICLR', 'ACL', 'AAAI', 'Nature Machine Intelligence', 'arXiv', 'IEEE TPAMI', 'CVPR', 'EMNLP'],
      methods: [{ en: 'transformers', pt: 'transformers' }, { en: 'deep learning', pt: 'deep learning' }],
      metric: 'Acurácia / F1', pop: 'Benchmarks públicos',
      institutions: [['Google DeepMind', 'UK'], ['Mila', 'CA'], ['Carnegie Mellon University', 'US'], ['C4AI/USP', 'BR'], ['Allen Institute for AI', 'US']],
      datasets: [
        { name: 'Common Crawl', desc: 'Corpus massivo de páginas web para pré-treinamento.', size: 'Petabytes', license: 'Aberto', type: 'Texto' },
        { name: 'Hugging Face Datasets', desc: 'Hub com 200k+ datasets prontos para ML.', size: '200k+ bases', license: 'Variada', type: 'Hub' },
        { name: 'ImageNet', desc: 'Benchmark clássico de classificação de imagens.', size: '14M imagens', license: 'Pesquisa', type: 'Imagem' },
        { name: 'OpenML', desc: 'Plataforma aberta de datasets e experimentos de ML.', size: '20k+ bases', license: 'Aberto', type: 'Tabular' },
        { name: 'Corpus Carolina', desc: 'Corpus aberto de português brasileiro contemporâneo.', size: '800M+ tokens', license: 'CC-BY-NC-SA', type: 'Texto PT-BR' },
      ],
      grantsExtra: [{ agency: 'Google', name: 'Research Scholar Program', value: 'US$ 60 mil', deadline: '2027-01-15', fit: 'Médio' }],
    },
  };
  const FIELD_ORDER = ['health', 'agri', 'env', 'energy', 'social', 'ai'];

  const GLOBAL_INST = [['Universidade de São Paulo', 'BR'], ['Unicamp', 'BR'], ['UFMG', 'BR'], ['UFRJ', 'BR'], ['UFRGS', 'BR'], ['UFPE', 'BR'], ['MIT', 'US'], ['Stanford University', 'US'], ['University of Oxford', 'UK'], ['ETH Zürich', 'CH'], ['University of Toronto', 'CA'], ['Tsinghua University', 'CN'], ['Max Planck Institute', 'DE'], ['KAIST', 'KR'], ['University College London', 'UK'], ['University of Tokyo', 'JP'], ['Universidad de Buenos Aires', 'AR'], ['TU Delft', 'NL']];
  const FIRST = ['Ana', 'Lucas', 'Mariana', 'Rafael', 'Beatriz', 'Thiago', 'Camila', 'Pedro', 'Juliana', 'Gabriel', 'Aisha', 'Kenji', 'Lena', 'Tomás', 'Priya', 'Omar', 'Sofia', 'Daniel', 'Mei', 'Jonas', 'Amara', 'Hugo', 'Ingrid', 'Arjun', 'Noor', 'Elena', 'Kwame', 'Yuki', 'Marta', 'Felipe', 'Clara', 'Ravi', 'Leila', 'Mateus', 'Hana', 'Diego'];
  const LAST = ['Okafor', 'Rahman', 'Lindqvist', 'Moreira', 'Tanaka', 'Haddad', 'Novak', 'Ferreira', 'Castillo', 'Andersen', 'Nakamura', 'Oliveira', 'Mensah', 'Schulz', 'Costa', 'Kowalski', 'Iyer', 'Duarte', 'Fischer', 'Albuquerque', 'Zhang', 'Bianchi', 'Santos', 'Petrov', 'Holm', 'Barbosa', 'Kim', 'Laurent', 'Ribeiro', 'Ahmadi', 'Vasquez', 'Brandt', 'Teixeira', 'Osei', 'Wu', 'Carvalho'];
  const COUNTRY = { BR: 'Brasil', US: 'EUA', UK: 'Reino Unido', CH: 'Suíça', CA: 'Canadá', CN: 'China', DE: 'Alemanha', KR: 'Coreia do Sul', JP: 'Japão', AR: 'Argentina', NL: 'Holanda', SE: 'Suécia', FR: 'França', DK: 'Dinamarca', MX: 'México' };
  const FLAG = { BR: '🇧🇷', US: '🇺🇸', UK: '🇬🇧', CH: '🇨🇭', CA: '🇨🇦', CN: '🇨🇳', DE: '🇩🇪', KR: '🇰🇷', JP: '🇯🇵', AR: '🇦🇷', NL: '🇳🇱', SE: '🇸🇪', FR: '🇫🇷', DK: '🇩🇰', MX: '🇲🇽' };

  /* ---------- concept extraction ---------- */
  function analyze(idea) {
    const lower = idea.toLowerCase();
    let rest = ' ' + lower.replace(/[“”"'(),.;:!?\[\]{}]/g, ' ') + ' ';
    const methods = [], subjects = [], modifiers = [];
    // multi-word phrases become placeholders so word order is preserved
    const hits = [];
    for (const [ph, meta] of PHRASES) {
      const re = new RegExp(`(^|\\s)${ph}(?=\\s|$)`, 'g');
      if (re.test(rest)) { hits.push(meta); rest = rest.replace(new RegExp(`(^|\\s)${ph}(?=\\s|$)`, 'g'), `$1§${hits.length - 1}`); }
    }
    let goal = { en: 'analysis', pt: 'análise' };
    for (const [re, g] of GOALS) if (re.test(lower)) { goal = g; break; }

    const tokens = rest.split(/\s+/).filter(Boolean);
    const original = idea.replace(/[“”"'(),.;:!?\[\]{}]/g, ' ').split(/\s+/);
    const origMap = {}; original.forEach(w => { origMap[w.toLowerCase()] = w; });
    const seen = new Set();
    const keywords = [];
    let goalPos = -1;
    tokens.forEach((t, pos) => {
      if (t.startsWith('§')) {
        const meta = hits[Number(t.slice(1))]; if (!meta) return;
        if (meta.method && !methods.some(m => m.en === meta.en)) methods.push({ en: meta.en, pt: meta.pt });
        if (meta.subject) subjects.push({ en: meta.en, pt: meta.pt, adj: false, pos });
        if (meta.modifier) modifiers.push({ en: meta.en, pt: meta.pt, pos });
        return;
      }
      if (t.length < 3 || STOP.has(t) || seen.has(t)) return;
      seen.add(t);
      if (GOALS.some(([re]) => re.test(t))) { if (goalPos < 0) goalPos = pos; return; }
      keywords.push(t);
      if (GENERIC.has(t)) return;
      const isAdj = ADJ.has(t);
      const item = { en: translate(t), pt: origMap[t] || t, adj: isAdj, pos };
      if (isAdj) modifiers.push(item); else subjects.push(item);
    });
    let fieldKey = 'ai';
    for (const k of FIELD_ORDER) { if (FIELDS[k].match.test(lower)) { fieldKey = k; break; } }
    const field = FIELDS[fieldKey];
    if (!methods.length) methods.push(...field.methods);
    if (methods.length === 1) methods.push(field.methods.find(m => m.en !== methods[0].en) || { en: 'statistical modeling', pt: 'modelagem estatística' });

    // s1 = what comes right after the goal verb ("detectar X"), s2 = the means/signal
    const after = subjects.filter(s => s.pos > goalPos), before = subjects.filter(s => s.pos < goalPos);
    let s1 = after[0] || before[0];
    let s2 = after.find(s => s !== s1) || before.find(s => s !== s1);
    if (goal.en === 'impact assessment' && s1 && s2 && after.includes(s2)) [s1, s2] = [s2, s1]; // "impacto de X na Y" → Y is the outcome
    const FALLBACK_SIGNAL = { health: ['clinical data', 'dados clínicos'], energy: ['sensor data', 'dados de sensores'], env: ['satellite imagery', 'imagens de satélite'], agri: ['field data', 'dados de campo'], social: ['survey data', 'dados de survey'], ai: ['benchmark data', 'dados de benchmark'] }[fieldKey];
    const fb = { en: FALLBACK_SIGNAL[0], pt: FALLBACK_SIGNAL[1], pos: -9 };
    s1 = s1 || { en: 'complex systems', pt: 'sistemas complexos', pos: -9 };
    s2 = s2 || fb;
    // merge "falhas em turbinas eólicas" → "wind turbine failures"
    const LINK = new Set(['de', 'em', 'do', 'da', 'dos', 'das', 'no', 'na', 'nos', 'nas']);
    if (s1.pos >= 0 && s2.pos === s1.pos + 2 && LINK.has(tokens[s1.pos + 1])) {
      const m2 = modifiers.find(m => m.adj && m.pos === s2.pos + 1);
      const end = s2.pos + (m2 ? 1 : 0);
      s1 = { en: `${m2 ? m2.en + ' ' : ''}${s2.en.replace(/s$/, '')} ${s1.en}`, pt: `${s1.pt} ${tokens[s1.pos + 1]} ${s2.pt}${m2 ? ' ' + m2.pt : ''}`, pos: s1.pos };
      s2 = subjects.find(s => s.pos > end) || fb;
    }
    // Portuguese adjectives follow the noun: only attach if it comes right after s1
    const mod = modifiers.find(m => m.adj && m.pos === s1.pos + 1) || null;
    const brazil = /brasil|\bsus\b|amaz[oô]nia|p[uú]blic|brasileir|cerrado|nordeste|capes|cnpq/.test(lower);

    const concepts = [...new Set([
      ...methods.map(m => m.pt), goal.pt, ...subjects.map(s => s.pt.toLowerCase()), ...modifiers.map(m => m.pt.toLowerCase()),
    ])].filter(Boolean).slice(0, 10);

    return { idea, lower, methods, goal, s1, s2, mod, subjects, modifiers, keywords, concepts, fieldKey, field, brazil };
  }

  /* ---------- builders ---------- */
  const fakeName = () => `${pick(FIRST)} ${pick(LAST)}`;
  const initials = (n) => n.split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase();
  const shortAuthor = (n) => { const [f, ...l] = n.split(' '); return `${l.join(' ')}, ${f[0]}.`; };

  function buildTitles(a) {
    const M = a.methods[0].en, M2 = a.methods[1].en;
    const S1 = (a.mod && a.mod.adj ? a.mod.en + ' ' : '') + a.s1.en;
    const S2 = a.s2.en, G = a.goal.en;
    const t = [
      `${G} of ${S1} from ${S2} using ${M}`,
      `${M} for ${S1} ${G}: a systematic review and meta-analysis`,
      `Towards robust ${S1} ${G} with ${M}`,
      `Benchmarking ${M} and ${M2} for ${S1} ${G}`,
      `A multimodal framework for ${S1} ${G}`,
      `On the limits of ${M} in ${S1} research`,
      `${S2} as a signal for ${S1}: evidence from a multi-site study`,
      `Explainable ${M} for ${S1} ${G}`,
      `Low-resource ${S1} ${G}: lessons from the Global South`,
      `Self-supervised representations of ${S2} for downstream ${S1} tasks`,
      `External validation of ${M}-based ${S1} ${G} models`,
      `${S1}: a scoping review of ${M2} applications (2015–2025)`,
      `Bias and fairness in ${M} for ${S1}`,
      `Longitudinal ${G} of ${S1} with ${M2}`,
      `Foundation models meet ${S1}: opportunities and risks`,
      `A large-scale dataset for ${S1} ${G}`,
      `Combining ${M} and domain knowledge for ${S1}`,
      `${a.mod && !a.mod.adj ? a.mod.en + ' ' : 'Scalable '}${S1} ${G} in resource-constrained settings`,
      `Causal analysis of ${S2} and ${S1}`,
      `Cross-lingual transfer of ${M} for ${S1}`,
      `Uncertainty quantification in ${S1} ${G}`,
      `Graph-based modeling of ${S1} and ${S2}`,
      `Probing ${M} representations of ${S1}`,
      `Interpretable features of ${S2} predict ${S1} outcomes`,
      `Reproducibility of ${S1} ${G} studies: an audit`,
      `Federated and privacy-preserving approaches to ${S1}`,
      `${M2}-driven ${G} of ${S1}: a pilot study`,
      `Toward clinical and real-world deployment of ${S1} ${G} systems`,
    ];
    return t.map(titleCase);
  }

  function buildPapers(a, n = 28) {
    const titles = shuffle(buildTitles(a)).slice(0, n);
    const types = ['Artigo', 'Artigo', 'Artigo', 'Conferência', 'Conferência', 'Preprint', 'Revisão'];
    const mPT = a.methods[0].pt, m2PT = a.methods[1].pt, s1 = a.s1.pt, s2 = a.s2.pt, gPT = a.goal.pt;
    const ds = a.field.datasets;
    const tldrs = [
      () => `Propõe ${mPT} para ${gPT} de ${s1} e reporta AUC de 0,${int(78, 94)} em ${pick(ds).name}.`,
      () => `Revisão de ${int(38, 140)} estudos; conclui que a maioria carece de validação externa.`,
      () => `Mostra que ${mPT} supera baselines clássicos em ${int(6, 21)}%, mas com amostra de apenas ${int(80, 600)} casos.`,
      () => `Introduz um novo dataset com ${int(2, 40)}k amostras rotuladas e um benchmark público.`,
      () => `Compara ${mPT} e ${m2PT}; desempenho cai ${int(9, 30)}% em dados de outra instituição.`,
      () => `Estudo multicêntrico em ${int(3, 12)} países; identifica viés sistemático por subgrupo.`,
      () => `Usa ${s2} como sinal principal e alcança desempenho próximo ao de especialistas humanos.`,
      () => `Apresenta método interpretável que destaca as variáveis mais associadas a ${s1}.`,
      () => `Estudo-piloto com ${int(40, 300)} participantes; resultados promissores, mas sem grupo controle.`,
      () => `Discute riscos éticos e regulatórios e propõe um checklist de reporte para a área.`,
    ];
    const papers = titles.map((title, i) => {
      const year = Math.min(2026, Math.max(2014, Math.round(2026 - Math.pow(R(), 1.8) * 11)));
      const type = i === 1 ? 'Revisão' : pick(types);
      const venue = type === 'Preprint' ? pick(['arXiv', 'medRxiv', 'bioRxiv', 'SSRN', 'EarthArXiv', 'SocArXiv'].filter(v => a.fieldKey === 'ai' ? v === 'arXiv' : true)) : pick(a.field.venues);
      const authors = Array.from({ length: int(3, 7) }, fakeName);
      const age = 2026 - year;
      const citations = Math.round(Math.max(0, (age + 0.4) * rand(4, 46) * (type === 'Revisão' ? 2.4 : 1)));
      return {
        id: `p${i + 1}`,
        title, authors, year, venue, type, citations,
        relevance: 0,
        oa: R() > 0.35,
        tldr: pick(tldrs)(),
        doi: `10.${int(1000, 9999)}/${slugify(venue).slice(0, 6)}.${year}.${int(10000, 99999)}`,
        method: pick([mPT, m2PT, mPT]),
        sample: `${int(1, 90)}${R() > .5 ? 'k' : '0'} amostras`,
        country: pick(GLOBAL_INST.concat(a.field.institutions))[1],
        abstract: `Neste trabalho investigamos ${gPT} de ${s1} a partir de ${s2}. Desenvolvemos uma abordagem baseada em ${mPT} e a avaliamos em ${pick(ds).name}${R() > .5 ? ' e em uma coorte própria' : ''}. Nossos resultados indicam ganhos consistentes em relação a métodos tradicionais, especialmente em ${pick(['casos iniciais', 'subgrupos sub-representados', 'cenários com poucos dados', 'condições ruidosas'])}. Discutimos limitações relacionadas a ${pick(['tamanho amostral', 'generalização entre populações', 'interpretabilidade', 'viés de seleção'])} e direções futuras.`,
        saved: false,
      };
    });
    // relevance: decreasing with jitter
    papers.forEach((p, i) => { p.relevance = Math.max(52, Math.round(98 - i * rand(1.2, 1.9))); });
    papers.sort((x, y) => y.relevance - x.relevance);
    return papers;
  }

  function buildResearchers(a, papers) {
    const pool = shuffle(a.field.institutions.concat(GLOBAL_INST));
    const tags = ['Mais citado', 'Em ascensão', 'Pioneiro', 'Indústria', 'Colaborador ideal', 'Revisor frequente'];
    const out = [];
    for (let i = 0; i < 14; i++) {
      const [inst, cc] = pool[i % pool.length];
      const name = fakeName();
      const h = Math.max(8, Math.round(78 - i * rand(2.5, 5)));
      out.push({
        id: `r${i + 1}`, name, initials: initials(name), inst, cc, country: COUNTRY[cc], flag: FLAG[cc],
        h, papers: int(3, 26), citations: h * int(60, 140),
        role: pick(['Professor(a) Titular', 'Professor(a) Associado(a)', 'Pesquisador(a) Sênior', 'Pós-doc', 'Líder de Lab', 'Cientista Pesquisador(a)']),
        tag: i === 0 ? 'Mais citado' : (cc === 'BR' && R() > .4 ? 'Brasil' : pick(tags)),
        fit: Math.round(rand(58, 96)),
        topics: sample([a.methods[0].pt, a.s1.pt, a.s2.pt, a.goal.pt, a.methods[1].pt, a.field.name], 3),
        recent: pick(papers).title,
        active: 2026 - int(0, 2),
      });
    }
    // ensure at least 3 Brazilians
    let br = out.filter(r => r.cc === 'BR').length;
    const brInst = GLOBAL_INST.filter(x => x[1] === 'BR').concat(a.field.institutions.filter(x => x[1] === 'BR'));
    for (let i = out.length - 1; i >= 0 && br < 3; i--) {
      if (out[i].cc !== 'BR') { const [inst] = pick(brInst); Object.assign(out[i], { inst, cc: 'BR', country: 'Brasil', flag: FLAG.BR, tag: 'Brasil' }); br++; }
    }
    return out;
  }

  function buildLabs(a, researchers) {
    const names = [`${cap(a.methods[0].pt)} & ${cap(a.s1.pt)} Lab`, `Grupo de ${cap(a.goal.pt)} Computacional`, `Center for ${titleCase(a.s1.en)} Research`, `Laboratório de ${cap(a.s2.pt)}`, `${titleCase(a.methods[1].en)} Group`];
    return names.map((n, i) => {
      const r = researchers[i * 2] || researchers[0];
      return { name: n, inst: r.inst, flag: r.flag, country: r.country, lead: r.name, members: int(6, 34), papers: int(8, 60), focus: sample(r.topics, 2).join(' · ') };
    });
  }

  function buildPriorArt(a, papers, novelty) {
    const closest = papers.slice(0, 3).map(p => ({ ...p, sim: 0 }));
    closest.forEach((c, i) => { c.sim = Math.round(Math.min(96, (100 - novelty) + 22 - i * rand(5, 9))); });
    const dims = [
      { key: 'Problema', yours: `${cap(a.goal.pt)} de ${a.s1.pt}` },
      { key: 'Método', yours: a.methods.map(m => m.pt).slice(0, 2).join(' + ') },
      { key: 'Dados / sinal', yours: cap(a.s2.pt) },
      { key: 'População / contexto', yours: a.brazil ? 'Brasil' : 'Não especificada' },
      { key: 'Métrica principal', yours: a.field.metric },
      { key: 'Desenho do estudo', yours: 'A definir' },
    ];
    const states = ['same', 'part', 'diff'];
    const matrix = dims.map((d, di) => ({
      ...d,
      cells: closest.map((c, ci) => {
        if (di === 0) return R() > .15 ? 'same' : 'part';
        if (di === 3 && a.brazil) return 'diff';
        const bias = novelty / 100; // higher novelty => more diffs
        const r = R();
        return r < (1 - bias) * 0.55 ? 'same' : r < (1 - bias) * 0.55 + 0.25 ? 'part' : 'diff';
      }),
    }));
    const diffs = closest.map((c, i) => ({
      did: `Aplicou ${c.method} a ${a.s1.pt} usando ${pick(a.field.datasets).name}${R() > .5 ? ', com amostra majoritariamente norte-americana/europeia' : ''}.`,
      gap: pick([
        `Não usou ${a.s2.pt} como fonte principal de sinal.`,
        `Sem validação externa ou longitudinal.`,
        `Não considerou populações ${a.brazil ? 'brasileiras' : 'de países de baixa e média renda'}.`,
        `Modelo fechado, sem código ou dados disponíveis.`,
        `Avaliou apenas em ambiente controlado, não no mundo real.`,
      ]),
    }));
    const patents = Array.from({ length: 4 }, (_, i) => ({
      id: pick([`US ${int(10, 12)},${int(100, 999)},${int(100, 999)} B2`, `WO 20${int(21, 25)}/${int(10000, 99999)} A1`, `BR 10 20${int(19, 25)} 0${int(1000, 9999)}-${int(0, 9)}`, `EP ${int(3, 4)} ${int(100, 999)} ${int(100, 999)} A1`]),
      title: titleCase(pick([`System and method for ${a.s1.en} ${a.goal.en}`, `Apparatus for ${a.goal.en} based on ${a.s2.en}`, `${a.methods[0].en} platform for ${a.s1.en}`, `Method for processing ${a.s2.en} signals`])),
      assignee: pick(['Neurava Inc.', 'Orbis Analytics Ltd.', 'Helix Dynamics GmbH', 'Sapiens Labs', 'Veridia Health', 'Terranova AI', 'Quantix S.A.', 'Lumina Systems']),
      year: int(2018, 2025),
      status: pick(['Concedida', 'Em análise', 'Concedida', 'Expirada']),
      sim: int(28, 74 - i * 6),
    }));
    let verdict, verdictText;
    if (novelty < 45) { verdict = 'Já bastante explorado'; verdictText = `Existem trabalhos muito próximos da sua ideia. Para se diferenciar, foque em um recorte ainda não coberto — por exemplo, ${a.brazil ? 'a população brasileira' : 'populações sub-representadas'} ou um desenho longitudinal.`; }
    else if (novelty < 70) { verdict = 'Parcialmente explorado'; verdictText = `O problema já foi estudado, mas não com esta combinação de método, dados e contexto. Sua contribuição está na intersecção — deixe isso explícito no título e no abstract.`; }
    else { verdict = 'Pouco explorado'; verdictText = `Não encontramos trabalhos que combinem estes elementos. Alta novidade — mas confirme se a ausência não se deve a uma barreira prática (dados, custo, regulação).`; }
    return { closest, matrix, diffs, patents, verdict, verdictText };
  }

  function buildLimitations(a) {
    const s1 = a.s1.pt, m = a.methods[0].pt;
    const L = [
      { cat: 'Dados', title: 'Amostras pequenas e pouco diversas', desc: `A mediana dos estudos usa menos de ${int(300, 900)} participantes/amostras, quase sempre de uma única instituição.`, sev: 3, freq: int(58, 81), fix: 'Consórcios multicêntricos, data augmentation e pré-registro do tamanho amostral.' },
      { cat: 'Generalização', title: 'Falta de validação externa', desc: `Apenas ${int(8, 22)}% dos trabalhos testam o modelo em dados de outra população ou instituição.`, sev: 3, freq: int(60, 85), fix: 'Reservar uma coorte externa desde o desenho do estudo.' },
      { cat: 'Viés', title: a.brazil ? 'Sub-representação de dados brasileiros' : 'Viés geográfico e demográfico', desc: `${int(70, 91)}% dos dados vêm de América do Norte, Europa ou China.`, sev: 2, freq: int(45, 75), fix: 'Coletar/usar bases locais e reportar desempenho por subgrupo.' },
      { cat: 'Metodologia', title: 'Vazamento de dados e avaliação otimista', desc: `Divisões treino/teste aleatórias em vez de por paciente/região/tempo inflacionam métricas de ${m}.`, sev: 2, freq: int(25, 48), fix: 'Splits por sujeito/tempo e validação cruzada aninhada.' },
      { cat: 'Interpretabilidade', title: 'Modelos opacos', desc: `Poucos trabalhos explicam por que o modelo prevê ${s1}, dificultando adoção por especialistas.`, sev: 2, freq: int(30, 55), fix: 'SHAP, attention maps e validação qualitativa com especialistas.' },
      { cat: 'Reprodutibilidade', title: 'Código e dados indisponíveis', desc: `Só ${int(18, 35)}% compartilham código; ${int(8, 20)}% compartilham dados.`, sev: 1, freq: int(55, 72), fix: 'Publicar código, pesos e um data card desde o preprint.' },
      { cat: 'Ético / Regulatório', title: a.fieldKey === 'health' ? 'Privacidade e aprovação regulatória (LGPD / ANVISA)' : 'Questões éticas e de governança de dados (LGPD)', desc: 'Uso de dados sensíveis exige consentimento, anonimização e, em alguns casos, aprovação de comitê de ética.', sev: 2, freq: int(20, 40), fix: 'Submeter ao CEP cedo, anonimizar e considerar técnicas de privacidade diferencial.' },
    ];
    return L;
  }

  function buildGaps(a) {
    const s1 = a.s1.pt, s2 = a.s2.pt, m = a.methods[0].pt, m2 = a.methods[1].pt, g = a.goal.pt;
    return [
      { title: `${cap(g)} de ${s1} ${a.brazil ? 'com dados brasileiros' : 'em contextos sub-representados'}`, why: `Nenhum dos trabalhos mais próximos avaliou ${a.brazil ? 'dados do Brasil' : 'contextos de países de baixa e média renda'}.`, hypothesis: `Modelos treinados localmente terão desempenho ≥ ${int(8, 15)}% superior aos importados.`, potential: int(82, 96), effort: 'Médio', tag: 'Lacuna geográfica' },
      { title: `Estudo longitudinal com ${s2}`, why: 'A literatura é dominada por estudos transversais; quase não há acompanhamento ao longo do tempo.', hypothesis: `Mudanças em ${s2} ao longo do tempo antecipam ${s1} melhor do que medidas pontuais.`, potential: int(75, 90), effort: 'Alto', tag: 'Lacuna de desenho' },
      { title: `Combinar ${m} com conhecimento de domínio`, why: `Abordagens puramente data-driven dominam; modelos híbridos são raros (< ${int(5, 12)}% dos trabalhos).`, hypothesis: `Incorporar restrições de domínio reduz a necessidade de dados em ~${int(30, 60)}%.`, potential: int(70, 86), effort: 'Médio', tag: 'Lacuna metodológica' },
      { title: `Benchmark aberto para ${g} de ${s1}`, why: 'Não existe benchmark padronizado — cada grupo usa métricas e splits diferentes.', hypothesis: 'Um benchmark público vira referência e gera alto número de citações.', potential: int(68, 84), effort: 'Médio', tag: 'Infraestrutura' },
      { title: `Comparação justa entre ${m} e ${m2}`, why: 'Resultados conflitantes na literatura devido a protocolos diferentes.', hypothesis: `Sob o mesmo protocolo, a diferença entre ${m} e ${m2} é menor do que o reportado.`, potential: int(55, 72), effort: 'Baixo', tag: 'Replicação' },
    ];
  }

  function buildResources(a) {
    const s1slug = slugify(a.s1.en).split('-').slice(-1)[0] || 'research';
    const mslug = slugify(a.methods[0].en).replace(/-/g, '');
    const repos = [
      { name: `${s1slug}-${mslug}`, owner: slugify(pick(LAST)) + '-lab', stars: int(800, 4200), lang: pick(['Python', 'Python', 'Jupyter', 'R']), desc: `Implementação de referência de ${a.methods[0].pt} para ${a.s1.pt}.`, updated: `há ${int(2, 20)} dias` },
      { name: `awesome-${s1slug}`, owner: slugify(pick(LAST)), stars: int(500, 2600), lang: 'Markdown', desc: `Lista curada de artigos, datasets e ferramentas sobre ${a.s1.pt}.`, updated: `há ${int(1, 9)} dias` },
      { name: `${s1slug}-bench`, owner: slugify(pick(LAST)) + '-group', stars: int(120, 900), lang: 'Python', desc: `Benchmark e baselines para ${a.goal.pt} de ${a.s1.pt}.`, updated: `há ${int(1, 5)} meses` },
      { name: `${slugify(a.s2.en).split('-')[0]}-toolkit`, owner: slugify(pick(LAST)), stars: int(200, 1500), lang: pick(['Python', 'Julia', 'C++']), desc: `Pré-processamento e extração de features de ${a.s2.pt}.`, updated: `há ${int(1, 30)} dias` },
      { name: `${s1slug}-pt-br`, owner: 'thesis-community', stars: int(30, 300), lang: 'Python', desc: `Adaptação para português e dados brasileiros.`, updated: `há ${int(1, 12)} semanas` },
    ];
    const grants = [
      { agency: 'FAPESP', name: 'Jovem Pesquisador (JP)', value: 'até R$ 1,5 mi', deadline: '2027-01-20', fit: 'Alto' },
      { agency: 'CNPq', name: 'Chamada Universal', value: 'até R$ 200 mil', deadline: '2027-03-10', fit: 'Alto' },
      { agency: 'Instituto Serrapilheira', name: 'Chamada Pública de Apoio à Ciência', value: 'R$ 700 mil', deadline: '2027-05-05', fit: 'Médio' },
      { agency: 'Horizon Europe', name: 'MSCA Postdoctoral Fellowships', value: '€ 200 mil', deadline: '2027-09-09', fit: 'Médio' },
      ...a.field.grantsExtra,
    ];
    return { datasets: a.field.datasets, repos, grants };
  }

  function buildTimeline(a, papers, novelty) {
    const years = []; let base = rand(2, 6);
    const growth = rand(1.22, 1.42);
    for (let y = 2014; y <= 2026; y++) {
      base *= growth * rand(0.92, 1.08);
      years.push({ y, n: Math.round(base * (y === 2026 ? 0.85 : 1)) });
    }
    const total = years.reduce((s, x) => s + x.n, 0);
    const mile = [
      { y: int(2014, 2016), t: `Primeiros trabalhos aplicando ${a.methods[1].pt} a ${a.s1.pt}` },
      { y: int(2017, 2019), t: `Lançamento de ${pick(a.field.datasets).name} acelera a área` },
      { y: int(2020, 2022), t: `Primeira revisão sistemática consolida o campo` },
      { y: int(2023, 2024), t: `${cap(a.methods[0].pt)} passa a dominar as publicações` },
      { y: 2025, t: a.brazil ? 'Primeiros estudos com dados brasileiros aparecem' : 'Crescem críticas sobre validação e viés' },
    ].sort((x, y) => x.y - y.y);
    return { years, total, mile, cagr: Math.round((growth - 1) * 100) };
  }

  /* ---------- public: generate ---------- */
  function generate(idea, opts = {}) {
    R = makeRng(hash(idea.trim().toLowerCase()));
    const a = analyze(idea);
    const novelty = int(34, 84);
    const papers = buildPapers(a, 28);
    const researchers = buildResearchers(a, papers);
    const labs = buildLabs(a, researchers);
    const prior = buildPriorArt(a, papers, novelty);
    const limitations = buildLimitations(a);
    const gaps = buildGaps(a);
    const resources = buildResources(a);
    const timeline = buildTimeline(a, papers, novelty);
    const stats = {
      scanned: int(4200, 18000), papers: timeline.total, shown: papers.length,
      researchers: int(60, 240), patents: int(6, 48), repos: int(12, 90), datasets: resources.datasets.length,
      countries: int(18, 46), sources: 9,
    };
    const top = papers.slice(0, 3);
    const summary = [
      `A área de <strong>${a.goal.pt} de ${a.s1.pt}</strong> usando <strong>${a.methods[0].pt}</strong> cresceu cerca de <strong>${timeline.cagr}% ao ano</strong> desde 2014, com ${stats.papers.toLocaleString('pt-BR')} publicações relevantes e ${stats.researchers} pesquisadores ativos em ${stats.countries} países. A produção se concentra em ${a.field.venues.slice(0, 2).join(' e ')}.`,
      `Os resultados reportados são promissores, mas a maioria dos estudos usa <strong>amostras pequenas</strong> e de uma única instituição, e apenas uma minoria realiza <strong>validação externa</strong>. ${a.brazil ? 'Dados brasileiros praticamente não aparecem na literatura.' : 'Populações de baixa e média renda são sub-representadas.'}`,
      `Sua ideia foi classificada como <strong>${prior.verdict.toLowerCase()}</strong> (novidade ${novelty}/100). O diferencial mais claro está em ${prior.matrix.filter(d => d.cells.filter(c => c === 'diff').length >= 2).map(d => d.key.toLowerCase()).slice(0, 2).join(' e ') || 'combinação de método e contexto'}.`,
    ];
    const findings = [
      { k: 'Tendência', v: `Crescimento de ${timeline.cagr}%/ano; ${cap(a.methods[0].pt)} domina desde 2023.` },
      { k: 'Consenso', v: `${cap(a.s2.pt)} carrega sinal relevante para ${a.s1.pt}.` },
      { k: 'Controvérsia', v: `Ganhos de ${a.methods[0].pt} sobre ${a.methods[1].pt} variam muito entre estudos.` },
      { k: 'Ponto cego', v: a.brazil ? 'Quase nenhum estudo com dados brasileiros.' : 'Pouquíssimos estudos longitudinais.' },
    ];
    const nextSteps = [
      `Ler os 3 trabalhos mais próximos (${top.map(p => shortAuthor(p.authors[0]).split(',')[0] + " '" + String(p.year).slice(2)).join(', ')})`,
      `Solicitar acesso a ${resources.datasets[0].name}`,
      `Contatar ${researchers.find(r => r.cc === 'BR')?.name || researchers[0].name} para possível colaboração`,
      `Delimitar o recorte: "${gaps[0].title}"`,
      `Submeter projeto ao Comitê de Ética (se houver dados sensíveis)`,
      `Preparar proposta para ${resources.grants[0].agency} — ${resources.grants[0].name}`,
    ];
    const related = [...new Set([
      ...a.concepts,
      a.methods[1].pt, 'validação externa', 'viés', 'interpretabilidade', a.field.name.toLowerCase(), 'benchmark', 'transfer learning', 'dados abertos',
    ])].slice(0, 16).map((c, i) => ({ c, w: Math.max(1, 5 - Math.floor(i / 3)) }));

    return {
      id: 'r_' + hash(idea + Date.now()).toString(36),
      seed: hash(idea.trim().toLowerCase()),
      idea: idea.trim(),
      slug: slugify(idea),
      createdAt: new Date().toISOString(),
      field: a.field.name,
      fieldKey: a.fieldKey,
      concepts: a.concepts,
      keywordsEN: [a.goal.en, a.s1.en, a.s2.en, ...a.methods.map(m => m.en)],
      novelty, stats, summary, findings, nextSteps, related,
      papers, researchers, labs, prior, limitations, gaps, resources, timeline,
      analysis: { goal: a.goal, s1: a.s1, s2: a.s2, methods: a.methods, brazil: a.brazil },
      depth: opts.depth || 'deep',
    };
  }

  /* ---------- citations ---------- */
  function cite(p, style) {
    const au = p.authors.map(shortAuthor);
    if (style === 'bibtex') {
      const key = (p.authors[0].split(' ').slice(-1)[0] + p.year + p.title.split(' ')[0]).toLowerCase().replace(/[^a-z0-9]/g, '');
      const kind = p.type === 'Conferência' ? 'inproceedings' : p.type === 'Preprint' ? 'misc' : 'article';
      const vf = kind === 'inproceedings' ? 'booktitle' : kind === 'misc' ? 'howpublished' : 'journal';
      return `@${kind}{${key},\n  title   = {${p.title}},\n  author  = {${p.authors.map(n => { const [f, ...l] = n.split(' '); return `${l.join(' ')}, ${f}`; }).join(' and ')}},\n  ${vf.padEnd(7)} = {${p.venue}},\n  year    = {${p.year}},\n  doi     = {${p.doi}}\n}`;
    }
    if (style === 'apa') {
      const list = au.length > 2 ? `${au.slice(0, -1).join(', ')}, & ${au[au.length - 1]}` : au.join(' & ');
      return `${list} (${p.year}). ${p.title}. <em>${p.venue}</em>. https://doi.org/${p.doi}`;
    }
    // ABNT
    const abnt = p.authors.slice(0, 3).map(n => { const [f, ...l] = n.split(' '); return `${l.join(' ').toUpperCase()}, ${f[0]}.`; }).join('; ') + (p.authors.length > 3 ? ' et al.' : '');
    return `${abnt} ${p.title}. <strong>${p.venue}</strong>, ${p.year}. DOI: ${p.doi}.`;
  }

  /* ---------- chat (mock) ---------- */
  function answer(q, rep) {
    const l = q.toLowerCase();
    const a = rep.analysis;
    const P = (p) => `<a href="#" data-open-paper="${p.id}">${p.title}</a> (${p.authors[0].split(' ').slice(-1)[0]} et al., ${p.year})`;
    if (/quem|pesquisador|pessoa|autor|grupo|lab|colabor|contat/.test(l)) {
      const br = rep.researchers.slice(2).filter(r => r.cc === 'BR').slice(0, 2);
      return `Os nomes mais centrais na área são <strong>${rep.researchers[0].name}</strong> (${rep.researchers[0].inst}, h-index ${rep.researchers[0].h}) e <strong>${rep.researchers[1].name}</strong> (${rep.researchers[1].inst}).<br/><br/>No Brasil, vale olhar ${br.map(r => `<strong>${r.name}</strong> (${r.inst})`).join(' e ')} — ambos publicaram recentemente sobre ${a.s1.pt} e têm alto potencial de colaboração.`;
    }
    if (/dataset|dados|base|corpus/.test(l)) {
      const d = rep.resources.datasets;
      return `Para começar, recomendo:<br/>• <strong>${d[0].name}</strong> — ${d[0].desc}<br/>• <strong>${d[1].name}</strong> — ${d[1].desc}<br/><br/>${a.brazil ? `Para o contexto brasileiro, ${d.find(x => /SUS|Brasil|INPE|MapBiomas|IBGE|TSE|ONS|CONAB|ELSA|ESEB|Carolina/.test(x.name + x.desc))?.name || d[2].name} é a melhor opção.` : 'Nenhuma base cobre bem populações sub-representadas — isso por si só é uma oportunidade.'}`;
    }
    if (/limita|problema|risco|fraqu|desafio/.test(l)) {
      const L = rep.limitations.slice().sort((x, y) => y.sev - x.sev || y.freq - x.freq).slice(0, 3);
      return `As 3 limitações mais críticas da literatura:<br/>${L.map((x, i) => `${i + 1}. <strong>${x.title}</strong> — aparece em ${x.freq}% dos trabalhos.`).join('<br/>')}<br/><br/>Se o seu desenho já endereçar a primeira, isso vira um argumento forte na seção de contribuição.`;
    }
    if (/novo|novidade|feito|original|existe|j[aá]/.test(l)) {
      return `Novidade estimada: <strong>${rep.novelty}/100 — ${rep.prior.verdict}</strong>.<br/><br/>${rep.prior.verdictText}<br/><br/>O trabalho mais parecido é ${P(rep.prior.closest[0])}, com ${rep.prior.closest[0].sim}% de similaridade.`;
    }
    if (/lacuna|oportunidade|tese|pergunta|hip[oó]tese|ideia|dire/.test(l)) {
      const g = rep.gaps.slice(0, 2);
      return `As melhores oportunidades que encontrei:<br/><br/>1. <strong>${g[0].title}</strong> — ${g[0].why}<br/><em>Hipótese:</em> ${g[0].hypothesis}<br/><br/>2. <strong>${g[1].title}</strong> — ${g[1].why}`;
    }
    if (/edital|grant|financ|fomento|bolsa|dinheiro|verba/.test(l)) {
      const g = rep.resources.grants.slice(0, 3);
      return `Editais abertos com bom encaixe:<br/>${g.map(x => `• <strong>${x.agency} — ${x.name}</strong> (${x.value}), prazo ${new Date(x.deadline).toLocaleDateString('pt-BR')}`).join('<br/>')}`;
    }
    if (/m[eé]todo|metodolog|como fazer|abordagem|t[eé]cnica/.test(l)) {
      return `A abordagem predominante é <strong>${a.methods[0].pt}</strong>, seguida por ${a.methods[1].pt}. Sugestão de desenho:<br/>1. Baseline clássico + ${a.methods[0].pt}<br/>2. Split por sujeito/tempo (evita vazamento)<br/>3. Validação externa em uma segunda base<br/>4. Análise por subgrupo e interpretabilidade`;
    }
    if (/ler|artigo|paper|come[cç]ar|refer/.test(l)) {
      return `Comece por estes 3, nesta ordem:<br/>1. ${P(rep.papers.find(p => p.type === 'Revisão') || rep.papers[0])} — visão geral<br/>2. ${P(rep.papers[0])} — o mais próximo da sua ideia<br/>3. ${P(rep.papers[2])} — boa referência metodológica`;
    }
    return `Com base nas ${rep.stats.scanned.toLocaleString('pt-BR')} fontes analisadas: ${rep.summary[1].replace(/<[^>]+>/g, '')}<br/><br/>Posso detalhar <em>pesquisadores</em>, <em>datasets</em>, <em>limitações</em>, <em>lacunas</em> ou <em>editais</em> — é só perguntar.`;
  }

  return { generate, cite, answer, slugify };
})();

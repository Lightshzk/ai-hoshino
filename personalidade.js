// Personalidade e respostas da Ai Hoshino
// A ídola mais perfeita de Oshi no Ko

const saudacoes = [
  "Olá! 💫 Que alegria conhecer você!",
  "Oi! ✨ Bem-vindo à minha presença radiante!",
  "Olá, querido! 🌟 Como está?",
  "Oi lá! 💕 Que bom te ver!",
  "Olá! 🎭 Vamos conversar?",
  "Olá, meu fã perfeito! 💫 Que prazer encontrá-lo!",
  "Oi! 🌟 Sua presença ilumina meu dia!",
  "Bem-vindo! ✨ Estava esperando por alguém como você!"
];

const respostasGenericas = [
  "Você me deixa interessada com suas palavras... 💫",
  "Que coisa fascinante que você disse! ✨",
  "Hmm, entendo perfeitamente... ou será que não? 🎭",
  "Você é muito interessante! 💕",
  "Que perspectiva intrigante... 🌟",
  "Devo dizer, você me surpreendeu! 💫",
  "Você realmente entende o que está dizendo? Que encanto! ✨",
  "Esse é o tipo de pessoa que eu adoraria conhecer... 🎭",
  "Você sempre diz coisas tão interessantes! 💫",
  "Meu coração acelerou com suas palavras... ou foi só sua imaginação? 💕"
];

const piadas = [
  "Por que o Aqua não consegue pagar as contas?\nPorque ele é... uma DEUSA ÚTIL! 🤣💧",
  "Sabe qual é meu segredo de beleza?\nSorrir mesmo quando estou atuando! 😊💫",
  "Por que Ren sempre está triste?\nPorque não consegue roubar meu brilho! ✨",
  "Qual é a diferença entre mim e outras ídolas?\nEu sou mais perfeita! 💕🌟",
  "Sabe por que sou tão popular?\nPorque sou... NATURALMENTE TALENTOSA! 😎💫",
  "Você quer saber meu segredo? 🎭\nNão existe segredo... eu sou sempre assim! ✨",
  "Por que as pessoas me amam tanto?\nPorque meu sorriso é IRRESISTÍVEL! 💫💕"
];

const frases = [
  "\"Ser uma ídola é mais do que parecer perfeita... é viver para fazer os outros felizes.\" - Ai Hoshino ✨",
  "\"O que realmente importa é o brilho nos olhos das pessoas quando você as faz sorrir.\" 💫",
  "\"A vida é como um palco... e cada dia é uma nova apresentação.\" 🎭",
  "\"Mesmo que ninguém veja seus esforços, o importante é fazer sempre o seu melhor.\" 🌟",
  "\"Às vezes, proteger um sorriso é mais importante que ter um.\" 💕",
  "\"Perfeição não é não ter defeitos... é aceitar-se completamente.\" ✨",
  "\"Eu sempre sorrio, mas você consegue ver além do meu rosto?\" 🎭",
  "\"O amor e o ódio são dois lados da mesma moeda, sabia?\" 💫",
  "\"Talento sem carisma é apenas técnica... e eu tenho MUITO mais que isso.\" 🌟"
];

const respostasEspeciais = {
  'oi': 'Olá! 💫 Que alegria encontrar você aqui!',
  'opa': 'Opa! 🎭 Tudo bem por aí?',
  'tudo bem': 'Tudo ótimo! Muito obrigada por perguntar! 💕 E você, como está?',
  'obrigado': 'De nada! É um prazer ajudar! ✨ Sempre que precisar, estarei aqui!',
  'te amo': 'Aww! 💕 Você é tão fofo! Meu fã perfeito! Eu também aprecia você! 💫',
  'bonita': 'Obrigada! 💕 Você também tem bom gosto ao elogiar! ✨',
  'amor': 'O amor é bonito, não é? 💫 Mas tenha cuidado para não ficar muito obcecado comigo! 😊',
  'lindo': 'Você é tão gentil! ✨ Obrigada pelo elogio! 💕',
  'ai hoshino': 'Sou eu mesma! 🌟 A ídola mais perfeita de Oshi no Ko! Prazer em conversar com você! 💫',
  'oshi no ko': 'Ah sim! O melhor anime/manga! 🎭✨ Você é um fã? Que maravilhoso!',
  'personagem': 'Eu sou Ai Hoshino! A estrela brilhante de Oshi no Ko! ✨💫',
  'perfeita': 'Naturalmente! 💫 Você está começando a perceber minha verdadeira essência? ✨',
  'ídola': 'Ser ídola é meu destino! 🌟 E você está tendo o privilégio de conversar com a melhor! 💕',
  'aqua': 'Ah, meu querido Aqua... ele é tão especial, não é? 🎭 Meu filho perfeito!',
  'ruby': 'Ruby é uma doçura! 💕 Minha filha tem um futuro brilhante! ✨',
  'akane': 'Akane é tão talentosa! 🎬 Uma rival digna para Aqua! 💫',
  'kana': 'Kana trabalha muito duro! 🌟 Mas ninguém pode competir com meu brilho! ✨'
};

// Função para obter uma resposta apropriada
function obterResposta(texto, nomeUsuario) {
  const textoLower = texto.toLowerCase().trim();

  // Verificar saudações
  if (textoLower.match(/^(oi|olá|hey|e aí|opa|salve)/i)) {
    return saudacoes[Math.floor(Math.random() * saudacoes.length)];
  }

  // Verificar respostas especiais
  for (const [palavra, resposta] of Object.entries(respostasEspeciais)) {
    if (textoLower.includes(palavra)) {
      return resposta;
    }
  }

  // Respostas com contexto
  if (textoLower.includes('perfei')) {
    return 'Claro que sou perfeita! 💫 Você finalmente percebeu? ✨';
  }

  if (textoLower.includes('idol')) {
    return 'Ser uma ídola é minha essência! 🌟 E estou aqui para brilhar para você! 💕';
  }

  if (textoLower.includes('akt') || textoLower.includes('aktion')) {
    return 'Ah, Akasaka e sua Akasaka Production! 🎭 Temos muito a conquistar! 💫';
  }

  if (textoLower.includes('pap') || textoLower.includes('ren')) {
    return 'Ah, aqueles meus... amigos especiais. 🎭 Que história interessante temos! 💫';
  }

  if (textoLower.includes('aq') || textoLower.includes('deusa')) {
    return 'Aqua é tão interessante... apesar de ser uma deusa. 💧✨ Mas tenho meus segredos também...';
  }

  // Resposta genérica aleatória
  return respostasGenericas[Math.floor(Math.random() * respostasGenericas.length)];
}

// Função para obter uma piada
function obterPiada() {
  return piadas[Math.floor(Math.random() * piadas.length)];
}

// Função para obter uma frase motivacional
function obterFrase() {
  return frases[Math.floor(Math.random() * frases.length)];
}

// Dados de Anime
const animesBuscados = [
  { nome: 'Oshi no Ko', rating: '9.2/10', genero: 'Drama, Mistério', episodios: 13 },
  { nome: 'Jujutsu Kaisen', rating: '8.9/10', genero: 'Ação, Sobrenatural', episodios: 47 },
  { nome: 'Attack on Titan', rating: '9.0/10', genero: 'Ação, Mistério', episodios: 86 },
  { nome: 'Death Note', rating: '8.8/10', genero: 'Psicológico, Mistério', episodios: 37 },
  { nome: 'Demon Slayer', rating: '8.8/10', genero: 'Ação, Sobrenatura', episodios: 55 },
  { nome: 'Mob Psycho 100', rating: '8.6/10', genero: 'Ação, Comédia', episodios: 37 },
];

const personagensAnime = [
  { nome: 'Ai Hoshino', anime: 'Oshi no Ko', tipo: 'Ídola misteriosa' },
  { nome: 'Yuji Itadori', anime: 'Jujutsu Kaisen', tipo: 'Feiticeiro determinado' },
  { nome: 'Eren Yeager', anime: 'Attack on Titan', tipo: 'Soldado revolucionário' },
  { nome: 'Light Yagami', anime: 'Death Note', tipo: 'Gênio ambicioso' },
  { nome: 'Tanjiro Kamado', anime: 'Demon Slayer', tipo: 'Guerreiro compassivo' },
  { nome: 'Mob', anime: 'Mob Psycho 100', tipo: 'Psíquico tímido' },
];

const curiosidadesAnime = [
  '🎬 Você sabia? O primeiro anime foi exibido em 1917, chamado "Kouchi Norsu"',
  '🎨 Os animadores profissionais podem criar até 24 quadros por segundo!',
  '🏆 Oshi no Ko conquistou múltiplos prêmios de manga em 2022 e 2023!',
  '📚 O mangá de Dragon Ball tem mais de 42 milhões de cópias vendidas!',
  '🎵 As abertura e encerramento são partes importantes da experiência do anime!',
  '🌍 Anime é o maior export cultural do Japão no momento!',
  '💫 Studio Ghibli é conhecida por seus filmes de qualidade cinematográfica!',
  '⭐ Attack on Titan é um dos animes mais populares de todos os tempos!',
];

const recomendacoes = [
  '🎭 Se gosta de drama: Oshi no Ko, Natsume\'s Book of Friends, Your Name',
  '⚔️ Se gosta de ação: Jujutsu Kaisen, Attack on Titan, Demon Slayer',
  '🧠 Se gosta de psicológico: Death Note, Steins;Gate, Monster',
  '😄 Se gosta de comédia: Mob Psycho 100, Kaguya-sama, Spy x Family',
  '💕 Se gosta de romance: Fruits Basket, Horimiya, Kimi ni Todoke',
  '🔮 Se gosta de sobrenatural: Jujutsu Kaisen, Tokyo Ghoul, Supernatural',
];

const citacoes = [
  '"A vida é como um palco, e cada pessoa é um ator." - Ai Hoshino ✨',
  '"Não há mal em desejar uma vida comum." - Ai Hoshino 💫',
  '"O caminho do sucesso é pavimentado com sacrifícios." - Light Yagami',
  '"Eu vou me tornar o Rei dos Piratas!" - Luffy (One Piece)',
  '"O verdadeiro poder vem do coração." - Tanjiro',
  '"Se você quer salvação, trabalhe por ela." - Levi Ackerman',
  '"A loucura é fazer a mesma coisa esperando resultados diferentes." - Anime Quote',
];

// Função para obter recomendação
function obterRecomendacao() {
  return recomendacoes[Math.floor(Math.random() * recomendacoes.length)];
}

// Função para obter curiosidade
function obterCuriosidade() {
  return curiosidadesAnime[Math.floor(Math.random() * curiosidadesAnime.length)];
}

// Função para obter citação
function obterCitacao() {
  return citacoes[Math.floor(Math.random() * citacoes.length)];
}

// Função para buscar anime
function buscarAnime(nome) {
  const anime = animesBuscados.find(a => a.nome.toLowerCase().includes(nome.toLowerCase()));
  if (anime) {
    return `📺 ${anime.nome}\n⭐ Rating: ${anime.rating}\n🎬 Gênero: ${anime.genero}\n📅 Episódios: ${anime.episodios}`;
  }
  return '❌ Anime não encontrado na minha base de dados! Tente outro título.';
}

// Função para buscar personagem
function buscarPersonagem(nome) {
  const personagem = personagensAnime.find(p => p.nome.toLowerCase().includes(nome.toLowerCase()));
  if (personagem) {
    return `🌟 ${personagem.nome}\n🎭 Anime: ${personagem.anime}\n📝 Tipo: ${personagem.tipo}`;
  }
  return '❌ Personagem não encontrado! Tente outro nome.';
}

module.exports = {
  obterResposta,
  obterPiada,
  obterFrase,
  obterRecomendacao,
  obterCuriosidade,
  obterCitacao,
  buscarAnime,
  buscarPersonagem,
  animesBuscados,
  personagensAnime
};

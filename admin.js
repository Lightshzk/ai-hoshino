// Sistema de Administração e Brincadeiras

const fs = require('fs');
const path = require('path');

const ARQUIVO_WARNS = path.join(__dirname, 'warns.json');
const ARQUIVO_ADMINS = path.join(__dirname, 'admins.json');

// IDs de admins (você pode adicionar mais aqui)
const ADMINS_PADRAO = [
  '5511996249700@s.whatsapp.net', // Coloque seu número aqui no formato correto
];

// Brincadeiras/Diversão
const brincadeiras = {
  cafune: {
    descricao: 'Dar um cafuné em alguém',
    emoji: '😊'
  },
  abraco: {
    descricao: 'Abraçar alguém',
    emoji: '🤗'
  },
  beijo: {
    descricao: 'Dar um beijo em alguém',
    emoji: '😘'
  },
  murro: {
    descricao: 'Dar um murro em alguém',
    emoji: '👊'
  },
  chutar: {
    descricao: 'Chutar alguém',
    emoji: '🦶'
  },
  cuspe: {
    descricao: 'Cuspir em alguém',
    emoji: '🤮'
  },
  socao: {
    descricao: 'Dar um socão',
    emoji: '💥'
  },
  tapa: {
    descricao: 'Dar um tapa',
    emoji: '👋'
  },
  puxarcabelo: {
    descricao: 'Puxar cabelo',
    emoji: '💇'
  },
  amassar: {
    descricao: 'Amassar alguém',
    emoji: '🍞'
  }
};

const respostasBrincadeiras = {
  cafune: [
    'Que delícia! 😊 Me sinto especial...',
    'Hmmm, isso é fofo... ✨',
    'Continue assim e vou ficar viciada! 💕'
  ],
  abraco: [
    'Que abraço quente! 🤗 Obrigada!',
    'Você é tão carinhoso! 💫',
    'Abraços são o melhor! 💕'
  ],
  beijo: [
    'Você é ousado! 😘 Que fofo!',
    'Isso é muito direto... 💫',
    'Hehe, você é charmoso! ✨'
  ],
  murro: [
    'Ai! Você é agressivo! 😭',
    'Por que fez isso?! 😢',
    'Vou ficar com raiva... 💢'
  ],
  chutar: [
    'AHHHHH! Que dor! 😭😭',
    'Por que?! Que feio! 😢',
    'Você é maldoso! 😤'
  ],
  cuspe: [
    'QUE NOJENTO! 🤮',
    'Isso é desrespeitoso! 😡',
    'Você quer morrer?! 💢'
  ],
  socao: [
    'AUUUUU! Que dor! 😭',
    'Você quer briga?! 😤',
    'Toma aqui também! 💥'
  ],
  tapa: [
    'Que tapa! 👋😭',
    'Isso dói! 😢',
    'Você quer guerra?! 💢'
  ],
  puxarcabelo: [
    'AHHHHH! Solte meu cabelo! 😭',
    'Que desespero! 😤',
    'Vou ficar careca! 😭'
  ],
  amassar: [
    'NÃO! Vou ficar toda amassada! 😭',
    'PAREM DE ME AMASSAR! 😡',
    'Vou virar pão! 🍞😭'
  ]
};

const perguntasAleatórias = [
  'Qual é o seu anime favorito?',
  'Você prefere manga ou anime?',
  'Qual é seu personagem favorito?',
  'Você acredita em magia?',
  'Qual é seu maior sonho?',
  'Você gosta de Oshi no Ko?',
  'Qual é seu gênero de anime preferido?',
  'Você teria coragem de ser ator/atriz?',
  'O que faria por fama?',
  'Você confia em seus amigos?'
];

// Inicializar arquivo de warns
function inicializarWarns() {
  if (!fs.existsSync(ARQUIVO_WARNS)) {
    fs.writeFileSync(ARQUIVO_WARNS, JSON.stringify({}, null, 2));
  }
}

// Inicializar arquivo de admins
function inicializarAdmins() {
  if (!fs.existsSync(ARQUIVO_ADMINS)) {
    const admins = {};
    ADMINS_PADRAO.forEach(admin => {
      admins[admin] = true;
    });
    fs.writeFileSync(ARQUIVO_ADMINS, JSON.stringify(admins, null, 2));
  }
}

// Verificar se é admin
function ehAdmin(userId) {
  inicializarAdmins();
  try {
    const admins = JSON.parse(fs.readFileSync(ARQUIVO_ADMINS, 'utf8'));
    return admins[userId] === true;
  } catch {
    return false;
  }
}

// Adicionar admin
function adicionarAdmin(userId) {
  inicializarAdmins();
  const admins = JSON.parse(fs.readFileSync(ARQUIVO_ADMINS, 'utf8'));
  admins[userId] = true;
  fs.writeFileSync(ARQUIVO_ADMINS, JSON.stringify(admins, null, 2));
}

// Remover admin
function removerAdmin(userId) {
  inicializarAdmins();
  const admins = JSON.parse(fs.readFileSync(ARQUIVO_ADMINS, 'utf8'));
  delete admins[userId];
  fs.writeFileSync(ARQUIVO_ADMINS, JSON.stringify(admins, null, 2));
}

// Carregar warns
function carregarWarns() {
  inicializarWarns();
  try {
    return JSON.parse(fs.readFileSync(ARQUIVO_WARNS, 'utf8'));
  } catch {
    return {};
  }
}

// Salvar warns
function salvarWarns(warns) {
  fs.writeFileSync(ARQUIVO_WARNS, JSON.stringify(warns, null, 2));
}

// Adicionar warn
function adicionarWarn(userId, motivo) {
  const warns = carregarWarns();
  if (!warns[userId]) {
    warns[userId] = [];
  }
  warns[userId].push({
    motivo: motivo,
    data: new Date().toISOString()
  });
  salvarWarns(warns);
  return warns[userId].length;
}

// Obter warns
function obterWarns(userId) {
  const warns = carregarWarns();
  return warns[userId] || [];
}

// Limpar warns
function limparWarns(userId) {
  const warns = carregarWarns();
  delete warns[userId];
  salvarWarns(warns);
}

// Obter brincadeira aleatória
function obterBrincadeira(tipo) {
  return brincadeiras[tipo] || null;
}

// Obter resposta de brincadeira
function obterRespostaBrincadeira(tipo) {
  const respostas = respostasBrincadeiras[tipo];
  if (!respostas) return null;
  return respostas[Math.floor(Math.random() * respostas.length)];
}

// Listar brincadeiras
function listarBrincadeiras() {
  let lista = '🎭 BRINCADEIRAS DISPONÍVEIS 🎭\n\n';
  Object.entries(brincadeiras).forEach(([id, info]) => {
    lista += `${info.emoji} !${id} [@pessoa] - ${info.descricao}\n`;
  });
  return lista;
}

// Pergunta aleatória
function obterPerguntaAleatoria() {
  return perguntasAleatórias[Math.floor(Math.random() * perguntasAleatórias.length)];
}

// Verdade ou Desafio
const verdades = [
  'Qual é o maior segredo que você guarda?',
  'Já mentiu para alguém muito importante?',
  'Qual é seu maior medo?',
  'Você já traiu a confiança de alguém?',
  'Qual é sua maior fraqueza?',
  'Você gostaria de ser famoso?',
  'Qual é a coisa mais envergonhosa que fez?',
  'Você tem um crush?',
  'Já chorou em público?',
  'Qual é seu maior arrependimento?'
];

const desafios = [
  'Envie uma mensagem de voz cantando uma música de anime!',
  'Envie uma foto sua fazendo uma pose estranha!',
  'Escreva uma frase de 50 caracteres sobre seu anime favorito!',
  'Envie um print de sua conversa com alguém pedindo desculpas fake!',
  'Descreva um personagem de anime em 3 emojis!',
  'Cante a abertura de Oshi no Ko!',
  'Envie um vídeo dançando por 10 segundos!',
  'Desenhe (mal) seu anime favorito e envie!',
  'Declare seu amor para Ai Hoshino no chat!',
  'Imite o sotaque de um personagem de anime!'
];

function obterVerdade() {
  return verdades[Math.floor(Math.random() * verdades.length)];
}

function obterDesafio() {
  return desafios[Math.floor(Math.random() * desafios.length)];
}

module.exports = {
  ehAdmin,
  adicionarAdmin,
  removerAdmin,
  adicionarWarn,
  obterWarns,
  limparWarns,
  obterBrincadeira,
  obterRespostaBrincadeira,
  listarBrincadeiras,
  obterPerguntaAleatoria,
  obterVerdade,
  obterDesafio,
  brincadeiras,
  perguntasAleatórias,
  ADMINS_PADRAO
};

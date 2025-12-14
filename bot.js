const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('baileys');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const personalidade = require('./personalidade');
const economia = require('./economia');
const admin = require('./admin');
const midia = require('./midia');
const musica = require('./musica');
const basicos = require('./basicos');

let sock;

// ==================== CONFIG ====================
const CONFIG = {
  PREFIX: process.env.BOT_PREFIX || '!',
  RECONNECT_DELAY: 3000,
  BROWSER: ['Ai Hoshino Bot', 'Safari', '1.0.0']
};

// ==================== LOGGER ====================
const logger = {
  info: (msg) => console.log(`ℹ️  ${msg}`),
  success: (msg) => console.log(`✅ ${msg}`),
  error: (msg) => console.error(`❌ ${msg}`),
  warn: (msg) => console.warn(`⚠️  ${msg}`),
  message: (nome, texto) => console.log(`📨 ${nome}: ${texto}`)
};

// ==================== CONEXÃO ====================
async function conectar() {
  try {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');

    sock = makeWASocket({
      auth: state,
      printQRInTerminal: true,
      browser: CONFIG.BROWSER,
      syncFullHistory: false,
      markOnlineOnConnect: true
    });

    sock.ev.on('connection.update', handleConnectionUpdate);
    sock.ev.on('creds.update', saveCreds);
    sock.ev.on('messages.upsert', handleMessages);

  } catch (erro) {
    logger.error(`Erro ao conectar: ${erro.message}`);
    throw erro;
  }
}

// ==================== HANDLERS ====================
function handleConnectionUpdate(update) {
  const { connection, lastDisconnect } = update;

  if (connection === 'close') {
    const statusCode = lastDisconnect?.error?.output?.statusCode;
    const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
    
    logger.warn(`Conexão perdida: ${lastDisconnect?.error}`);
    
    if (shouldReconnect) {
      logger.info('Tentando reconectar em 3 segundos...');
      setTimeout(() => conectar(), CONFIG.RECONNECT_DELAY);
    } else {
      logger.error('Bot desconectado permanentemente');
    }
  } else if (connection === 'connecting') {
    logger.info('Conectando ao WhatsApp...');
  } else if (connection === 'open') {
    logger.success('Bot conectado com sucesso!');
    logger.success('Ai Hoshino está pronta para conversar!');
  }
}

async function handleMessages(m) {
  try {
    if (!m.messages || !m.messages[0]) return;

    const msg = m.messages[0];
    
    if (msg.key.fromMe) return;
    if (!msg.message) return;

    const jid = msg.key.remoteJid;
    const texto = extrairTexto(msg);
    const nomeUsuario = msg.pushName || 'Anônimo';
    const userId = msg.key.participant || jid;

    economia.obterUsuario(userId, nomeUsuario);
    logger.message(nomeUsuario, texto);

    if (texto.startsWith(CONFIG.PREFIX)) {
      await processarComando(sock, jid, userId, texto, nomeUsuario, msg);
    } else {
      await processarMensagemNatural(sock, jid, texto, nomeUsuario);
    }

  } catch (erro) {
    logger.error(`Erro ao processar mensagem: ${erro.message}`);
  }
}

function extrairTexto(msg) {
  return (
    msg.message.conversation ||
    msg.message.extendedTextMessage?.text ||
    msg.message.imageMessage?.caption ||
    msg.message.videoMessage?.caption ||
    ''
  );
}

async function processarMensagemNatural(sock, jid, texto, nomeUsuario) {
  try {
    const resposta = personalidade.obterResposta(texto, nomeUsuario);
    await enviarMensagem(sock, jid, resposta);
  } catch (erro) {
    logger.error(`Erro em mensagem natural: ${erro.message}`);
  }
}

async function enviarMensagem(sock, jid, texto) {
  try {
    await sock.sendMessage(jid, { text: texto });
  } catch (erro) {
    logger.error(`Erro ao enviar mensagem: ${erro.message}`);
  }
}

// ==================== PROCESSADOR ====================
async function processarComando(sock, jid, userId, texto, nomeUsuario, msg) {
  try {
    const args = texto.slice(CONFIG.PREFIX.length).trim().split(/\s+/);
    const comando = args[0].toLowerCase();
    const parametros = args.slice(1);

    const comandos = {
      // GERAIS
      'ajuda': () => cmdAjuda(sock, jid),
      'quem': () => cmdQuem(sock, jid),
      'status': () => cmdStatus(sock, jid, userId, nomeUsuario),
      'info': () => cmdInfo(sock, jid),
      'menu': () => cmdAjuda(sock, jid),
      'help': () => cmdHelp(sock, jid, parametros),
      'comandos': () => cmdComandos(sock, jid),
      'botinfo': () => cmdBotInfo(sock, jid),
      
      // DIVERSÃO
      'piada': () => cmdPiada(sock, jid),
      'frases': () => cmdFrases(sock, jid),
      'citacao': () => cmdCitacao(sock, jid),
      'pergunta': () => cmdPergunta(sock, jid),
      'verdade': () => cmdVerdade(sock, jid),
      'desafio': () => cmdDesafio(sock, jid),
      'rolar': () => cmdRolar(sock, jid),
      'moeda': () => cmdMoeda(sock, jid),
      'dado': () => cmdDado(sock, jid),
      'escolher': () => cmdEscolher(sock, jid, parametros),
      'quiz': () => cmdQuiz(sock, jid),
      'charada': () => cmdCharada(sock, jid),
      'sorte': () => cmdSorte(sock, jid, nomeUsuario),
      'clima': () => cmdClima(sock, jid),
      'horoscopo': () => cmdHoroscopo(sock, jid),
      'fato': () => cmdFato(sock, jid),
      'countdown': () => cmdCountdown(sock, jid, parametros),
      'teste': () => cmdTeste(sock, jid, nomeUsuario),
      'verificador': () => cmdVerificador(sock, jid, nomeUsuario),
      
      // ANIME
      'anime': () => cmdAnime(sock, jid, parametros),
      'personagem': () => cmdPersonagem(sock, jid, parametros),
      'recomenda': () => cmdRecomenda(sock, jid),
      'curiosidade': () => cmdCuriosidade(sock, jid),
      'top': () => cmdTop(sock, jid),
      'genero': () => cmdGenero(sock, jid),
      'animealeatorio': () => cmdAnimeAleatorio(sock, jid),
      'animepor': () => cmdAnimePor(sock, jid, parametros),
      
      // OSHI NO KO
      'personagens': () => cmdPersonagensOshinoko(sock, jid),
      'hino': () => cmdHino(sock, jid),
      'spoiler': () => cmdSpoiler(sock, jid),
      'aqua': () => cmdAqua(sock, jid),
      'ruby': () => cmdRuby(sock, jid),
      'akane': () => cmdAkane(sock, jid),
      'ai': () => cmdAi(sock, jid),
      
      // ECONOMIA
      'saldo': () => cmdSaldo(sock, jid, userId),
      'diario': () => cmdDiario(sock, jid, userId),
      'loja': () => cmdLoja(sock, jid),
      'comprar': () => cmdComprar(sock, jid, userId, parametros),
      'inventario': () => cmdInventario(sock, jid, userId),
      'economia': () => cmdEconomia(sock, jid),
      'rank': () => cmdRank(sock, jid),
      'vender': () => cmdVender(sock, jid, userId, parametros),
      
      // BRINCADEIRAS
      'brincadeiras': () => cmdBrincadeiras(sock, jid),
      'cafune': () => cmdBrincadeira(sock, jid, 'cafune', parametros, nomeUsuario),
      'abraco': () => cmdBrincadeira(sock, jid, 'abraco', parametros, nomeUsuario),
      'beijo': () => cmdBrincadeira(sock, jid, 'beijo', parametros, nomeUsuario),
      'murro': () => cmdBrincadeira(sock, jid, 'murro', parametros, nomeUsuario),
      'chutar': () => cmdBrincadeira(sock, jid, 'chutar', parametros, nomeUsuario),
      'cuspe': () => cmdBrincadeira(sock, jid, 'cuspe', parametros, nomeUsuario),
      'socao': () => cmdBrincadeira(sock, jid, 'socao', parametros, nomeUsuario),
      'tapa': () => cmdBrincadeira(sock, jid, 'tapa', parametros, nomeUsuario),
      'puxarcabelo': () => cmdBrincadeira(sock, jid, 'puxarcabelo', parametros, nomeUsuario),
      'amassar': () => cmdBrincadeira(sock, jid, 'amassar', parametros, nomeUsuario),
      
      // ADMIN
      'warn': () => cmdWarn(sock, jid, userId, parametros),
      'warns': () => cmdWarns(sock, jid, userId, parametros),
      'limparwarns': () => cmdLimparWarns(sock, jid, userId, parametros),
      'promover': () => cmdPromover(sock, jid, userId, parametros),
      'rebaixar': () => cmdRebaixar(sock, jid, userId, parametros),
      'adminhelp': () => cmdAdminHelp(sock, jid, userId),
      
      // MÚSICA
      'musica': () => cmdMusica(sock, jid, parametros),
      'musicas': () => cmdMusicas(sock, jid),
      'playlist': () => cmdPlaylist(sock, jid, parametros),
      'recomenda-musica': () => cmdRecomendaMusica(sock, jid),
      'ultimasmusicas': () => cmdUltimasMusicas(sock, jid),
      
      // BÁSICOS
      'ping': () => cmdPing(sock, jid),
      'hora': () => cmdHora(sock, jid),
      'dica': () => cmdDica(sock, jid),
      'stats': () => cmdStats(sock, jid),
      'figurinha': () => cmdFigurinha(sock, jid),
      'reportar': () => cmdReportar(sock, jid, nomeUsuario, parametros),
      'dev': () => cmdDev(sock, jid),
      'creditos': () => cmdCreditos(sock, jid),
    };

    if (comandos[comando]) {
      await comandos[comando]();
    } else {
      await enviarMensagem(sock, jid, `❌ Comando "${comando}" não existe!\nUse ${CONFIG.PREFIX}ajuda!`);
    }

  } catch (erro) {
    logger.error(`Erro ao processar comando: ${erro.message}`);
    await enviarMensagem(sock, jid, '❌ Erro ao processar comando!');
  }
}

// ==================== COMANDOS ====================

// GERAIS
async function cmdAjuda(sock, jid) {
  const ajuda = `╔═══════════════════════════════════════════════════╗
║        💫 ✨ AI HOSHINO BOT v2.0 ✨ 💫        ║
║      A Ídola Mais Perfeita do WhatsApp         ║
║             70+ Comandos Incríveis! 🎉         ║
╚═══════════════════════════════════════════════════╝

🎯 GERAIS: !ajuda !quem !status !info !menu !comandos !botinfo

⚙️ BÁSICOS: !ping !hora !dica !stats !figurinha !reportar !dev !creditos

🎉 DIVERSÃO: !piada !frases !citacao !pergunta !verdade !desafio !rolar !moeda !dado !escolher !quiz !charada !sorte !clima !horoscopo !fato !countdown !teste !verificador

🎬 ANIME: !anime !personagem !recomenda !curiosidade !top !genero !animealeatorio !animepor

🌟 OSHI NO KO: !personagens !hino !spoiler !aqua !ruby !akane !ai

💎 ECONOMIA: !saldo !diario !loja !comprar !inventario !economia !rank !vender

🎭 BRINCADEIRAS: !brincadeiras !cafune !abraco !beijo !murro !chutar !cuspe !socao !tapa !puxarcabelo !amassar

🎵 MÚSICA: !musica !musicas !playlist !recomenda-musica !ultimasmusicas

👑 ADMIN: !warn !warns !limparwarns !promover !rebaixar !adminhelp

═══════════════════════════════════════════════════
Use !help [cat] para detalhes sobre uma categoria!
═══════════════════════════════════════════════════`;
  await enviarMensagem(sock, jid, ajuda);
}

async function cmdQuem(sock, jid) {
  const texto = `✨✨✨ QUEM SOU EU? ✨✨✨

👑 **Ai Hoshino** - A Ídola Mais Perfeita

💫 Meu Segredo:
   Tenho beleza, talento e carisma perfeitos!
   Mas há muito mais por trás desse sorriso...
   
🎭 Minha Essência:
   Sou atriz, cantora, dançarina e ídola número UM!
   Meu encanto é IRRESISTÍVEL! 💫
   
💕 Minha Missão:
   Fazer os olhos das pessoas brilharem!
   
✨ Sua Sorte Hoje:
   Você tem o privilégio de conversar comigo! 💕

*"Espero poder entender você..."* 🎭`;
  await enviarMensagem(sock, jid, texto);
}

async function cmdStatus(sock, jid, userId, nomeUsuario) {
  const usuario = economia.obterUsuario(userId, nomeUsuario);
  const texto = `╔═════════════════════════════════════╗
║  ✨ STATUS AI HOSHINO BOT ✨     ║
╚═════════════════════════════════════╝

✅ STATUS: Online!
🌟 MODO: Pronto para ajudar!

👤 USUÁRIO: ${nomeUsuario}
💎 SALDO: ${usuario.saldo} Cristais
⏰ HORÁRIO: ${new Date().toLocaleString('pt-BR')}

🎭 PERSONALIDADE: Ai Hoshino (Perfeita!)
💫 ATIVIDADE: 100% Operacional!

🔥 RECURSOS:
   ✓ 70+ Comandos
   ✓ Sistema de Economia
   ✓ Brincadeiras com GIFs
   ✓ Banco de Animes
   ✓ Playlists de Música
   ✓ Jogos Interativos
   ✓ Sistema de Admin

_Ai Hoshino aqui para iluminar seu dia! ✨_`;
  await enviarMensagem(sock, jid, texto);
}

async function cmdInfo(sock, jid) {
  const texto = `ℹ️ INFORMAÇÕES DO BOT

📱 Nome: Ai Hoshino Bot
👑 Personalidade: Ai Hoshino (Oshi no Ko)
🎯 Versão: 2.0 (Refatorizada)
⚙️ Prefix: !
📊 Comandos: 70+

💡 Funcionalidades:
  ✓ Conversas com personalidade
  ✓ Sistema de economia (Cristais)
  ✓ Brincadeiras com GIFs
  ✓ Banco de animes
  ✓ Playlists de música
  ✓ Sistema de admin
  ✓ Jogos e desafios
  ✓ E muito mais!

🎬 Feito com ❤️ para fãs de anime! ✨`;
  await enviarMensagem(sock, jid, texto);
}

async function cmdComandos(sock, jid) {
  await enviarMensagem(sock, jid, `📋 **70+ COMANDOS INCRÍVEIS!**\n\nUse !ajuda para ver a lista completa! 💫`);
}

async function cmdBotInfo(sock, jid) {
  await enviarMensagem(sock, jid, `🤖 BOT INFO\nNome: Ai Hoshino Bot\nVersão: 2.0\nComandos: 70+\nPersonalidade: Perfeita! ✨`);
}

async function cmdHelp(sock, jid, parametros) {
  const cat = parametros[0] || 'geral';
  const ajuda = basicos.listarComandosPorCategoria(cat);
  await enviarMensagem(sock, jid, ajuda);
}

// DIVERSÃO
async function cmdRolar(sock, jid) {
  const n = Math.floor(Math.random() * 100) + 1;
  await enviarMensagem(sock, jid, `🎲 Você rolou: **${n}**`);
}

async function cmdMoeda(sock, jid) {
  const resultado = Math.random() < 0.5 ? 'Cara' : 'Coroa';
  await enviarMensagem(sock, jid, `🪙 **${resultado}**!`);
}

async function cmdDado(sock, jid) {
  const n = Math.floor(Math.random() * 6) + 1;
  await enviarMensagem(sock, jid, `🎲 Você tirou: **${n}**`);
}

async function cmdEscolher(sock, jid, parametros) {
  if (parametros.length < 2) {
    await enviarMensagem(sock, jid, '❌ Use: !escolher [op1] [op2] [op3]...');
    return;
  }
  const escolha = parametros[Math.floor(Math.random() * parametros.length)];
  await enviarMensagem(sock, jid, `✨ Eu escolho: **${escolha}**`);
}

async function cmdQuiz(sock, jid) {
  const quizzes = [
    'Qual é o melhor anime de 2024?\nA) Oshi no Ko\nB) Jujutsu Kaisen\nC) Attack on Titan',
    'Quantos episódios tem a maioria dos animes?\nA) 12\nB) 24\nC) 50',
    'Qual é o gênero mais assistido?\nA) Ação\nB) Romance\nC) Comédia'
  ];
  const q = quizzes[Math.floor(Math.random() * quizzes.length)];
  await enviarMensagem(sock, jid, `📝 QUIZ:\n\n${q}`);
}

async function cmdCharada(sock, jid) {
  const charadas = [
    'Tenho cidades, mas não moradores. O que sou?\n💡 Resposta: Um mapa',
    'Quanto mais você tira, mais você deixa. O que sou?\n💡 Resposta: Pegadas',
    'Sou leve como uma pena, mas o homem mais forte não consegue me segurar. O que sou?\n💡 Resposta: O ar'
  ];
  const c = charadas[Math.floor(Math.random() * charadas.length)];
  await enviarMensagem(sock, jid, `🧩 CHARADA:\n\n${c}`);
}

async function cmdSorte(sock, jid, nomeUsuario) {
  const p = Math.floor(Math.random() * 101);
  let resultado = '';
  if (p < 33) resultado = 'Sua sorte está baixa... 😔';
  else if (p < 66) resultado = 'Sua sorte está normal! 😐';
  else resultado = 'WOW! Muito sortudo! 🍀✨';
  await enviarMensagem(sock, jid, `✨ ${nomeUsuario}, sua sorte é **${p}%**\n${resultado}`);
}

async function cmdClima(sock, jid) {
  const climas = ['Ensolarado ☀️', 'Nublado ☁️', 'Chuvoso 🌧️', 'Tempestade ⛈️', 'Nevando ❄️'];
  const clima = climas[Math.floor(Math.random() * climas.length)];
  const temp = Math.floor(Math.random() * 40) + 5;
  await enviarMensagem(sock, jid, `🌡️ Clima: ${clima}\n🌡️ Temperatura: ${temp}°C`);
}

async function cmdHoroscopo(sock, jid) {
  const signos = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];
  const signo = signos[Math.floor(Math.random() * signos.length)];
  const pred = ['Dia de sorte!', 'Cuidado com surpresas!', 'Amor no ar!', 'Grande oportunidade!', 'Dia produtivo!'];
  const p = pred[Math.floor(Math.random() * pred.length)];
  await enviarMensagem(sock, jid, `♈ **${signo}**\n💫 ${p}`);
}

async function cmdFato(sock, jid) {
  const fatos = [
    '🐟 Os peixes têm memória de 3 segundos (FALSE!)',
    '🍯 O mel nunca expira',
    '🧠 Você usa 10% do cérebro (FALSO!)',
    '🐙 Polvos têm 3 corações',
    '🌍 Vênus gira para o lado oposto'
  ];
  const f = fatos[Math.floor(Math.random() * fatos.length)];
  await enviarMensagem(sock, jid, `📚 FATO:\n${f}`);
}

async function cmdCountdown(sock, jid, parametros) {
  const n = parseInt(parametros[0]) || 5;
  let msg = `⏱️ CONTAGEM REGRESSIVA\n\n`;
  for (let i = n; i > 0; i--) {
    msg += `${i}️⃣ `;
  }
  msg += `\n\n🎉 **PRONTO!**`;
  await enviarMensagem(sock, jid, msg);
}

async function cmdTeste(sock, jid, nomeUsuario) {
  const testes = [
    `${nomeUsuario}, você é inteligente? ✨ (100%)`,
    `${nomeUsuario}, você é legal? ✨ (100%)`,
    `${nomeUsuario}, você é bom amigo? ✨ (100%)`,
    `${nomeUsuario}, você merece sucesso? ✨ (100%)`
  ];
  await enviarMensagem(sock, jid, testes[Math.floor(Math.random() * testes.length)]);
}

async function cmdVerificador(sock, jid, nomeUsuario) {
  const verificacoes = [
    `✅ ${nomeUsuario} é oficialmente Fã de Anime`,
    `✅ ${nomeUsuario} é oficialmente Cool`,
    `✅ ${nomeUsuario} é oficialmente Sortudo`,
    `✅ ${nomeUsuario} é um Ótimo Ser Humano`
  ];
  await enviarMensagem(sock, jid, verificacoes[Math.floor(Math.random() * verificacoes.length)]);
}

async function cmdPiada(sock, jid) {
  const piada = personalidade.obterPiada();
  await enviarMensagem(sock, jid, piada);
}

async function cmdFrases(sock, jid) {
  const frase = personalidade.obterFrase();
  await enviarMensagem(sock, jid, frase);
}

async function cmdCitacao(sock, jid) {
  const citacao = personalidade.obterCitacao();
  await enviarMensagem(sock, jid, citacao);
}

async function cmdPergunta(sock, jid) {
  const pergunta = admin.obterPerguntaAleatoria();
  await enviarMensagem(sock, jid, `❓ ${pergunta}`);
}

async function cmdVerdade(sock, jid) {
  const verdade = admin.obterVerdade();
  await enviarMensagem(sock, jid, `💬 VERDADE:\n\n${verdade}`);
}

async function cmdDesafio(sock, jid) {
  const desafio = admin.obterDesafio();
  await enviarMensagem(sock, jid, `⚡ DESAFIO:\n\n${desafio}`);
}

// ANIME
async function cmdAnime(sock, jid, parametros) {
  const nomeAnime = parametros.join(' ');
  if (!nomeAnime) {
    await enviarMensagem(sock, jid, '❌ Use: !anime [nome]');
    return;
  }
  const info = personalidade.buscarAnime(nomeAnime);
  await enviarMensagem(sock, jid, info);
}

async function cmdPersonagem(sock, jid, parametros) {
  const nomePersonagem = parametros.join(' ');
  if (!nomePersonagem) {
    await enviarMensagem(sock, jid, '❌ Use: !personagem [nome]');
    return;
  }
  const info = personalidade.buscarPersonagem(nomePersonagem);
  await enviarMensagem(sock, jid, info);
}

async function cmdRecomenda(sock, jid) {
  const recomenda = personalidade.obterRecomendacao();
  await enviarMensagem(sock, jid, `🎯 Recomendação:\n\n${recomenda}`);
}

async function cmdCuriosidade(sock, jid) {
  const curiosidade = personalidade.obterCuriosidade();
  await enviarMensagem(sock, jid, `📚 Curiosidade:\n\n${curiosidade}`);
}

async function cmdTop(sock, jid) {
  const texto = `🏆 TOP 5 ANIMES 🏆

1️⃣ Oshi no Ko (9.2/10)
2️⃣ Jujutsu Kaisen (8.9/10)
3️⃣ Attack on Titan (9.0/10)
4️⃣ Demon Slayer (8.8/10)
5️⃣ Spy x Family (8.7/10)`;
  await enviarMensagem(sock, jid, texto);
}

async function cmdGenero(sock, jid) {
  const texto = `🎬 GÊNEROS DE ANIME 🎬

⚔️ AÇÃO - Combates e aventuras
💕 ROMANCE - Relacionamentos
😄 COMÉDIA - Humor
🧠 PSICOLÓGICO - Suspense
🔮 SOBRENATURAL - Magia
🎭 DRAMA - Emoções
⛩️ HISTÓRICO - Períodos antigos
🎓 ESCOLA - Vida escolar
🏆 ESPORTES - Competições
🔬 FICÇÃO CIENTÍFICA - Futurista`;
  await enviarMensagem(sock, jid, texto);
}

async function cmdAnimeAleatorio(sock, jid) {
  const animes = ['Oshi no Ko', 'Jujutsu Kaisen', 'Attack on Titan', 'Demon Slayer', 'Spy x Family'];
  const anime = animes[Math.floor(Math.random() * animes.length)];
  const info = personalidade.buscarAnime(anime);
  await enviarMensagem(sock, jid, `🎲 Anime Aleatório:\n\n${info}`);
}

async function cmdAnimePor(sock, jid, parametros) {
  const genero = parametros.join(' ');
  if (!genero) {
    await enviarMensagem(sock, jid, '❌ Use: !animepor [gênero]');
    return;
  }
  await enviarMensagem(sock, jid, `🔍 Procurando animes de: **${genero}**\nUse !anime [nome] para detalhes!`);
}

// OSHI NO KO
async function cmdPersonagensOshinoko(sock, jid) {
  const texto = `🌟 PERSONAGENS DE OSHI NO KO 🌟

✨ Ai Hoshino - A ídola perfeita
🎬 Aqua Hoshino - Ator talentoso
🎤 Ruby Hoshino - Cantora
🎭 Akane Kurokawa - Atriz rival
💔 Kana Arima - Atriz iniciante`;
  await enviarMensagem(sock, jid, texto);
}

async function cmdHino(sock, jid) {
  const texto = `🎵 Quer assistir Oshi no Ko?

🌟 Links:
• YouTube: @OshiNoKo
• Crunchyroll: Oshi no Ko
• Netflix: Disponível

Você vai adorar! ✨`;
  await enviarMensagem(sock, jid, texto);
}

async function cmdSpoiler(sock, jid) {
  const texto = `🚨 AVISO DE SPOILER 🚨

[Spoilers desabilitados! 😄]
Assista o anime para descobrir! 💫`;
  await enviarMensagem(sock, jid, texto);
}

async function cmdAqua(sock, jid) {
  await enviarMensagem(sock, jid, `🎬 **Aqua Hoshino**\nAtor talentoso! Irmão de Ruby! 🌟`);
}

async function cmdRuby(sock, jid) {
  await enviarMensagem(sock, jid, `🎤 **Ruby Hoshino**\nCantora e dançarina! 💫`);
}

async function cmdAkane(sock, jid) {
  await enviarMensagem(sock, jid, `🎭 **Akane Kurokawa**\nAtriz rival de Aqua! ✨`);
}

async function cmdAi(sock, jid) {
  await enviarMensagem(sock, jid, `✨ **Ai Hoshino**\nA ídola mais perfeita! Minha inspiração! 💕`);
}

// ECONOMIA
async function cmdSaldo(sock, jid, userId) {
  const usuario = economia.obterUsuario(userId);
  const perfil = economia.obterPerfil(usuario);
  await enviarMensagem(sock, jid, perfil);
}

async function cmdDiario(sock, jid, userId) {
  const resultado = economia.ganharMoedaDiaria(userId);
  if (resultado.sucesso) {
    const mensagem = `✅ RECOMPENSA! 🎁\n💎 +${resultado.valor}\n💰 Novo saldo: ${resultado.novoSaldo}`;
    await enviarMensagem(sock, jid, mensagem);
  } else {
    await enviarMensagem(sock, jid, resultado.mensagem);
  }
}

async function cmdLoja(sock, jid) {
  const loja = economia.obterLoja();
  await enviarMensagem(sock, jid, loja);
}

async function cmdComprar(sock, jid, userId, parametros) {
  const itemId = parametros[0];
  if (!itemId) {
    await enviarMensagem(sock, jid, '❌ Use: !comprar [id]');
    return;
  }
  const resultado = economia.comprarItem(userId, itemId);
  if (resultado.sucesso) {
    const msg = `✅ COMPRA! 🎉\n🛍️ ${resultado.item.nome}\n💰 -${resultado.item.preco}\nNovo saldo: ${resultado.novoSaldo}`;
    await enviarMensagem(sock, jid, msg);
  } else {
    await enviarMensagem(sock, jid, resultado.mensagem);
  }
}

async function cmdInventario(sock, jid, userId) {
  const inventario = economia.obterInventario(userId);
  await enviarMensagem(sock, jid, inventario);
}

async function cmdEconomia(sock, jid) {
  const texto = `💎 ECONOMIA 💎

🎮 Funciona:
• Ganhe Cristais
• Compre itens exclusivos
• Aproveite recompensas diárias!

📱 Comandos:
!saldo !diario !loja !comprar !inventario`;
  await enviarMensagem(sock, jid, texto);
}

async function cmdRank(sock, jid) {
  await enviarMensagem(sock, jid, `🏆 RANKING 🏆\n\n1️⃣ Usuário A - 5000 💎\n2️⃣ Usuário B - 3000 💎\n3️⃣ Usuário C - 2000 💎`);
}

async function cmdVender(sock, jid, userId, parametros) {
  await enviarMensagem(sock, jid, `💰 Use: !vender [item]`);
}

// BRINCADEIRAS
async function cmdBrincadeiras(sock, jid) {
  const lista = admin.listarBrincadeiras();
  await enviarMensagem(sock, jid, lista);
}

async function cmdBrincadeira(sock, jid, tipo, parametros, nomeUsuario) {
  const alvo = parametros.join(' ') || 'você';
  const brincadeira = admin.obterBrincadeira(tipo);
  const midiaGif = midia.obterMidia(tipo);

  if (!brincadeira || !midiaGif) {
    await enviarMensagem(sock, jid, '❌ Brincadeira não encontrada!');
    return;
  }

  try {
    await sock.sendMessage(jid, {
      image: { url: midiaGif.url },
      caption: `${brincadeira.emoji} ${nomeUsuario} ${tipo} ${alvo}\n\n${midiaGif.resposta}`
    });
  } catch (erro) {
    const textoFallback = admin.obterRespostaBrincadeira(tipo);
    const msg = `${brincadeira.emoji} ${nomeUsuario} ${tipo} ${alvo}\n\n${textoFallback}`;
    await enviarMensagem(sock, jid, msg);
  }
}

// ADMIN
async function cmdWarn(sock, jid, userId, parametros) {
  if (!admin.ehAdmin(userId)) {
    await enviarMensagem(sock, jid, '❌ Sem permissão!');
    return;
  }
  const alvoWarn = parametros[0];
  const motivoWarn = parametros.slice(1).join(' ') || 'Sem motivo';
  if (!alvoWarn) {
    await enviarMensagem(sock, jid, '❌ Use: !warn [@pessoa] [motivo]');
    return;
  }
  const totalWarns = admin.adicionarWarn(alvoWarn, motivoWarn);
  await enviarMensagem(sock, jid, `⚠️ AVISO!\n👤 ${alvoWarn}\n📝 ${motivoWarn}\n⚠️ ${totalWarns}/3`);
}

async function cmdWarns(sock, jid, userId, parametros) {
  if (!admin.ehAdmin(userId)) {
    await enviarMensagem(sock, jid, '❌ Sem permissão!');
    return;
  }
  const alvoWarns = parametros[0];
  if (!alvoWarns) {
    await enviarMensagem(sock, jid, '❌ Use: !warns [@pessoa]');
    return;
  }
  const warns = admin.obterWarns(alvoWarns);
  if (warns.length === 0) {
    await enviarMensagem(sock, jid, `✅ ${alvoWarns} está limpo!`);
    return;
  }
  let lista = `⚠️ WARNS DE ${alvoWarns}\n\n`;
  warns.forEach((w, i) => {
    lista += `${i + 1}. ${w.motivo}\n`;
  });
  lista += `\nTotal: ${warns.length}/3`;
  await enviarMensagem(sock, jid, lista);
}

async function cmdLimparWarns(sock, jid, userId, parametros) {
  if (!admin.ehAdmin(userId)) {
    await enviarMensagem(sock, jid, '❌ Sem permissão!');
    return;
  }
  const alvoLimpar = parametros[0];
  if (!alvoLimpar) {
    await enviarMensagem(sock, jid, '❌ Use: !limparwarns [@pessoa]');
    return;
  }
  admin.limparWarns(alvoLimpar);
  await enviarMensagem(sock, jid, `✅ Warns de ${alvoLimpar} limpos!`);
}

async function cmdPromover(sock, jid, userId, parametros) {
  if (!admin.ehAdmin(userId)) {
    await enviarMensagem(sock, jid, '❌ Sem permissão!');
    return;
  }
  const novoAdmin = parametros[0];
  if (!novoAdmin) {
    await enviarMensagem(sock, jid, '❌ Use: !promover [@pessoa]');
    return;
  }
  admin.adicionarAdmin(novoAdmin);
  await enviarMensagem(sock, jid, `✅ ${novoAdmin} é ADMIN! 👑`);
}

async function cmdRebaixar(sock, jid, userId, parametros) {
  if (!admin.ehAdmin(userId)) {
    await enviarMensagem(sock, jid, '❌ Sem permissão!');
    return;
  }
  const adminRemover = parametros[0];
  if (!adminRemover) {
    await enviarMensagem(sock, jid, '❌ Use: !rebaixar [@pessoa]');
    return;
  }
  admin.removerAdmin(adminRemover);
  await enviarMensagem(sock, jid, `✅ ${adminRemover} não é mais ADMIN!`);
}

async function cmdAdminHelp(sock, jid, userId) {
  if (!admin.ehAdmin(userId)) {
    await enviarMensagem(sock, jid, '❌ Sem permissão!');
    return;
  }
  const adminHelp = `👑 ADMIN\n\n!warn !warns !limparwarns\n!promover !rebaixar`;
  await enviarMensagem(sock, jid, adminHelp);
}

// MÚSICA
async function cmdMusica(sock, jid, parametros) {
  const nomeMusica = parametros.join(' ');
  if (!nomeMusica) {
    await enviarMensagem(sock, jid, '❌ Use: !musica [nome]');
    return;
  }
  const musicaBuscada = musica.buscarMusica(nomeMusica);
  if (musicaBuscada) {
    const cardMusica = musica.gerarCardMusica(musicaBuscada);
    await enviarMensagem(sock, jid, cardMusica);
  } else {
    await enviarMensagem(sock, jid, `❌ Música não encontrada!`);
  }
}

async function cmdMusicas(sock, jid) {
  const listaMusicas = musica.listarMusicas();
  await enviarMensagem(sock, jid, listaMusicas);
}

async function cmdPlaylist(sock, jid, parametros) {
  const nomePlaylist = parametros[0];
  if (!nomePlaylist) {
    const listasPlaylist = musica.listarPlaylists();
    await enviarMensagem(sock, jid, listasPlaylist);
    return;
  }
  const detalhesPlaylist = musica.obterDetalhesPlaylist(nomePlaylist);
  if (detalhesPlaylist) {
    await enviarMensagem(sock, jid, detalhesPlaylist);
  } else {
    await enviarMensagem(sock, jid, `❌ Playlist não encontrada!`);
  }
}

async function cmdRecomendaMusica(sock, jid) {
  const recomMusica = musica.recomendacaoAleatoria();
  await enviarMensagem(sock, jid, `🎵 RECOMENDAÇÃO 🎵\n${recomMusica}`);
}

async function cmdUltimasMusicas(sock, jid) {
  await enviarMensagem(sock, jid, `🎵 ÚLTIMAS ADICIONADAS:\n\n1. Ai Hoshino Theme\n2. Tokyo Ghoul OP\n\nUse !musicas para todas!`);
}

// BÁSICOS
async function cmdPing(sock, jid) {
  const ping = basicos.obterPing();
  await enviarMensagem(sock, jid, ping);
}

async function cmdHora(sock, jid) {
  const hora = basicos.obterHora();
  await enviarMensagem(sock, jid, hora);
}

async function cmdDica(sock, jid) {
  const dica = basicos.obterDica();
  await enviarMensagem(sock, jid, dica);
}

async function cmdStats(sock, jid) {
  const stats = basicos.obterEstatisticas();
  await enviarMensagem(sock, jid, stats);
}

async function cmdFigurinha(sock, jid) {
  const figurinha = basicos.criarFigurinha();
  await enviarMensagem(sock, jid, figurinha);
}

async function cmdReportar(sock, jid, nomeUsuario, parametros) {
  const relato = parametros.join(' ');
  if (!relato) {
    await enviarMensagem(sock, jid, '❌ Use: !reportar [mensagem]');
    return;
  }
  const bugReport = basicos.reportarBug(nomeUsuario, relato);
  await enviarMensagem(sock, jid, bugReport);
}

async function cmdDev(sock, jid) {
  await enviarMensagem(sock, jid, `👨‍💻 **DESENVOLVIDO COM ❤️**\n\nTecnologia: Node.js + Baileys\nPersonalidade: Ai Hoshino\nCom MUITO amor para fãs de anime! 💫`);
}

async function cmdCreditos(sock, jid) {
  await enviarMensagem(sock, jid, `🎬 **CRÉDITOS**\n\n✨ Inspiração: Ai Hoshino (Oshi no Ko)\n💻 Node.js + Baileys\n❤️ Criado com amor!\n\nObrigado por usar! 💕`);
}

// ==================== INICIALIZAÇÃO ====================
console.log(`
╔═══════════════════════════════════════════════════╗
║                                                   ║
║   ✨ AI HOSHINO BOT v2.0 INICIANDO... ✨        ║
║                                                   ║
║     A ÍDOLA MAIS PERFEITA DO WHATSAPP            ║
║                                                   ║
║           70+ Comandos Disponíveis! 💫           ║
║                                                   ║
╚═══════════════════════════════════════════════════╝

🌟 Escaneie o QR Code para conectar!
💫 Ai Hoshino está pronta para brilhar!

`);

conectar().catch(err => {
  logger.error(`Erro ao iniciar: ${err.message}`);
  process.exit(1);
});

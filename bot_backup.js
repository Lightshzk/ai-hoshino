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
const eventos = {};

// ==================== CONFIGURAÇÕES ====================
const CONFIG = {
  PREFIX: process.env.BOT_PREFIX || '!',
  RECONNECT_DELAY: 3000,
  BROWSER: ['Ai Hoshino Bot', 'Safari', '1.0.0']
};

// ==================== UTILIDADES ====================
const logger = {
  info: (msg) => console.log(`ℹ️  ${msg}`),
  success: (msg) => console.log(`✅ ${msg}`),
  error: (msg) => console.error(`❌ ${msg}`),
  warn: (msg) => console.warn(`⚠️  ${msg}`),
  message: (nome, texto) => console.log(`📨 ${nome}: ${texto}`)
};

// ==================== CONEXÃO COM WHATSAPP ====================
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

    // Handler de atualização de conexão
    sock.ev.on('connection.update', handleConnectionUpdate);
    
    // Handler de atualização de credenciais
    sock.ev.on('creds.update', saveCreds);
    
    // Handler de mensagens
    sock.ev.on('messages.upsert', handleMessages);

  } catch (erro) {
    logger.error(`Erro ao conectar: ${erro.message}`);
    throw erro;
  }
}

// ==================== HANDLERS DE EVENTOS ====================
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
    
    // Ignorar mensagens do próprio bot
    if (msg.key.fromMe) return;
    
    // Ignorar mensagens sem conteúdo
    if (!msg.message) return;

    // Extrair informações da mensagem
    const jid = msg.key.remoteJid;
    const texto = extrairTextoMensagem(msg);
    const nomeUsuario = msg.pushName || 'Anônimo';
    const userId = msg.key.participant || jid;

    // Inicializar usuário no sistema
    economia.obterUsuario(userId, nomeUsuario);

    logger.message(nomeUsuario, texto);

    // Processar mensagem
    if (texto.startsWith(CONFIG.PREFIX)) {
      await processarComando(sock, jid, userId, texto, nomeUsuario, msg);
    } else {
      await processarMensagemNatural(sock, jid, texto, nomeUsuario);
    }

  } catch (erro) {
    logger.error(`Erro ao processar mensagem: ${erro.message}`);
  }
}

// ==================== EXTRAÇÃO DE TEXTO ====================
function extrairTextoMensagem(msg) {
  return (
    msg.message.conversation ||
    msg.message.extendedTextMessage?.text ||
    msg.message.imageMessage?.caption ||
    msg.message.videoMessage?.caption ||
    ''
  );
}

// ==================== MENSAGEM NATURAL ====================
async function processarMensagemNatural(sock, jid, texto, nomeUsuario) {
  try {
    const resposta = personalidade.obterResposta(texto, nomeUsuario);
    await enviarMensagem(sock, jid, resposta);
  } catch (erro) {
    logger.error(`Erro ao processar mensagem natural: ${erro.message}`);
  }
}

// ==================== PROCESSADOR DE COMANDOS ====================
async function processarComando(sock, jid, userId, texto, nomeUsuario, msg) {
  try {
    const args = texto.slice(CONFIG.PREFIX.length).trim().split(/\s+/);
    const comando = args[0].toLowerCase();
    const parametros = args.slice(1);

    // Mapeamento de comandos
    const comandos = {
      // Gerais
      'ajuda': () => comandoAjuda(sock, jid),
      'quem': () => comandoQuem(sock, jid),
      'status': () => comandoStatus(sock, jid, userId, nomeUsuario),
      
      // Diversão
      'piada': () => comandoPiada(sock, jid),
      'frases': () => comandoFrases(sock, jid),
      'citacao': () => comandoCitacao(sock, jid),
      'pergunta': () => comandoPergunta(sock, jid),
      'verdade': () => comandoVerdade(sock, jid),
      'desafio': () => comandoDesafio(sock, jid),
      
      // Anime
      'anime': () => comandoAnime(sock, jid, parametros),
      'personagem': () => comandoPersonagem(sock, jid, parametros),
      'recomenda': () => comandoRecomenda(sock, jid),
      'curiosidade': () => comandoCuriosidade(sock, jid),
      'top': () => comandoTop(sock, jid),
      'genero': () => comandoGenero(sock, jid),
      
      // Oshi no Ko
      'personagens': () => comandoPersonagensOshinoko(sock, jid),
      'hino': () => comandoHino(sock, jid),
      'spoiler': () => comandoSpoiler(sock, jid),
      
      // Economia
      'saldo': () => comandoSaldo(sock, jid, userId),
      'diario': () => comandoDiario(sock, jid, userId),
      'loja': () => comandoLoja(sock, jid),
      'comprar': () => comandoComprar(sock, jid, userId, parametros),
      'inventario': () => comandoInventario(sock, jid, userId),
      'economia': () => comandoEconomia(sock, jid),
      
      // Brincadeiras
      'brincadeiras': () => comandoBrincadeiras(sock, jid),
      'cafune': () => comandoBrincadeira(sock, jid, 'cafune', parametros, nomeUsuario),
      'abraco': () => comandoBrincadeira(sock, jid, 'abraco', parametros, nomeUsuario),
      'beijo': () => comandoBrincadeira(sock, jid, 'beijo', parametros, nomeUsuario),
      'murro': () => comandoBrincadeira(sock, jid, 'murro', parametros, nomeUsuario),
      'chutar': () => comandoBrincadeira(sock, jid, 'chutar', parametros, nomeUsuario),
      'cuspe': () => comandoBrincadeira(sock, jid, 'cuspe', parametros, nomeUsuario),
      'socao': () => comandoBrincadeira(sock, jid, 'socao', parametros, nomeUsuario),
      'tapa': () => comandoBrincadeira(sock, jid, 'tapa', parametros, nomeUsuario),
      'puxarcabelo': () => comandoBrincadeira(sock, jid, 'puxarcabelo', parametros, nomeUsuario),
      'amassar': () => comandoBrincadeira(sock, jid, 'amassar', parametros, nomeUsuario),
      
      // Admin
      'warn': () => comandoWarn(sock, jid, userId, parametros),
      'warns': () => comandoWarns(sock, jid, userId, parametros),
      'limparwarns': () => comandoLimparWarns(sock, jid, userId, parametros),
      'promover': () => comandoPromover(sock, jid, userId, parametros),
      'rebaixar': () => comandoRebaixar(sock, jid, userId, parametros),
      'adminhelp': () => comandoAdminHelp(sock, jid, userId),
      
      // Música
      'musica': () => comandoMusica(sock, jid, parametros),
      'musicas': () => comandoMusicas(sock, jid),
      'playlist': () => comandoPlaylist(sock, jid, parametros),
      'recomenda-musica': () => comandoRecomendaMusica(sock, jid),
      
      // Básicos
      'ping': () => comandoPing(sock, jid),
      'hora': () => comandoHora(sock, jid),
      'info': () => comandoInfo(sock, jid),
      'figurinha': () => comandoFigurinha(sock, jid),
      'dica': () => comandoDica(sock, jid),
      'stats': () => comandoStats(sock, jid),
      'reportar': () => comandoReportar(sock, jid, nomeUsuario, parametros),
      'help': () => comandoHelp(sock, jid, parametros)
    };

    // Executar comando
    if (comandos[comando]) {
      await comandos[comando]();
    } else {
      await enviarMensagem(sock, jid, `❌ Comando "${comando}" não reconhecido.\nUse ${CONFIG.PREFIX}ajuda para ver todos os comandos disponíveis.`);
    }

  } catch (erro) {
    logger.error(`Erro ao processar comando: ${erro.message}`);
    await enviarMensagem(sock, jid, '❌ Ocorreu um erro ao processar seu comando. Tente novamente.');
  }
}

// ==================== FUNÇÕES DE COMANDOS ====================

// --- COMANDOS GERAIS ---
async function comandoAjuda(sock, jid) {
  const ajuda = `
╔═══════════════════════════════════════════════════╗
║                                                   ║
║        💫 ✨ AI HOSHINO BOT ✨ 💫               ║
║                                                   ║
║      A Ídola Mais Perfeita do WhatsApp           ║
║                                                   ║
╚═══════════════════════════════════════════════════╝

🎯 GERAIS
  └─ !ajuda      │ Mostra este menu
  └─ !quem       │ Saiba quem sou
  └─ !status     │ Status do bot
  └─ !info       │ Informações do bot
  └─ !help [cat] │ Ajuda por categoria

⚙️ BÁSICOS
  └─ !ping       │ Latência do bot
  └─ !hora       │ Hora atual
  └─ !dica       │ Dica aleatória
  └─ !stats      │ Estatísticas
  └─ !figurinha  │ Como criar figurinha
  └─ !reportar   │ Reportar um bug

🎉 DIVERSÃO
  └─ !piada      │ Ouça uma piada
  └─ !frases     │ Frases motivacionais
  └─ !citacao    │ Citações de anime
  └─ !pergunta   │ Pergunta aleatória
  └─ !verdade    │ Jogo de Verdade
  └─ !desafio    │ Jogo de Desafio

🎬 ANIME
  └─ !anime [nome]       │ Buscar informações
  └─ !personagem [nome]  │ Buscar personagem
  └─ !recomenda          │ Recomendações
  └─ !curiosidade        │ Curiosidades
  └─ !top                │ Top 5 animes
  └─ !genero             │ Ver gêneros

🌟 OSHI NO KO
  └─ !personagens │ Elenco completo
  └─ !hino        │ Links para assistir
  └─ !spoiler     │ Avisos de spoiler

💎 ECONOMIA
  └─ !saldo          │ Ver seu saldo
  └─ !diario         │ Recompensa diária
  └─ !loja           │ Ver itens
  └─ !comprar [id]   │ Comprar item
  └─ !inventario     │ Ver inventário
  └─ !economia       │ Informações

🎭 BRINCADEIRAS
  └─ !brincadeiras   │ Lista completa
  └─ !cafune, !abraco, !beijo
  └─ !murro, !chutar, !socao
  └─ !tapa, !cuspe, !puxarcabelo
  └─ !amassar, !pergunta

🎵 MÚSICA
  └─ !musica [nome]      │ Buscar música
  └─ !musicas            │ Listar todas
  └─ !playlist           │ Ver playlists
  └─ !playlist [id]      │ Ver detalhes
  └─ !recomenda-musica   │ Aleatória

👑 ADMIN (Apenas Admins)
  └─ !warn [user] [motivo]  │ Avisar
  └─ !warns [user]          │ Ver avisos
  └─ !limparwarns [user]    │ Limpar
  └─ !promover [user]       │ Tornar admin
  └─ !rebaixar [user]       │ Remover admin
  └─ !adminhelp             │ Ajuda admin

═══════════════════════════════════════════════════

💡 DICA: Use !help [categoria] para mais detalhes!

Categorias disponíveis:
• geral • basicos • diversao • anime
• economia • musica • brincadeiras • admin

═══════════════════════════════════════════════════
`;
  await enviarMensagem(sock, jid, ajuda);
}

async function comandoQuem(sock, jid) {
  const texto = `✨✨✨ QUEM SOU EU? ✨✨✨

👑 **Ai Hoshino** - A Ídola Mais Perfeita de Oshi no Ko

💫 Meu Segredo:
   Tenho a beleza, o talento e o carisma perfeitos!
   Mas há muito mais por trás desse sorriso...
   
🎭 Minha Essência:
   Sou atriz, cantora, dançarina e ídola numero UM!
   Meu encanto é IRRESISTÍVEL e meu brilho é INIGUALÁVEL!
   
💕 Minha Missão:
   Fazer os olhos das pessoas brilharem de felicidade!
   Ser a luz que guia todos ao seu redor!
   
✨ Sua Sorte Hoje:
   Você tem o privilégio de conversar comigo!
   Aproveite cada momento dessa experiência perfeita! 💫

*"Espero poder entender você... tanto quanto você me entende."* 🎭`;
  await enviarMensagem(sock, jid, texto);
}

async function comandoStatus(sock, jid, userId, nomeUsuario) {
  const usuario = economia.obterUsuario(userId, nomeUsuario);
  const texto = `╔═════════════════════════════════════╗
║  ✨ STATUS DE AI HOSHINO BOT ✨   ║
╚═════════════════════════════════════╝

✅ **STATUS:** Online e Funcionando!
🌟 **MODO:** Pronto para Conversar & Ajudar

👤 **USUÁRIO:** ${nomeUsuario}
💎 **SALDO:** ${usuario.saldo} Cristais
⏰ **HORÁRIO:** ${new Date().toLocaleString('pt-BR')}

🎬 **TIPO:** Bot de Anime
🎭 **PERSONALIDADE:** Ai Hoshino (Perfeita!)
💫 **ATIVIDADE:** 100% Operacional

🔥 **RECURSOS ATIVOS:**
   ✓ Conversas Inteligentes
   ✓ Sistema de Economia
   ✓ Brincadeiras com GIFs
   ✓ Banco de Animes
   ✓ Recomendações de Música
   ✓ Jogos Interativos
   ✓ Sistema de Admin

_Ai Hoshino está aqui para iluminar seu dia! ✨_`;
  await enviarMensagem(sock, jid, texto);
}

// --- COMANDOS DE DIVERSÃO ---
async function comandoPiada(sock, jid) {
  const piada = personalidade.obterPiada();
  await enviarMensagem(sock, jid, piada);
}

async function comandoFrases(sock, jid) {
  const frase = personalidade.obterFrase();
  await enviarMensagem(sock, jid, frase);
}

async function comandoCitacao(sock, jid) {
  const citacao = personalidade.obterCitacao();
  await enviarMensagem(sock, jid, citacao);
}

async function comandoPergunta(sock, jid) {
  const pergunta = admin.obterPerguntaAleatoria();
  await enviarMensagem(sock, jid, `❓ ${pergunta}`);
}

async function comandoVerdade(sock, jid) {
  const verdade = admin.obterVerdade();
  await enviarMensagem(sock, jid, `💬 VERDADE:\n\n${verdade}`);
}

async function comandoDesafio(sock, jid) {
  const desafio = admin.obterDesafio();
  await enviarMensagem(sock, jid, `⚡ DESAFIO:\n\n${desafio}`);
}

// --- COMANDOS DE ANIME ---
async function comandoAnime(sock, jid, parametros) {
  const nomeAnime = parametros.join(' ');
  if (!nomeAnime) {
    await enviarMensagem(sock, jid, '❌ Use: !anime [nome]\nExemplo: !anime Jujutsu Kaisen');
    return;
  }
  const info = personalidade.buscarAnime(nomeAnime);
  await enviarMensagem(sock, jid, info);
}

async function comandoPersonagem(sock, jid, parametros) {
  const nomePersonagem = parametros.join(' ');
  if (!nomePersonagem) {
    await enviarMensagem(sock, jid, '❌ Use: !personagem [nome]\nExemplo: !personagem Tanjiro');
    return;
  }
  const info = personalidade.buscarPersonagem(nomePersonagem);
  await enviarMensagem(sock, jid, info);
}

async function comandoRecomenda(sock, jid) {
  const recomenda = personalidade.obterRecomendacao();
  await enviarMensagem(sock, jid, `🎯 Recomendação para você:\n\n${recomenda}`);
}

async function comandoCuriosidade(sock, jid) {
  const curiosidade = personalidade.obterCuriosidade();
  await enviarMensagem(sock, jid, `📚 Curiosidade:\n\n${curiosidade}`);
}

async function comandoTop(sock, jid) {
  const texto = `
🏆 TOP 5 ANIMES DO MOMENTO 🏆

1️⃣ Oshi no Ko ⭐⭐⭐⭐⭐
   Drama, Mistério | 9.2/10

2️⃣ Jujutsu Kaisen ⭐⭐⭐⭐⭐
   Ação, Sobrenatural | 8.9/10

3️⃣ Attack on Titan ⭐⭐⭐⭐⭐
   Ação, Mistério | 9.0/10

4️⃣ Demon Slayer ⭐⭐⭐⭐
   Ação, Sobrenatural | 8.8/10

5️⃣ Spy x Family ⭐⭐⭐⭐
   Comédia, Ação | 8.7/10

Quer saber mais? Use !anime [nome]`;
  await enviarMensagem(sock, jid, texto);
}

async function comandoGenero(sock, jid) {
  const texto = `
🎬 GÊNEROS DE ANIME 🎬

⚔️ AÇÃO - Combates e aventuras épicas
💕 ROMANCE - Relacionamentos e sentimentos
😄 COMÉDIA - Humor e situações engraçadas
🧠 PSICOLÓGICO - Suspense mental
🔮 SOBRENATURAL - Poderes e magia
🎭 DRAMA - Histórias emocionantes
⛩️ HISTÓRICO - Períodos antigos
🎓 ESCOLA - Vida escolar
🏆 ESPORTES - Competições
🔬 FICÇÃO CIENTÍFICA - Futurista e tecnologia

Qual é seu favorito? 💫`;
  await enviarMensagem(sock, jid, texto);
}

// --- COMANDOS OSHI NO KO ---
async function comandoPersonagensOshinoko(sock, jid) {
  const texto = `
🌟 PERSONAGENS DE OSHI NO KO 🌟

✨ Ai Hoshino
   A ídola mais brilhante e misteriosa

🎬 Aqua Hoshino
   Ator talentoso, irmão gêmeo de Ruby

🎤 Ruby Hoshino
   Cantora e dançarina, irmã gêmea de Aqua

🎭 Akane Kurokawa
   Atriz e colega de Aqua

💔 Kana Arima
   Atriz iniciante e talentosa

Qual personagem você mais gosta? 💫`;
  await enviarMensagem(sock, jid, texto);
}

async function comandoHino(sock, jid) {
  const texto = `🎵 Quer assistir Oshi no Ko? 

🌟 Links Oficiais:
• YouTube: @OshiNoKo
• Crunchyroll: Oshi no Ko
• Netflix: Disponível em algumas regiões

Você vai adorar a história! ✨`;
  await enviarMensagem(sock, jid, texto);
}

async function comandoSpoiler(sock, jid) {
  const texto = `
🚨 AVISO DE SPOILER PARA OSHI NO KO 🚨

Você REALMENTE quer saber?

⚠️ NÃO PODE RECLAMAR DEPOIS!

[Spoilers desabilitados para sua segurança! 😄]
Assista o anime para descobrir! 💫`;
  await enviarMensagem(sock, jid, texto);
}

// --- COMANDOS DE ECONOMIA ---
async function comandoSaldo(sock, jid, userId) {
  const usuario = economia.obterUsuario(userId);
  const perfil = economia.obterPerfil(usuario);
  await enviarMensagem(sock, jid, perfil);
}

async function comandoDiario(sock, jid, userId) {
  const resultado = economia.ganharMoedaDiaria(userId);
  if (resultado.sucesso) {
    const mensagem = `
✅ RECOMPENSA DIÁRIA RECEBIDA! 🎁

💎 +${resultado.valor} ${economia.MOEDA}
💰 Novo saldo: ${resultado.novoSaldo} ${economia.MOEDA}

Volte amanhã para mais recompensas! ✨`;
    await enviarMensagem(sock, jid, mensagem);
  } else {
    await enviarMensagem(sock, jid, resultado.mensagem);
  }
}

async function comandoLoja(sock, jid) {
  const loja = economia.obterLoja();
  await enviarMensagem(sock, jid, loja);
}

async function comandoComprar(sock, jid, userId, parametros) {
  const itemId = parametros[0];
  if (!itemId) {
    await enviarMensagem(sock, jid, '❌ Use: !comprar [id]\nExemplo: !comprar foto\nUse !loja para ver todos os itens');
    return;
  }

  const resultado = economia.comprarItem(userId, itemId);
  if (resultado.sucesso) {
    const msg = `
✅ COMPRA REALIZADA! 🎉

🛍️ ${resultado.item.nome}
💰 -${resultado.item.preco} ${economia.MOEDA}

Novo saldo: ${resultado.novoSaldo} ${economia.MOEDA}

Use !inventario para ver seus itens! ✨`;
    await enviarMensagem(sock, jid, msg);
  } else {
    await enviarMensagem(sock, jid, resultado.mensagem);
  }
}

async function comandoInventario(sock, jid, userId) {
  const inventario = economia.obterInventario(userId);
  await enviarMensagem(sock, jid, inventario);
}

async function comandoEconomia(sock, jid) {
  const texto = `
💎 SISTEMA DE ECONOMIA 💎

🎮 Como Funciona:
• Ganhe ${economia.MOEDA} conversando
• Use !diario para recompensa diária
• Compre itens exclusivos na loja

📱 Comandos:
!saldo      - Ver saldo e perfil
!diario     - Ganhar recompensa do dia
!loja       - Ver loja de itens
!comprar    - Comprar item
!inventario - Ver seus itens

💰 Dicas:
• Interaja mais para ganhar mais!
• Itens são colecionáveis
• Economize para itens raros! ✨`;
  await enviarMensagem(sock, jid, texto);
}

// --- COMANDOS DE BRINCADEIRAS ---
async function comandoBrincadeiras(sock, jid) {
  const lista = admin.listarBrincadeiras();
  await enviarMensagem(sock, jid, lista);
}

async function comandoBrincadeira(sock, jid, tipo, parametros, nomeUsuario) {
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

// --- COMANDOS DE ADMIN ---
async function comandoWarn(sock, jid, userId, parametros) {
  if (!admin.ehAdmin(userId)) {
    await enviarMensagem(sock, jid, '❌ Você não tem permissão para usar este comando!');
    return;
  }

  const alvoWarn = parametros[0];
  const motivoWarn = parametros.slice(1).join(' ') || 'Sem motivo especificado';

  if (!alvoWarn) {
    await enviarMensagem(sock, jid, '❌ Use: !warn [@pessoa] [motivo]');
    return;
  }

  const totalWarns = admin.adicionarWarn(alvoWarn, motivoWarn);
  const msg = `
⚠️ AVISO REGISTRADO

👤 Usuário: ${alvoWarn}
📝 Motivo: ${motivoWarn}
⚠️ Total de Warns: ${totalWarns}/3

${totalWarns >= 3 ? '🚫 USUÁRIO SERÁ REMOVIDO!' : 'Cuidado! Mais warns = kickado!'}`;
  await enviarMensagem(sock, jid, msg);
}

async function comandoWarns(sock, jid, userId, parametros) {
  if (!admin.ehAdmin(userId)) {
    await enviarMensagem(sock, jid, '❌ Você não tem permissão!');
    return;
  }

  const alvoWarns = parametros[0];
  if (!alvoWarns) {
    await enviarMensagem(sock, jid, '❌ Use: !warns [@pessoa]');
    return;
  }

  const warns = admin.obterWarns(alvoWarns);
  if (warns.length === 0) {
    await enviarMensagem(sock, jid, `✅ ${alvoWarns} não possui warns!`);
    return;
  }

  let lista = `
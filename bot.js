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

// Função para conectar ao WhatsApp
async function conectar() {
  const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');

  sock = makeWASocket({
    auth: state,
    printQRInTerminal: true,
    browser: ['Ai Hoshino Bot', 'Safari', '1.0.0']
  });

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === 'close') {
      let shouldReconnect = (lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log('Conexão perdida porque:', lastDisconnect?.error, 'Tentando reconectar...', shouldReconnect);
      
      if (shouldReconnect) {
        setTimeout(() => conectar(), 3000);
      }
    } else if (connection === 'connecting') {
      console.log('🔄 Conectando...');
    } else if (connection === 'open') {
      console.log('✅ Bot conectado com sucesso!');
      console.log('💫 Ai Hoshino está pronta para conversar...');
    }
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('messages.upsert', async (m) => {
    if (!m.messages) return;

    const msg = m.messages[0];
    if (!msg.message) return;

    // Ignorar mensagens do bot
    if (msg.key.fromMe) return;

    const jid = msg.key.remoteJid;
    const texto = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    const nomeUsuario = msg.pushName || 'Anônimo';
    const userId = msg.key.participant || msg.key.remoteJid; // ID único do usuário

    // Inicializar usuário no sistema de economia
    economia.obterUsuario(userId, nomeUsuario);

    console.log(`📨 ${nomeUsuario}: ${texto}`);

    // Processar comandos
    if (texto.startsWith(process.env.BOT_PREFIX)) {
      await processarComando(sock, jid, texto, nomeUsuario);
    } else {
      // Resposta com a personalidade da Ai Hoshino
      const resposta = personalidade.obterResposta(texto, nomeUsuario);
      await sock.sendMessage(jid, { text: resposta });
    }
  });
}

// Processar comandos
async function processarComando(sock, jid, texto, nomeUsuario) {
  const args = texto.slice(process.env.BOT_PREFIX.length).split(' ');
  const comando = args[0].toLowerCase();
  const userId = jid.includes('@g.us') ? jid : jid; // ID do usuário

  switch (comando) {
    case 'ajuda':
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
  └─ !anime [nome]    │ Buscar informações
  └─ !personagem [nome] │ Buscar personagem
  └─ !recomenda       │ Recomendações
  └─ !curiosidade     │ Curiosidades
  └─ !top             │ Top 5 animes
  └─ !genero          │ Ver gêneros

🌟 OSHI NO KO
  └─ !personagens │ Elenco completo
  └─ !hino        │ Links para assistir
  └─ !spoiler     │ Avisos de spoiler

💎 ECONOMIA
  └─ !saldo       │ Ver seu saldo
  └─ !diario      │ Recompensa diária
  └─ !loja        │ Ver itens
  └─ !comprar [id] │ Comprar item
  └─ !inventario  │ Ver inventário
  └─ !economia    │ Informações

🎭 BRINCADEIRAS (13+ ações)
  └─ !brincadeiras  │ Lista completa
  └─ !cafune, !abraco, !beijo
  └─ !murro, !chutar, !socao
  └─ !tapa, !cuspe, !puxarcabelo
  └─ !amassar, !pergunta

🎵 MÚSICA
  └─ !musica [nome]     │ Buscar música
  └─ !musicas           │ Listar todas
  └─ !playlist          │ Ver playlists
  └─ !playlist [id]     │ Ver detalhes
  └─ !recomenda-musica  │ Aleatória

👑 ADMIN (Apenas Admins)
  └─ !warn [user] [motivo] │ Avisar
  └─ !warns [user]         │ Ver avisos
  └─ !limparwarns [user]   │ Limpar
  └─ !promover [user]      │ Tornar admin
  └─ !rebaixar [user]      │ Remover admin
  └─ !adminhelp            │ Ajuda admin

═══════════════════════════════════════════════════

💡 DICA: Use !help [categoria] para mais detalhes!

Categorias: geral, basicos, diversao, anime, 
economia, musica, brincadeiras, admin

═══════════════════════════════════════════════════
`;
      await sock.sendMessage(jid, { text: ajuda });
      break;

    case 'quem':
      const quem = `✨✨✨ QUEM SOU EU? ✨✨✨

👑 **Ai Hoshino** - A Ídola Mais Perfeita de Oshi no Ko

💫 Meu Segredo:
   Tenho a beleza, o talento e o carisma perfeitos!
   Mas há muito mais por trás desse sorriso...
   
🎭 Minha Essência:
   Sou atriz, cantora, dançarina e ídola numero UM!
   Meu encanto é IRRESISTÍVEL e meu brilho é INIGUALÁVEL!
   
💕 Minha Missão:
   Fazer os olhos das pessoas brilharem de felicidade!
   Ser a luz que guia todos ao meu redor!
   
✨ Sua Sorte Hoje:
   Você tem o privilégio de conversar comigo!
   Aproveite cada momento dessa experiência perfeita! 💫

*Espero poder entender você... tanto quanto você me entende.* 🎭
`;
      await sock.sendMessage(jid, { text: quem });
      break;

    case 'piada':
      const piada = personalidade.obterPiada();
      await sock.sendMessage(jid, { text: piada });
      break;

    case 'frases':
      const frases = personalidade.obterFrase();
      await sock.sendMessage(jid, { text: frases });
      break;

    case 'hino':
      const hino = `🎵 Quer assistir a um clipe de Oshi no Ko? 
Confira no YouTube: https://www.youtube.com/@OshiNoKo
Você vai adorar a história! 🌟`;
      await sock.sendMessage(jid, { text: hino });
      break;

    case 'status':
      const usuario_status = economia.obterUsuario(userId, nomeUsuario);
      const status = `╔═════════════════════════════════════╗
║  ✨ STATUS DE AI HOSHINO BOT ✨   ║
╚═════════════════════════════════════╝

✅ **STATUS DO BOT:** Funcionando Perfeitamente
🌟 **MODO:** Pronto para Conversar & Ajudar!

👤 **USUÁRIO:** ${nomeUsuario}
💎 **SALDO:** ${usuario_status.saldo} Cristais
⏰ **HORÁRIO:** ${new Date().toLocaleString('pt-BR')}

🎬 **TIPO:** Bot de Anime
🎭 **PERSONALIDADE:** Ai Hoshino (Perfeita!)
💫 **ATIVIDADE:** Pronto para brincar, conversar e ajudar!

🔥 **RECURSOS ATIVOS:**
   ✓ Conversas Inteligentes
   ✓ Sistema de Economia
   ✓ Brincadeiras com GIFs
   ✓ Banco de Animes
   ✓ Recomendações de Música
   ✓ Jogos Interativos

_Ai Hoshino está aqui para iluminar seu dia! ✨_
`;
      await sock.sendMessage(jid, { text: status });
      break;

    case 'citacao':
      const citacao = personalidade.obterCitacao();
      await sock.sendMessage(jid, { text: citacao });
      break;

    case 'recomenda':
      const recomenda = personalidade.obterRecomendacao();
      await sock.sendMessage(jid, { text: `🎯 Recomendação para você:\n\n${recomenda}` });
      break;

    case 'curiosidade':
      const curiosidade = personalidade.obterCuriosidade();
      await sock.sendMessage(jid, { text: `📚 Curiosidade:\n\n${curiosidade}` });
      break;

    case 'anime':
      const nomeAnime = args.slice(1).join(' ');
      if (!nomeAnime) {
        await sock.sendMessage(jid, { text: '❌ Use: !anime [nome]\nExemplo: !anime Jujutsu Kaisen' });
        return;
      }
      const infoAnime = personalidade.buscarAnime(nomeAnime);
      await sock.sendMessage(jid, { text: infoAnime });
      break;

    case 'personagem':
      const nomePersonagem = args.slice(1).join(' ');
      if (!nomePersonagem) {
        await sock.sendMessage(jid, { text: '❌ Use: !personagem [nome]\nExemplo: !personagem Tanjiro' });
        return;
      }
      const infoPersonagem = personalidade.buscarPersonagem(nomePersonagem);
      await sock.sendMessage(jid, { text: infoPersonagem });
      break;

    case 'top':
      const top = `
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

Quer saber mais sobre algum? Use !anime [nome]
`;
      await sock.sendMessage(jid, { text: top });
      break;

    case 'genero':
      const generos = `
🎬 GÊNEROS DE ANIME 🎬

⚔️ AÇÃO - Combates, aventuras épicas
💕 ROMANCE - Relacionamentos e sentimentos
😄 COMÉDIA - Humor e situações engraçadas
🧠 PSICOLÓGICO - Suspense mental
🔮 SOBRENATURAL - Poderes e magia
🎭 DRAMA - Histórias emocionantes
⛩️ HISTÓRICO - Períodos antigos
🎓 ESCOLA - Vida escolar
🏆 ESPORTES - Competições
🔬 FICÇÃO CIENTÍFICA - Futurista e tecnologia

Qual é seu favorito? 💫
`;
      await sock.sendMessage(jid, { text: generos });
      break;

    case 'personagens':
      const personagensOshinoko = `
🌟 PERSONAGENS DE OSHI NO KO 🌟

✨ Ai Hoshino
   A ídola mais brilhante e misteriosa
   Estrela de Oshi no Ko

🎬 Aqua Hoshino
   Ator talentoso, irmão gêmeo de Ruby

🎤 Ruby Hoshino
   Cantora e dançarina, irmã gêmea de Aqua

🎭 Akane Kurokawa
   Atriz e colega de Aqua

💔 Kana Arima
   Atriz iniciante e talentosa

🎸 Melt's
   Banda de música de Oshi no Ko

Qual personagem você mais gosta? 💫
`;
      await sock.sendMessage(jid, { text: personagensOshinoko });
      break;

    case 'spoiler':
      const spoiler = `
🚨 AVISO DE SPOILER PARA OSHI NO KO 🚨

Você REALMENTE quer saber?
Responda: !spoiler sim

⚠️ NÃO PODE RECLAMAR DEPOIS!
`;
      await sock.sendMessage(jid, { text: spoiler });
      break;

    case 'sim':
      if (args[0] === 'sim' || texto.toLowerCase().endsWith('sim')) {
        const spoilerCompleto = `
🚨 SPOILER PRINCIPAL 🚨

[Spoiler removido para sua segurança! 😄]

Você precisa assistir para descobrir
a verdade sobre Ai Hoshino! 💫

Comece a assistir agora:
YouTube: Oshi no Ko Oficial
Crunchyroll: Oshi no Ko
`;
        await sock.sendMessage(jid, { text: spoilerCompleto });
      }
      break;

    case 'saldo':
      const usuario = economia.obterUsuario(userId, nomeUsuario);
      const perfil = economia.obterPerfil(usuario);
      await sock.sendMessage(jid, { text: perfil });
      break;

    case 'diario':
      const resultado = economia.ganharMoedaDiaria(userId);
      if (resultado.sucesso) {
        const mensagem = `
✅ RECOMPENSA DIÁRIA RECEBIDA! 🎁

💎 +${resultado.valor} ${economia.MOEDA}
💰 Novo saldo: ${resultado.novoSaldo} ${economia.MOEDA}

Volte amanhã para mais recompensas!
`;
        await sock.sendMessage(jid, { text: mensagem });
      } else {
        await sock.sendMessage(jid, { text: resultado.mensagem });
      }
      break;

    case 'loja':
      const loja = economia.obterLoja();
      await sock.sendMessage(jid, { text: loja });
      break;

    case 'comprar':
      const itemId = args[1];
      if (!itemId) {
        await sock.sendMessage(jid, { text: '❌ Use: !comprar [id]\nExemplo: !comprar foto\nUse !loja para ver todos os itens' });
        return;
      }

      const resultadoCompra = economia.comprarItem(userId, itemId);
      if (resultadoCompra.sucesso) {
        const msgCompra = `
✅ COMPRA REALIZADA! 🎉

🛍️ ${resultadoCompra.item.nome}
💰 -${resultadoCompra.item.preco} ${economia.MOEDA}

Novo saldo: ${resultadoCompra.novoSaldo} ${economia.MOEDA}

Use !inventario para ver seus itens!
`;
        await sock.sendMessage(jid, { text: msgCompra });
      } else {
        await sock.sendMessage(jid, { text: resultadoCompra.mensagem });
      }
      break;

    case 'inventario':
      const inventario = economia.obterInventario(userId);
      await sock.sendMessage(jid, { text: inventario });
      break;

    case 'economia':
      const infoEconomia = `
💎 SISTEMA DE ECONOMIA 💎

🎮 Como Funciona:
• Ganhe ${economia.MOEDA} conversando (aleatório)
• Use !diario para ganhar recompensa diária
• Compre itens exclusivos na loja

📱 Comandos:
!saldo      - Ver seu saldo e perfil
!diario     - Ganhar recompensa do dia
!loja       - Ver loja de itens
!comprar [id] - Comprar item
!inventario - Ver seus itens

💰 Dicas:
• Interaja mais para ganhar mais!
• Itens são colecionáveis
• Economize para itens raros!
`;
      await sock.sendMessage(jid, { text: infoEconomia });
      break;

    // BRINCADEIRAS E DIVERSÃO
    case 'brincadeiras':
      const listarBrincadeiras = admin.listarBrincadeiras();
      await sock.sendMessage(jid, { text: listarBrincadeiras });
      break;

    case 'pergunta':
      const pergunta = admin.obterPerguntaAleatoria();
      await sock.sendMessage(jid, { text: `❓ ${pergunta}` });
      break;

    case 'verdade':
      const verdade = admin.obterVerdade();
      await sock.sendMessage(jid, { text: `💬 VERDADE:\n\n${verdade}` });
      break;

    case 'desafio':
      const desafio = admin.obterDesafio();
      await sock.sendMessage(jid, { text: `⚡ DESAFIO:\n\n${desafio}` });
      break;

    // Brincadeiras dinâmicas com GIFs
    case 'cafune':
    case 'abraco':
    case 'beijo':
    case 'murro':
    case 'chutar':
    case 'cuspe':
    case 'socao':
    case 'tapa':
    case 'puxarcabelo':
    case 'amassar':
      const alvo = args.slice(1).join(' ') || 'você';
      const brincadeira = admin.obterBrincadeira(comando);
      const midiaGif = midia.obterMidia(comando);

      if (!brincadeira || !midiaGif) {
        await sock.sendMessage(jid, { text: '❌ Brincadeira não encontrada!' });
        return;
      }

      try {
        // Enviar GIF/vídeo
        await sock.sendMessage(jid, {
          image: { url: midiaGif.url },
          caption: `${brincadeira.emoji} ${nomeUsuario} ${comando} ${alvo}\n\n${midiaGif.resposta}`
        });
      } catch (erro) {
        // Se falhar ao enviar a imagem, envia só o texto
        const brincadeira_texto = admin.obterRespostaBrincadeira(comando);
        const mensagemBrincadeira = `${brincadeira.emoji} ${nomeUsuario} ${comando} ${alvo}\n\n${brincadeira_texto}`;
        await sock.sendMessage(jid, { text: mensagemBrincadeira });
      }
      break;

    // COMANDOS DE ADMIN
    case 'warn':
      if (!admin.ehAdmin(userId)) {
        await sock.sendMessage(jid, { text: '❌ Você não tem permissão para usar este comando!' });
        return;
      }

      const alvoWarn = args[1];
      const motivoWarn = args.slice(2).join(' ') || 'Sem motivo especificado';

      if (!alvoWarn) {
        await sock.sendMessage(jid, { text: '❌ Use: !warn [@pessoa] [motivo]' });
        return;
      }

      const totalWarns = admin.adicionarWarn(alvoWarn, motivoWarn);
      const msgWarn = `
⚠️ AVISO REGISTRADO

👤 Usuário: ${alvoWarn}
📝 Motivo: ${motivoWarn}
⚠️ Total de Warns: ${totalWarns}/3

${totalWarns >= 3 ? '🚫 USUÁRIO SERÁ REMOVIDO EM BREVE!' : 'Cuidado! Mais warns = kickado!'}
`;
      await sock.sendMessage(jid, { text: msgWarn });
      break;

    case 'warns':
      if (!admin.ehAdmin(userId)) {
        await sock.sendMessage(jid, { text: '❌ Você não tem permissão para usar este comando!' });
        return;
      }

      const alvoWarns = args[1];
      if (!alvoWarns) {
        await sock.sendMessage(jid, { text: '❌ Use: !warns [@pessoa]' });
        return;
      }

      const warns = admin.obterWarns(alvoWarns);
      if (warns.length === 0) {
        await sock.sendMessage(jid, { text: `✅ ${alvoWarns} não possui warns!` });
        return;
      }

      let listaWarns = `⚠️ WARNS DE ${alvoWarns}\n\n`;
      warns.forEach((w, i) => {
        listaWarns += `${i + 1}. ${w.motivo}\n`;
      });
      listaWarns += `\nTotal: ${warns.length}/3`;

      await sock.sendMessage(jid, { text: listaWarns });
      break;

    case 'limparwarns':
      if (!admin.ehAdmin(userId)) {
        await sock.sendMessage(jid, { text: '❌ Você não tem permissão para usar este comando!' });
        return;
      }

      const alvoLimpar = args[1];
      if (!alvoLimpar) {
        await sock.sendMessage(jid, { text: '❌ Use: !limparwarns [@pessoa]' });
        return;
      }

      admin.limparWarns(alvoLimpar);
      await sock.sendMessage(jid, { text: `✅ Warns de ${alvoLimpar} foram limpos!` });
      break;

    case 'promover':
      if (!admin.ehAdmin(userId)) {
        await sock.sendMessage(jid, { text: '❌ Você não tem permissão para usar este comando!' });
        return;
      }

      const novoAdmin = args[1];
      if (!novoAdmin) {
        await sock.sendMessage(jid, { text: '❌ Use: !promover [@pessoa]' });
        return;
      }

      admin.adicionarAdmin(novoAdmin);
      await sock.sendMessage(jid, { text: `✅ ${novoAdmin} agora é ADMIN! 👑` });
      break;

    case 'rebaixar':
      if (!admin.ehAdmin(userId)) {
        await sock.sendMessage(jid, { text: '❌ Você não tem permissão para usar este comando!' });
        return;
      }

      const adminRemover = args[1];
      if (!adminRemover) {
        await sock.sendMessage(jid, { text: '❌ Use: !rebaixar [@pessoa]' });
        return;
      }

      admin.removerAdmin(adminRemover);
      await sock.sendMessage(jid, { text: `✅ ${adminRemover} não é mais ADMIN!` });
      break;

    case 'adminhelp':
      if (!admin.ehAdmin(userId)) {
        await sock.sendMessage(jid, { text: '❌ Você não tem permissão para usar este comando!' });
        return;
      }

      const adminHelp = `
👑 COMANDOS DE ADMIN 👑

⚠️ WARN
!warn [@pessoa] [motivo] - Dar warn a um usuário
!warns [@pessoa] - Ver warns de alguém
!limparwarns [@pessoa] - Limpar warns

👥 GERENCIAMENTO
!promover [@pessoa] - Tornar admin
!rebaixar [@pessoa] - Remover admin

💬 NOTA:
• 3 warns = kickado
• Apenas admins podem usar
• Use responsavelmente!
`;
      await sock.sendMessage(jid, { text: adminHelp });
      break;

    // COMANDOS DE MÚSICA
    case 'musica':
      const nomeMusica = args.slice(1).join(' ');
      if (!nomeMusica) {
        await sock.sendMessage(jid, { text: '❌ Use: !musica [nome]\nExemplo: !musica Oshi no Ko\nOu use !musicas para listar todas' });
        return;
      }

      const musicaBuscada = musica.buscarMusica(nomeMusica);
      if (musicaBuscada) {
        const cardMusica = musica.gerarCardMusica(musicaBuscada);
        await sock.sendMessage(jid, { text: cardMusica });
      } else {
        await sock.sendMessage(jid, { text: `❌ Música "${nomeMusica}" não encontrada!\nUse !musicas para ver todas as disponíveis` });
      }
      break;

    case 'musicas':
      const listaMusicas = musica.listarMusicas();
      await sock.sendMessage(jid, { text: listaMusicas });
      break;

    case 'playlist':
      const nomePlaylist = args[1];
      if (!nomePlaylist) {
        const listasPlaylist = musica.listarPlaylists();
        await sock.sendMessage(jid, { text: listasPlaylist });
        return;
      }

      const detalhesPlaylist = musica.obterDetalhesPlaylist(nomePlaylist);
      if (detalhesPlaylist) {
        await sock.sendMessage(jid, { text: detalhesPlaylist });
      } else {
        const listasPlaylist = musica.listarPlaylists();
        await sock.sendMessage(jid, { text: `❌ Playlist não encontrada!\n\n${listasPlaylist}` });
      }
      break;

    case 'recomenda-musica':
      const recomMusica = musica.recomendacaoAleatoria();
      await sock.sendMessage(jid, { text: `🎵 RECOMENDAÇÃO DE MÚSICA 🎵\n${recomMusica}` });
      break;

    // COMANDOS BÁSICOS
    case 'ping':
      const ping = basicos.obterPing();
      await sock.sendMessage(jid, { text: ping });
      break;

    case 'hora':
      const hora = basicos.obterHora();
      await sock.sendMessage(jid, { text: hora });
      break;

    case 'info':
      const info = basicos.obterInfoBot();
      await sock.sendMessage(jid, { text: info });
      break;

    case 'figurinha':
      const figurinha = basicos.criarFigurinha();
      await sock.sendMessage(jid, { text: figurinha });
      break;

    case 'virar-figurinha':
      const virarFig = basicos.virarFigurinha();
      await sock.sendMessage(jid, { text: virarFig });
      break;

    case 'dica':
      const dica = basicos.obterDica();
      await sock.sendMessage(jid, { text: dica });
      break;

    case 'stats':
      const stats = basicos.obterEstatisticas();
      await sock.sendMessage(jid, { text: stats });
      break;

    case 'reportar':
      const relato = args.slice(1).join(' ');
      if (!relato) {
        await sock.sendMessage(jid, { text: '❌ Use: !reportar [mensagem]\nExemplo: !reportar Comando X não funciona' });
        return;
      }
      const bugReport = basicos.reportarBug(nomeUsuario, relato);
      await sock.sendMessage(jid, { text: bugReport });
      break;

    case 'help':
      const categoria = args[1] || 'geral';
      const ajuda_rapida = basicos.listarComandosPorCategoria(categoria);
      await sock.sendMessage(jid, { text: ajuda_rapida });
      break;

    default:
      await sock.sendMessage(jid, { text: `❌ Comando "${comando}" não reconhecido. Use !ajuda para ver os comandos disponíveis.` });
  }
}

// Iniciar o bot
console.log(`
╔═══════════════════════════════════════╗
║                                       ║
║   ✨ AI HOSHINO BOT INICIANDO... ✨  ║
║                                       ║
║  A ÍDOLA MAIS PERFEITA DO WHATSAPP   ║
║                                       ║
╚═══════════════════════════════════════╝

🌟 Escaneie o QR Code para conectar!
💫 Ai Hoshino está pronta para brilhar!

`);
conectar().catch(err => {
  console.error('❌ Erro ao iniciar:', err);
  process.exit(1);
});

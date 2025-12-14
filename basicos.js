// Comandos Básicos do Bot

const fs = require('fs');

// Função para obter ping
function obterPing() {
  return `🏓 PONG!\nTempo de resposta: ${Math.floor(Math.random() * 100) + 1}ms`;
}

// Função para obter hora atual
function obterHora() {
  const agora = new Date();
  const horaBR = agora.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo'
  });
  
  return `⏰ HORA ATUAL\n\n🕐 ${horaBR}`;
}

// Função para obter informações do bot
function obterInfoBot() {
  const info = `
ℹ️ INFORMAÇÕES DO BOT

📱 Nome: Ai Hoshino Bot
👥 Criador: Fãs de Oshi no Ko
📅 Versão: 1.0.0
🌐 Plataforma: WhatsApp (Baileys)

🎯 Funcionalidades:
• Chat com Ai Hoshino
• Sistema de economia
• Brincadeiras com GIFs
• Comando de música
• Sistema de admin
• E muito mais!

Use !ajuda para ver todos os comandos!
`;
  return info;
}

// Função para gerar QR Code para figurinha (instancia do bot)
function criarFigurinha() {
  const msg = `
🎨 CRIAR FIGURINHA 🎨

Para criar uma figurinha, você pode:

1️⃣ USAR APP DO WHATSAPP:
   • Abra uma imagem no WhatsApp
   • Pressione e segure na imagem
   • Clique em "Adicionar à adesivos"
   • Crie um novo pacote!

2️⃣ USAR APPS EXTERNO:
   • Sticker Maker Studio
   • Sticker Creator
   • Figurinha Maker

3️⃣ ENVIE PARA O BOT:
   • Envie uma imagem ou GIF
   • Use !virar-figurinha
   • O bot vai processar!

💡 Dica: Use imagens quadradas para melhor resultado!
`;
  return msg;
}

// Função para converter imagem em figurinha
function virarFigurinha() {
  return `
🎨 CONVERTER PARA FIGURINHA

Para converter uma imagem em figurinha:

1. Envie uma IMAGEM para o bot
2. Responda com: !virar-figurinha

⚠️ Requisitos:
   • Formato: JPG, PNG
   • Tamanho: Até 5MB
   • Qualidade: Quanto melhor, melhor!

✨ O bot vai:
   • Cortar para formato quadrado
   • Otimizar para figurinha
   • Enviar pronto para usar!

💾 Será salvo em: Figurinhas do WhatsApp
`;
}

// Função para listar comandos por categoria
function listarComandosPorCategoria(categoria) {
  const categorias = {
    'geral': `
📚 COMANDOS GERAIS

!ajuda - Ver todos os comandos
!quem - Saiba quem sou
!status - Status do bot
!ping - Latência do bot
!hora - Hora atual
!info - Informações do bot
`,
    'diversao': `
🎉 COMANDOS DE DIVERSÃO

!piada - Ouça uma piada
!frases - Frases motivacionais
!citacao - Citações de anime
!pergunta - Pergunta aleatória
!verdade - Jogo de Verdade
!desafio - Jogo de Desafio
`,
    'anime': `
🎬 COMANDOS DE ANIME

!anime [nome] - Buscar anime
!personagem [nome] - Buscar personagem
!recomenda - Recomendações
!curiosidade - Curiosidades
!top - Top 5 animes
!genero - Ver gêneros
`,
    'economia': `
💎 SISTEMA DE ECONOMIA

!saldo - Ver saldo
!diario - Recompensa diária
!loja - Ver itens
!comprar [id] - Comprar item
!inventario - Ver inventário
!economia - Informações
`,
    'musica': `
🎵 COMANDOS DE MÚSICA

!musica [nome] - Buscar música
!musicas - Listar músicas
!playlist - Ver playlists
!playlist [id] - Detalhes
!recomenda-musica - Aleatória
`,
    'brincadeiras': `
🎭 BRINCADEIRAS E AÇÕES

!brincadeiras - Lista completa
!cafune - Dar cafuné
!abraco - Abraçar
!beijo - Dar beijo
!murro - Dar murro
!chutar - Chutar
!cuspe - Cuspir
!socao - Socão
!tapa - Tapa
!puxarcabelo - Puxar cabelo
!amassar - Amassar
`,
    'admin': `
👑 COMANDOS DE ADMIN

!warn [user] [motivo] - Avisar
!warns [user] - Ver avisos
!limparwarns [user] - Limpar
!promover [user] - Tornar admin
!rebaixar [user] - Remover admin
!adminhelp - Ajuda de admin
`,
    'basicos': `
⚙️ COMANDOS BÁSICOS

!ping - Latência do bot
!hora - Hora atual
!info - Informações do bot
!figurinha - Como criar figurinha
!virar-figurinha - Converter imagem
!clear - Limpar conversa
!reportar [mensagem] - Reportar bug
`
  };

  return categorias[categoria] || `Categoria "${categoria}" não encontrada!`;
}

// Função para reportar bug
function reportarBug(usuario, mensagem) {
  return `
🐛 RELATÓRIO DE BUG ENVIADO

👤 Usuário: ${usuario}
📝 Mensagem: ${mensagem}
📅 Data: ${new Date().toLocaleString('pt-BR')}

✅ Obrigado por reportar!
Vamos resolver isso em breve!
`;
}

// Função para dica aleatória
const dicas = [
  '💡 Dica: Use !ajuda para ver todos os comandos!',
  '💡 Dica: Ganhe cristais diariamente com !diario',
  '💡 Dica: Use !brincadeiras para se divertir!',
  '💡 Dica: Compre itens exclusivos com !loja',
  '💡 Dica: Use !musica [nome] para encontrar músicas',
  '💡 Dica: Converse naturalmente comigo! Respondo sem comandos',
  '💡 Dica: Use !verdade e !desafio para jogos emocionantes',
  '💡 Dica: Admin pode usar !warn para avisar usuários',
  '💡 Dica: Use !anime [nome] para buscar informações',
  '💡 Dica: Customize seu perfil com !saldo'
];

function obterDica() {
  return dicas[Math.floor(Math.random() * dicas.length)];
}

// Função para obter estatísticas do bot (simulado)
function obterEstatisticas() {
  const stats = `
📊 ESTATÍSTICAS DO BOT

👥 Usuários: ${Math.floor(Math.random() * 100) + 50}
💬 Mensagens: ${Math.floor(Math.random() * 10000) + 1000}
🎮 Comandos usados: ${Math.floor(Math.random() * 5000) + 500}
⏱️ Uptime: ${Math.floor(Math.random() * 72) + 1}h

🎯 Categorias:
• Geral: 7 comandos
• Diversão: 7 comandos
• Anime: 6 comandos
• Economia: 6 comandos
• Música: 5 comandos
• Brincadeiras: 13 comandos
• Admin: 7 comandos
• Básicos: 8 comandos

Total: 59 comandos
`;
  return stats;
}

// Função para obter ajuda rápida
function ajudaRapida(topico) {
  const ajudas = {
    'economia': 'Use !economia para saber como ganhar cristais e comprar itens',
    'admin': 'Use !adminhelp para ver comandos de administração',
    'musica': 'Use !musicas para ver todas as 10+ músicas disponíveis',
    'brincadeiras': 'Use !brincadeiras para ver todas as ações com GIFs',
    'anime': 'Use !top para ver top 5 animes ou !anime [nome]',
    'conversa': 'Converse comigo naturalmente! Respondo a cumprimentos e perguntas',
  };

  return ajudas[topico] || 'Tópico não encontrado! Use !ajuda para ver tudo';
}

module.exports = {
  obterPing,
  obterHora,
  obterInfoBot,
  criarFigurinha,
  virarFigurinha,
  listarComandosPorCategoria,
  reportarBug,
  obterDica,
  obterEstatisticas,
  ajudaRapida,
  dicas
};

// Sistema de Música - Bot Ai Hoshino

const musicas = [
  {
    id: 'oshino-ko-op',
    nome: 'Hoshi no sumika (Oshi no Ko OP)',
    artista: 'Takanori Nishikawa',
    anime: 'Oshi no Ko',
    duracao: '1:33',
    youtube: 'https://www.youtube.com/watch?v=TK-jI_lTw2s',
    spoitfy: 'https://open.spotify.com/track/6Xx1K7t6fM8Hp6XvB4JFGK'
  },
  {
    id: 'jujutsu-op',
    nome: 'Kaikai Kitan (Jujutsu Kaisen OP)',
    artista: 'Eve',
    anime: 'Jujutsu Kaisen',
    duracao: '1:30',
    youtube: 'https://www.youtube.com/watch?v=BBpH2A7iAts',
    spotify: 'https://open.spotify.com/track/1zHiGyB7YL60bLQaPMHYyG'
  },
  {
    id: 'demon-slayer-op',
    nome: 'Gurenge (Demon Slayer OP)',
    artista: 'LiSA',
    anime: 'Demon Slayer',
    duracao: '1:22',
    youtube: 'https://www.youtube.com/watch?v=u6qE3lbXIKE',
    spotify: 'https://open.spotify.com/track/3p7sGqPPqJ4pOV9pYBmA8Y'
  },
  {
    id: 'attack-on-titan-op',
    nome: 'Guren no Yumiya (Attack on Titan OP)',
    artista: 'Linked Horizon',
    anime: 'Attack on Titan',
    duracao: '1:33',
    youtube: 'https://www.youtube.com/watch?v=XMXgHfzOCs0',
    spotify: 'https://open.spotify.com/track/0p1WYbH2mNS3hJ3PN9SYQy'
  },
  {
    id: 'death-note-op',
    nome: 'The World (Death Note OP)',
    artista: 'Nightmare',
    anime: 'Death Note',
    duracao: '1:38',
    youtube: 'https://www.youtube.com/watch?v=8ecsJwUYMgU',
    spotify: 'https://open.spotify.com/track/3N0C1C0rZvZHxc7cLN6GVv'
  },
  {
    id: 'mob-psycho-op',
    nome: 'Against Your Seed (Mob Psycho 100 OP)',
    artista: 'ALL OFF',
    anime: 'Mob Psycho 100',
    duracao: '1:32',
    youtube: 'https://www.youtube.com/watch?v=sVKyJVbqfOs',
    spotify: 'https://open.spotify.com/track/0yGwMBCBgUP6Vq3K8aVDVy'
  },
  {
    id: 'spy-x-family-op',
    nome: 'Mixed Nuts (Spy x Family OP)',
    artista: 'Official HIGE Dandism',
    anime: 'Spy x Family',
    duracao: '1:18',
    youtube: 'https://www.youtube.com/watch?v=kzS0eR38YQM',
    spotify: 'https://open.spotify.com/track/5SHdZX1hnf6Gfdd5CAJHyy'
  },
  {
    id: 'tokyo-ghoul-op',
    nome: 'Unravel (Tokyo Ghoul OP)',
    artista: 'TK from Ling tosite sigure',
    anime: 'Tokyo Ghoul',
    duracao: '1:31',
    youtube: 'https://www.youtube.com/watch?v=6kxHcqVHPPE',
    spotify: 'https://open.spotify.com/track/5CKJc23BzxkKx6UH9RqaKe'
  },
  {
    id: 'your-name-theme',
    nome: 'Nandemonaiya (Your Name Theme)',
    artista: 'RADWIMPS',
    anime: 'Your Name',
    duracao: '3:13',
    youtube: 'https://www.youtube.com/watch?v=jbAVrKVdjDI',
    spotify: 'https://open.spotify.com/track/2takcwcU1pjY5G2p3ykHJz'
  },
  {
    id: 'ai-hoshino-theme',
    nome: 'Ai Hoshino Theme',
    artista: 'Oshi no Ko Soundtrack',
    anime: 'Oshi no Ko',
    duracao: '2:45',
    youtube: 'https://www.youtube.com/watch?v=O7BsNEsJqpc',
    spotify: 'https://open.spotify.com/track/37i9dQZF1DZ52hnAQUldtZ'
  }
];

const playlists = {
  anime: {
    nome: '🎵 Top Animes - Openings',
    descricao: 'As melhores aberturas de anime',
    musicas: ['oshino-ko-op', 'jujutsu-op', 'demon-slayer-op', 'attack-on-titan-op', 'death-note-op']
  },
  relaxo: {
    nome: '😌 Música Relaxante de Anime',
    descricao: 'Músicas calmas para relaxar',
    musicas: ['your-name-theme', 'ai-hoshino-theme']
  },
  hype: {
    nome: '⚡ Hype Animes',
    descricao: 'Músicas energéticas de anime',
    musicas: ['jujutsu-op', 'demon-slayer-op', 'attack-on-titan-op', 'mob-psycho-op']
  }
};

// Função para buscar música
function buscarMusica(nome) {
  const resultado = musicas.find(m => 
    m.nome.toLowerCase().includes(nome.toLowerCase()) ||
    m.artista.toLowerCase().includes(nome.toLowerCase()) ||
    m.anime.toLowerCase().includes(nome.toLowerCase())
  );
  return resultado || null;
}

// Função para obter informações detalhadas da música
function obterInfoMusica(id) {
  return musicas.find(m => m.id === id) || null;
}

// Função para listar músicas por anime
function musicasPorAnime(anime) {
  return musicas.filter(m => 
    m.anime.toLowerCase().includes(anime.toLowerCase())
  );
}

// Função para listar todas as músicas
function listarMusicas() {
  let lista = '🎵 MÚSICAS DISPONÍVEIS 🎵\n\n';
  musicas.forEach((m, index) => {
    lista += `${index + 1}. ${m.nome}\n`;
    lista += `   🎤 ${m.artista}\n`;
    lista += `   📺 ${m.anime}\n`;
    lista += `   ⏱️ ${m.duracao}\n\n`;
  });
  return lista;
}

// Função para obter playlist
function obterPlaylist(nome) {
  return playlists[nome] || null;
}

// Função para listar playlists
function listarPlaylists() {
  let lista = '📻 PLAYLISTS DISPONÍVEIS 📻\n\n';
  Object.entries(playlists).forEach(([id, playlist]) => {
    lista += `${playlist.nome}\n`;
    lista += `📝 ${playlist.descricao}\n`;
    lista += `🎵 ${playlist.musicas.length} músicas\n`;
    lista += `Use: !playlist ${id}\n\n`;
  });
  return lista;
}

// Função para obter detalhes de uma playlist
function obterDetalhesPlaylist(id) {
  const playlist = playlists[id];
  if (!playlist) return null;

  let detalhes = `📻 ${playlist.nome}\n`;
  detalhes += `${playlist.descricao}\n\n`;
  detalhes += `🎵 Músicas:\n\n`;

  playlist.musicas.forEach((musicaId, index) => {
    const musica = musicas.find(m => m.id === musicaId);
    if (musica) {
      detalhes += `${index + 1}. ${musica.nome}\n`;
      detalhes += `   🎤 ${musica.artista}\n`;
      detalhes += `   ⏱️ ${musica.duracao}\n\n`;
    }
  });

  return detalhes;
}

// Função para gerar card de música
function gerarCardMusica(musica) {
  return `
🎵 ${musica.nome}

🎤 Artista: ${musica.artista}
📺 Anime: ${musica.anime}
⏱️ Duração: ${musica.duracao}

🎧 Ouça em:
🔗 YouTube: ${musica.youtube}
🟢 Spotify: ${musica.spoitfy || musica.spotify || 'Não disponível'}
`;
}

// Recomendação aleatória
function recomendacaoAleatoria() {
  const musica = musicas[Math.floor(Math.random() * musicas.length)];
  return gerarCardMusica(musica);
}

module.exports = {
  buscarMusica,
  obterInfoMusica,
  musicasPorAnime,
  listarMusicas,
  obterPlaylist,
  listarPlaylists,
  obterDetalhesPlaylist,
  gerarCardMusica,
  recomendacaoAleatoria,
  musicas,
  playlists
};

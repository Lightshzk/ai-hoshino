// URLs de GIFs e Vídeos para as brincadeiras

const midiasBrincadeiras = {
  cafune: {
    url: 'https://media.giphy.com/media/lD76yTC5zxZPG/giphy.gif',
    resposta: 'Que delícia! 😊 Me sinto especial...'
  },
  abraco: {
    url: 'https://media.giphy.com/media/3o6ZtpWpn8Sj0g9cPG/giphy.gif',
    resposta: 'Que abraço quente! 🤗 Obrigada!'
  },
  beijo: {
    url: 'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif',
    resposta: 'Você é ousado! 😘 Que fofo!'
  },
  murro: {
    url: 'https://media.giphy.com/media/3ohzdKZ5I1xeFesoxa/giphy.gif',
    resposta: 'Ai! Você é agressivo! 😭'
  },
  chutar: {
    url: 'https://media.giphy.com/media/WxDZ7H1nKBttWxg072/giphy.gif',
    resposta: 'AHHHHH! Que dor! 😭😭'
  },
  cuspe: {
    url: 'https://media.giphy.com/media/l0HlQaQ6CCRUS3rFm/giphy.gif',
    resposta: 'QUE NOJENTO! 🤮'
  },
  socao: {
    url: 'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif',
    resposta: 'AUUUUU! Que dor! 😭'
  },
  tapa: {
    url: 'https://media.giphy.com/media/JCAZQKoMefkoX6TyWE/giphy.gif',
    resposta: 'Que tapa! 👋😭'
  },
  puxarcabelo: {
    url: 'https://media.giphy.com/media/3ohzdJdQY8aNdc3IjK/giphy.gif',
    resposta: 'AHHHHH! Solte meu cabelo! 😭'
  },
  amassar: {
    url: 'https://media.giphy.com/media/l3vRfNA8ryk0eR3Fe/giphy.gif',
    resposta: 'NÃO! Vou ficar toda amassada! 😭'
  }
};

// Função para obter mídia
function obterMidia(tipo) {
  return midiasBrincadeiras[tipo] || null;
}

// Função para download de GIF (usando fetch)
async function baixarGif(url) {
  try {
    const fetch = require('node-fetch');
    const response = await fetch(url);
    return await response.buffer();
  } catch (error) {
    console.error('Erro ao baixar GIF:', error);
    return null;
  }
}

module.exports = {
  midiasBrincadeiras,
  obterMidia,
  baixarGif
};

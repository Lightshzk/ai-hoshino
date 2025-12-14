const fs = require('fs');
const path = require('path');

const ARQUIVO_USUARIOS = path.join(__dirname, 'usuarios.json');
const MOEDA = '💎';
const NOME_MOEDA = 'Cristais';

// Dados da loja
const LOJA = {
  fotos: {
    id: 'foto',
    nome: '📸 Foto da Ai Hoshino',
    preco: 100,
    descricao: 'Uma foto autografada da ídola mais perfeita!'
  },
  poster: {
    id: 'poster',
    nome: '📺 Pôster de Oshi no Ko',
    preco: 150,
    descricao: 'Pôster exclusivo do anime'
  },
  album: {
    id: 'album',
    nome: '💿 Álbum de Música',
    preco: 200,
    descricao: 'Álbum musical exclusivo'
  },
  camiseta: {
    id: 'camiseta',
    nome: '👕 Camiseta do Personagem',
    preco: 250,
    descricao: 'Camiseta limitada'
  },
  boneco: {
    id: 'boneco',
    nome: '🧸 Boneco Colecionável',
    preco: 300,
    descricao: 'Figura colecionável rara'
  },
  manga: {
    id: 'manga',
    nome: '📚 Mangá Completo',
    preco: 350,
    descricao: 'Coleção completa do mangá'
  }
};

// Inicializar arquivo de usuários
function inicializarArquivo() {
  if (!fs.existsSync(ARQUIVO_USUARIOS)) {
    fs.writeFileSync(ARQUIVO_USUARIOS, JSON.stringify({}, null, 2));
  }
}

// Carregar usuários
function carregarUsuarios() {
  try {
    const dados = fs.readFileSync(ARQUIVO_USUARIOS, 'utf8');
    return JSON.parse(dados);
  } catch {
    return {};
  }
}

// Salvar usuários
function salvarUsuarios(usuarios) {
  fs.writeFileSync(ARQUIVO_USUARIOS, JSON.stringify(usuarios, null, 2));
}

// Obter ou criar usuário
function obterUsuario(userId, nome) {
  inicializarArquivo();
  const usuarios = carregarUsuarios();

  if (!usuarios[userId]) {
    usuarios[userId] = {
      id: userId,
      nome: nome,
      saldo: 100, // Começam com 100 cristais
      items: [],
      ultimoGanho: 0,
      dataCriacao: new Date().toISOString()
    };
    salvarUsuarios(usuarios);
  }

  return usuarios[userId];
}

// Adicionar moeda
function adicionarMoeda(userId, valor) {
  const usuarios = carregarUsuarios();
  if (usuarios[userId]) {
    usuarios[userId].saldo += valor;
    salvarUsuarios(usuarios);
    return usuarios[userId].saldo;
  }
  return 0;
}

// Remover moeda
function removerMoeda(userId, valor) {
  const usuarios = carregarUsuarios();
  if (usuarios[userId] && usuarios[userId].saldo >= valor) {
    usuarios[userId].saldo -= valor;
    salvarUsuarios(usuarios);
    return true;
  }
  return false;
}

// Ganhar moeda diária (com cooldown)
function ganharMoedaDiaria(userId) {
  const usuarios = carregarUsuarios();
  const usuario = usuarios[userId];
  
  if (!usuario) return { sucesso: false, mensagem: 'Usuário não encontrado' };

  const agora = Date.now();
  const umDiaEmMs = 24 * 60 * 60 * 1000;
  const diferenca = agora - usuario.ultimoGanho;

  if (diferenca < umDiaEmMs) {
    const horasRestantes = Math.ceil((umDiaEmMs - diferenca) / (60 * 60 * 1000));
    return {
      sucesso: false,
      mensagem: `⏰ Você já ganhou sua recompensa diária!\nVolta em ${horasRestantes} horas.`
    };
  }

  const valor = 50 + Math.floor(Math.random() * 50); // Entre 50-100
  usuario.saldo += valor;
  usuario.ultimoGanho = agora;
  salvarUsuarios(usuarios);

  return {
    sucesso: true,
    valor: valor,
    novoSaldo: usuario.saldo
  };
}

// Comprar item
function comprarItem(userId, itemId) {
  const usuarios = carregarUsuarios();
  const usuario = usuarios[userId];
  const item = LOJA[itemId];

  if (!usuario) return { sucesso: false, mensagem: 'Usuário não encontrado' };
  if (!item) return { sucesso: false, mensagem: 'Item não encontrado' };

  if (usuario.saldo < item.preco) {
    return {
      sucesso: false,
      mensagem: `❌ Você não tem cristais suficientes!\nNecessário: ${item.preco} ${MOEDA}\nVocê tem: ${usuario.saldo} ${MOEDA}`
    };
  }

  usuario.saldo -= item.preco;
  usuario.items.push({
    id: item.id,
    nome: item.nome,
    dataCmp: new Date().toISOString()
  });

  salvarUsuarios(usuarios);

  return {
    sucesso: true,
    item: item,
    novoSaldo: usuario.saldo
  };
}

// Obter inventário
function obterInventario(userId) {
  const usuarios = carregarUsuarios();
  const usuario = usuarios[userId];

  if (!usuario || usuario.items.length === 0) {
    return '📦 Seu inventário está vazio! Compre algo na loja!';
  }

  let inventario = '📦 SEU INVENTÁRIO 📦\n\n';
  usuario.items.forEach((item, index) => {
    inventario += `${index + 1}. ${item.nome}\n`;
  });

  return inventario;
}

// Obter dados de loja formatado
function obterLoja() {
  let loja = '🛍️ LOJA DE ITENS 🛍️\n\n';

  Object.values(LOJA).forEach((item, index) => {
    loja += `${index + 1}. ${item.nome}\n`;
    loja += `   💰 Preço: ${item.preco} ${MOEDA}\n`;
    loja += `   📝 ${item.descricao}\n`;
    loja += `   Use: !comprar ${item.id}\n\n`;
  });

  loja += `Seu saldo: Digite !saldo`;
  return loja;
}

// Obter perfil do usuário
function obterPerfil(usuario) {
  return `
👤 PERFIL DE ${usuario.nome.toUpperCase()}

💎 Saldo: ${usuario.saldo} ${MOEDA}
📦 Items: ${usuario.items.length}
📅 Membro desde: ${new Date(usuario.dataCriacao).toLocaleDateString('pt-BR')}

Use !saldo para ver detalhes
`;
}

module.exports = {
  obterUsuario,
  adicionarMoeda,
  removerMoeda,
  ganharMoedaDiaria,
  comprarItem,
  obterInventario,
  obterLoja,
  obterPerfil,
  MOEDA,
  NOME_MOEDA,
  LOJA
};

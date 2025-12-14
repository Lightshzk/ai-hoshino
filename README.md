# 🌟 Ai Hoshino Bot - WhatsApp

Um bot do WhatsApp com a personalidade de Ai Hoshino de "Oshi no Ko"!

## 📋 Requisitos

- Node.js v16 ou superior
- npm ou yarn
- WhatsApp (para escanear o QR Code)

## 🚀 Como Instalar

1. **Clone ou abra o repositório:**
```bash
cd "c:\Users\dagur\ai hoshino"
```

2. **Instale as dependências:**
```bash
npm install
```

3. **Inicie o bot:**
```bash
npm start
```

4. **Escaneie o QR Code:**
   - Um QR Code aparecerá no terminal
   - Abra o WhatsApp no seu celular
   - Vá em Configurações → Computador/Dispositivo Vinculado
   - Escaneie o QR Code com a câmera

5. **Bot online! 💫**

## 📱 Comandos Disponíveis

### 📚 Gerais
| Comando | Descrição |
|---------|-----------|
| `!ajuda` | Mostra todos os comandos |
| `!quem` | Informações sobre o bot |
| `!status` | Status do bot |

### 🎉 Diversão
| Comando | Descrição |
|---------|-----------|
| `!piada` | Ouça uma piada |
| `!frases` | Frases motivacionais |
| `!citacao` | Citações de anime |

### 🎬 Anime (Comandos Legais!)
| Comando | Descrição |
|---------|-----------|
| `!anime [nome]` | Buscar informações de um anime |
| `!personagem [nome]` | Buscar informações de um personagem |
| `!recomenda` | Recomendações de anime por gênero |
| `!curiosidade` | Curiosidades sobre anime |
| `!top` | Top 5 animes do momento |
| `!genero` | Mostrar todos os gêneros de anime |

### 🌟 Oshi no Ko (Específico)
| Comando | Descrição |
|---------|-----------|
| `!personagens` | Listar personagens de Oshi no Ko |
| `!hino` | Links para assistir Oshi no Ko |
| `!spoiler` | ⚠️ SPOILERS do anime! |

### 💎 SISTEMA DE ECONOMIA (Novo!)
| Comando | Descrição |
|---------|-----------|
| `!saldo` | Ver seu saldo e perfil |
| `!diario` | Ganhar recompensa diária |
| `!loja` | Ver loja de itens |
| `!comprar [id]` | Comprar item na loja |
| `!inventario` | Ver seus itens comprados |
| `!economia` | Informações sobre o sistema |

### 🎭 BRINCADEIRAS E DIVERSÃO (Novo!)
| Comando | Descrição |
|---------|-----------|
| `!brincadeiras` | Listar todas as brincadeiras |
| `!cafune [@pessoa]` | Dar um cafuné |
| `!abraco [@pessoa]` | Abraçar alguém |
| `!beijo [@pessoa]` | Dar um beijo |
| `!murro [@pessoa]` | Dar um murro |
| `!chutar [@pessoa]` | Chutar alguém |
| `!socao [@pessoa]` | Dar um socão |
| `!tapa [@pessoa]` | Dar um tapa |
| `!puxarcabelo [@pessoa]` | Puxar cabelo |
| `!amassar [@pessoa]` | Amassar alguém |
| `!pergunta` | Pergunta aleatória |
| `!verdade` | Jogo Verdade ou Desafio |
| `!desafio` | Jogo Verdade ou Desafio |

### 👑 COMANDOS DE ADMIN (Novo!)
| Comando | Descrição |
|---------|-----------|
| `!warn [@pessoa] [motivo]` | Dar aviso a um usuário |
| `!warns [@pessoa]` | Ver avisos de alguém |
| `!limparwarns [@pessoa]` | Limpar todos os avisos |
| `!promover [@pessoa]` | Tornar alguém admin |
| `!rebaixar [@pessoa]` | Remover admin |
| `!adminhelp` | Ajuda de comandos admin |

## 💬 Conversa Natural

Além dos comandos, você pode conversar normalmente com o bot! Ele responderá com a personalidade de Ai Hoshino.

### Exemplos de conversa:
- "Oi!" → Resposta amigável
- "Você é bonita" → Agradecimento encantador
- "Te amo" → Resposta fofa
- "Oshi no Ko" → Resposta sobre o anime
- "Como assim?" → Resposta genérica

## 🎭 Personalidade

O bot foi desenvolvido para refletir características de Ai Hoshino:
- ✨ Carismático e encantador
- 💫 Misterioso e intrigante
- 💕 Amigável e atencioso
- 🎭 Teatral e expressivo
- 🌟 Confiante e brilhante

## 💎 Sistema de Economia

O bot agora possui um completo **sistema de economia com moeda virtual**!

### Como Funciona:
- **Comece com 100 Cristais** ao se registrar
- **Ganhe recompensas diárias** com `!diario` (50-100 Cristais por dia)
- **Compre itens exclusivos** na loja com seus Cristais
- **Coleção pessoal** de itens raros

## 🎭 Sistema de Brincadeiras

O bot possui um sistema completo de **brincadeiras e diversão**!

### Tipos de Brincadeiras:
- **Ações**: `!cafune`, `!abraco`, `!beijo`, `!murro`, etc
- **Jogo Verdade ou Desafio**: `!verdade`, `!desafio`
- **Perguntas Aleatórias**: `!pergunta`
├── admin.js               # Sistema de admin e brincadeiras (NOVO!)
├── package.json           # Dependências
├── .env                   # Variáveis de ambiente
├── usuarios.json          # Dados de usuários (criado automaticamente)
├── warns.json             # Sistema de avisos (criado automaticamente)
├── admins.json            # Lista de admin
Controle completo do servidor com **comandos de admin**!

### Funcionalidades:
- ⚠️ **Sistema de Warns** - 3 avisos e o usuário é removido
- 👥 **Gerenciar Admins** - Promover e rebaixar usuários
- 📋 **Histórico de Avisos** - Rastreie infrações

### Para usar comandos de Admin:
1. Adicione seu número no arquivo `admin.js`
2. Você terá acesso a todos os comandos administrativos


## 📁 Estrutura do Projeto

```
ai hoshino/
├── bot.js                 # Arquivo principal do bot
├── personalidade.js       # Personalidade e respostas
├── economia.js            # Sistema de economia (NOVO!)
├── package.json           # Dependências
├── .env                   # Variáveis de ambiente
├── usuarios.json          # Dados de usuários (criado automaticamente)
├── auth_info_baileys/     # Autenticação (criada automaticamente)
└── README.md              # Este arquivo
```

## 🔧 Personalização

### Adicionar novas respostas em `personalidade.js`:

1. **Respostas especiais:**
```javascript
const respostasEspeciais = {
  'palavra-chave': 'Sua resposta aqui! 💫',
};
```

2. **Novas piadas:**
```javascript
const piadas = [
  "Sua piada aqui! 🤣",
];
```

3. **Novas frases:**
```javascript
const frases = [
  "\"Sua frase aqui.\" - Ai Hoshino ✨",
];
```

## 🛑 Para o bot

Pressione `Ctrl + C` no terminal para parar o bot.

## ⚠️ Avisos Importantes

- **Privacidade**: O bot armazena dados de autenticação localmente em `auth_info_baileys/`
- **Termos de Serviço**: Usar bots pode violar os termos do WhatsApp
- **Uso Responsável**: Use o bot apenas para fins educacionais e divertidos

## 🎬 Sobre "Oshi no Ko"

Oshi no Ko é um mangá/anime que segue a história de ídolos em Tóquio. Ai Hoshino é um personagem central que é uma estrela brilhante no mundo do entretenimento.

## 📝 Notas

- O bot responde melhor em português
- Cada conversa é independente
- O bot não armazena histórico de mensagens

## 🤝 Suporte

Se encontrar problemas:
1. Verifique se o Node.js está instalado corretamente
2. Tente reinstalar as dependências: `npm install`
3. Verifique sua conexão com a internet
4. Tente fazer logout no WhatsApp Computador (Configurações → Computador) e reconecte

---

**Desenvolvido com 💫 por fãs de Oshi no Ko**

Aproveite conversando com Ai Hoshino! ✨

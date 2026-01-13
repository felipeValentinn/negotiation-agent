# AI Negotiation Agent - Supplier Sourcing Challenge

Aplicação de negociação com IA que simula uma marca adquirindo produtos de múltiplos fornecedores usando agentes de IA para negociação automática.

## 📋 Requisitos Atendidos

### ✅ Interface de Usuário
- Interface simples para iniciar o processo de cotação
- **BÔNUS**: Seleção de quantidade personalizada por produto
- **BÔNUS**: Campo de texto livre para instruções ao agente negociador
- Exibição de todas as conversas de negociação (múltiplas etapas)
- Exibição do vencedor escolhido pela IA com raciocínio detalhado

### ✅ Agentes de IA
- **Agente da Marca**: Negocia em nome da marca, conhece avaliações de qualidade
- **Agentes dos Fornecedores**: Cada fornecedor tem seu próprio agente que:
  - Sugere substituições de materiais para reduzir custos
  - Negocia prazos e condições de pagamento
  - Se comunica em inglês com linguagem natural

### ✅ Fornecedores
1. **Supplier 1**: Qualidade média (4.0) / Mais barato / Lento (45 dias) / 33/33/33
2. **Supplier 2**: Alta qualidade (4.7) / Mais caro / Médio (30 dias) / 30/70
3. **Supplier 3**: Qualidade média (4.0) / Caro / Rápido (20 dias) / 30/70

### ✅ Produtos
- 5 produtos do arquivo `products.json`
- Pulse Pro High-Top: 10.000 unidades (padrão)
- Outros produtos: 5.000 unidades cada (padrão)

---

## 🚀 Como Rodar

### 1. Pré-requisitos

- Node.js instalado (v16 ou superior)
- Conta no Groq (gratuita): https://console.groq.com/

### 2. Instalar Dependências
```bash
npm install
```

### 3. Configurar API Key

Crie um arquivo `.env` na raiz do projeto:
```bash
REACT_APP_GROQ_API_KEY=gsk_sua_chave_groq_aqui
```

**Como obter a chave Groq (GRÁTIS):**
1. Acesse: https://console.groq.com/
2. Faça cadastro (pode usar Google)
3. Vá em: https://console.groq.com/keys
4. Clique em "Create API Key"
5. Copie a chave (começa com `gsk_`)
6. Cole no arquivo `.env`

### 4. Executar
```bash
npm start
```

A aplicação abrirá em `http://localhost:3000`

---

## 📁 Estrutura do Projeto
```
negotiation-agent/
├── src/
│   ├── components/
│   │   ├── QuoteForm.js             # Formulário de cotação
│   │   ├── NegotiationView.js       # Visualização de negociações
│   │   ├── WinnerView.js            # Exibição do vencedor
│   │   └── ProgressTracker.js       # Rastreador de progresso
│   ├── services/
│   │   ├── apiService.js            # Chamadas à API Groq
│   │   └── negotiationService.js    # Lógica de negociação
│   ├── config/
│   │   └── suppliers.js             # Configuração dos 3 fornecedores
│   ├── data/
│   │   └── products.json            # Dados dos 5 produtos
│   ├── App.js                       # Componente principal
│   ├── index.js                     # Entry point
│   └── index.css                    # Estilos globais
├── .env                             # ⭐ SUA API KEY AQUI
├── package.json                     # Dependências
└── README.md                        # Este arquivo
```

---

## 🎯 Como Funciona

### Fluxo Completo:

1. **Usuário configura cotação:**
   - Define quantidades (ou usa padrão: 10k + 5k)
   - Adiciona prioridade opcional (ex: "priorize qualidade")
   - Clica em "Start AI Negotiation"

2. **Negociação com cada fornecedor (3 rodadas):**
   - **Rodada 1**: Brand Agent solicita cotação
   - **Rodada 2**: Supplier Agent responde com:
     - Preços por produto
     - Prazo de entrega
     - Condições de pagamento
     - Sugestão de troca de material (para economizar)
   - **Rodada 3**: IA gera resumo da negociação

3. **Decisão Final:**
   - IA analisa todas as negociações
   - Pontuação em 4 categorias:
     - **Preço** (0-10 pts)
     - **Qualidade** (0-10 pts)
     - **Prazo de entrega** (0-10 pts)
     - **Condições de pagamento** (0-10 pts)
   - Aplica pesos baseados na prioridade do usuário
   - Seleciona o fornecedor com maior pontuação
   - Explica o raciocínio detalhadamente

---

## 🧠 Sistema de Pontuação

### Pesos Padrão (sem prioridade):
- **Qualidade**: 1.5x
- **Prazo**: 1.3x
- **Preço**: 1.0x
- **Pagamento**: 0.8x

### Pesos Ajustados (com prioridade):

**Se você escrever "priorize qualidade":**
- Qualidade: 2.0x (peso aumentado)
- Preço: 0.9x

**Se você escrever "preciso rápido":**
- Prazo: 2.0x (peso aumentado)
- Preço: 0.9x

**Se você escrever "menor preço":**
- Preço: 2.0x (peso aumentado)
- Qualidade: 0.9x

---

## 🛠️ Tecnologias

- **React 18** - Framework frontend
- **Tailwind CSS 3** - Estilização
- **Lucide React** - Ícones
- **Groq API** - IA (Llama 3.1 8B Instant)
- **100% Grátis** - Sem custos!

---

## 🎨 Características Especiais

### ✨ Negociações Realistas
- Linguagem natural em inglês (B2B)
- Sugestões contextuais de materiais dos produtos reais
- Negociações baseadas nos perfis reais dos fornecedores

### 🎯 Decisão Transparente  
- Explicação clara do porquê cada fornecedor ganhou/perdeu
- Scores quantitativos (0-40 pontos total)
- Trade-offs explícitos (ex: "preço mais baixo vs qualidade superior")

### 📊 Resumo Automático
- Ao final de cada negociação, IA gera resumo destacado
- Facilita comparação entre fornecedores
- Mostra informações-chave rapidamente

### 🔄 Validação Inteligente
- Sistema verifica se o vencedor tem realmente a maior pontuação
- Corrige automaticamente se IA escolher errado
- Logs no console mostram o processo de decisão

---

## ⚙️ Configurações Importantes

### Delays entre chamadas (evitar rate limit):
- **5 segundos**: Entre rodadas do mesmo fornecedor
- **20 segundos**: Entre fornecedores diferentes
- **Tempo total**: ~2-3 minutos para negociação completa

### Limite de tokens:
- **400 tokens** por resposta
- Economiza uso da API
- Respostas concisas mas completas

### Modelo de IA:
- **llama-3.1-8b-instant** (Groq)
- Rápido e eficiente
- Limites generosos no tier gratuito

---

## 🆘 Solução de Problemas

### Erro: "API Key não encontrada"
```bash
# Verifique se o arquivo .env existe na raiz do projeto
# Verifique se a variável está correta:
REACT_APP_GROQ_API_KEY=gsk_...

# Reinicie o servidor:
# Ctrl+C para parar
npm start
```

### Erro: "Rate limit exceeded"
```bash
# Aguarde 1 minuto e tente novamente
# OU faça upgrade gratuito no Groq:
# https://console.groq.com/settings/billing
```

### Erro: Tailwind CSS
```bash
npm uninstall tailwindcss postcss autoprefixer
npm install -D tailwindcss@3.4.1 postcss@8.4.35 autoprefixer@10.4.17
npx tailwindcss init -p
npm start
```

### Porta 3000 em uso
```bash
# Windows
npx kill-port 3000

# Mac/Linux  
lsof -ti:3000 | xargs kill
```

---

## 📊 Exemplo de Uso

### Cenário 1: Sem prioridade
```
Quantidades: Padrão (10k + 5k)
Nota: (vazio)
Resultado: Supplier 2 vence (melhor balanço qualidade + prazo)
```

### Cenário 2: Prioridade em qualidade
```
Quantidades: Padrão
Nota: "Produto premium, qualidade é prioridade"
Resultado: Supplier 2 vence (qualidade 4.7)
```

### Cenário 3: Prioridade em velocidade
```
Quantidades: Padrão
Nota: "Preciso o mais rápido possível"
Resultado: Supplier 3 vence (20 dias)
```

### Cenário 4: Prioridade em preço
```
Quantidades: Padrão
Nota: "Orçamento apertado, menor custo"
Resultado: Supplier 1 vence (mais barato)
```

---

## 🎯 Validação do Desafio

| Requisito | Status | Implementação |
|-----------|--------|---------------|
| Agentes IA conduzem negociações | ✅ | `negotiationService.js` |
| Brand Agent conhece qualidade | ✅ | Incluído nos prompts |
| Supplier sugere materiais | ✅ | Rodada 2 de negociação |
| Comunicação em inglês | ✅ | Todos os prompts em inglês |
| 10k + 5k quantidades | ✅ | Configurado em `App.js` |
| 3 fornecedores (specs corretas) | ✅ | `suppliers.js` |
| UI iniciar cotação | ✅ | `QuoteForm.js` |
| UI mostrar conversas | ✅ | `NegotiationView.js` |
| UI mostrar vencedor + raciocínio | ✅ | `WinnerView.js` |
| BÔNUS: Qtd personalizável | ✅ | Inputs numéricos |
| BÔNUS: Nota texto livre | ✅ | Textarea para prioridades |

---

## 📝 Notas Técnicas

- Negociações são processadas sequencialmente (um fornecedor por vez)
- Delays são necessários para respeitar rate limits da API gratuita
- Sistema valida automaticamente se o vencedor tem a maior pontuação
- Fallback inteligente caso a IA tenha erro de análise
- Todos os dados são processados em memória (sem banco de dados)

---

## 📧 Suporte

Este projeto foi desenvolvido como resposta ao desafio de programação AI Negotiation Agent.

**Tecnologias utilizadas:**
- React 18.2.0
- Groq API (Llama 3.1 8B Instant)
- Tailwind CSS 3.4.1
- Lucide React 0.263.1

---

## 🎉 Pronto para usar!

Siga os passos de instalação e comece a negociar com IA! 🚀
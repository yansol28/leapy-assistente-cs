# Assistente de Suporte CS Leapy

O **Assistente de Suporte CS Leapy** é uma ferramenta de consulta interna projetada para auxiliar o time de Customer Success (CS) da Leapy. A aplicação permite que os colaboradores façam perguntas sobre processos internos e recebam respostas precisas baseadas em uma base de conhecimento fixa, composta por documentos fictícios em Markdown.

## 🚀 Como Executar

A aplicação é um projeto frontend puro (JavaScript, HTML e CSS) e não requer um servidor backend para funcionar.

**Pré-requisitos:**

- Um navegador web moderno (Chrome, Firefox, Edge, Safari).

- Uma chave de API válida do Google Gemini.

**Passos para rodar localmente:**

1. Clone este repositório para a sua máquina.

1. Sirva os arquivos localmente usando um servidor HTTP simples (como o Live Server no VS Code, ou o comando `python3 -m http.server` na raiz do projeto ). *O projeto não funcionará se aberto diretamente via protocolo **`file://`** devido a restrições de CORS nos navegadores ao fazer requisições **`fetch`**.*

1. Abra a URL fornecida pelo servidor local no seu navegador.

## 📖 Como Usar

1. **Configuração Inicial**: Na tela inicial, insira sua chave da API do Gemini no campo de segurança e clique no ícone de "olho" para revelá-la ou ocultá-la.

1. **Pergunta**: Digite sua dúvida no campo de texto (ex: *"Quantos dias um aprendiz pode faltar por atestado médico?"*) e clique em "Enviar".

1. **Resposta**: O sistema realizará uma busca nos documentos, processará a pergunta com a IA e exibirá o resultado. A resposta incluirá o texto explicativo, a justificativa do raciocínio da IA e a citação exata da fonte (nome do arquivo `.md`) de onde a informação foi extraída.

## 🏗️ Arquitetura e Decisões Técnicas

O projeto foi construído como um MVP (Produto Viável Mínimo) com foco em simplicidade e velocidade de entrega. As seguintes decisões arquiteturais foram tomadas:

- **Zero Dependências**: A aplicação é escrita inteiramente em JavaScript puro (Vanilla JS). Não há uso de frameworks frontend (React, Vue) ou bibliotecas de busca (Lunr.js).

- **Sem Backend**: Toda a lógica de busca, parsing e chamada de API ocorre no lado do cliente (navegador).

- **Base de Conhecimento Fixa**: Os documentos são carregados via `fetch` no carregamento da página e armazenados na memória do navegador.

- **RAG (Retrieval-Augmented Generation)**: Antes de enviar a pergunta para a IA, o sistema realiza uma busca local por palavra-chave nos documentos carregados. Um algoritmo de pontuação (TF-IDF simplificado com stemming básico) identifica os documentos mais relevantes. Apenas o contexto destes documentos (no máximo 2) é enviado para a API do Gemini, economizando tokens e reduzindo alucinações.

- **API do Gemini**: A integração utiliza o modelo `gemini-3.1-flash-lite` configurado em **JSON Mode**. O prompt instrui a IA a responder estritamente com base no contexto fornecido e a retornar um JSON estruturado contendo o texto, as fontes e o raciocínio.

## 🗂️ Estrutura do Projeto

```
.
├── css/
│   └── style.css           # Estilização e responsividade
├── docs/                   # Base de conhecimento (documentos oficiais)
│   ├── avaliacoes-performance.md
│   ├── faturamento-cobranca.md
│   ├── politica-faltas.md
│   ├── processo-efetivacao.md
│   └── trilhas-aprendizagem.md
├── js/
│   ├── api.js              # Integração com a API do Gemini
│   ├── busca.js            # Lógica de tokenização, pontuação e busca RAG
│   ├── foco-teclado.js     # Melhorias de acessibilidade (focus visible)
│   └── main.js             # Orquestração do DOM e fluxo principal
├── tests/                  # Suíte de testes automatizados
│   ├── run-tests.js        # Script de execução
│   ├── fixtures.js         # Dados mockados dos documentos
│   ├── test-framework.js   # Mini framework de testes (JS puro)
│   └── ...                 # Arquivos de testes específicos
├── index.html              # Ponto de entrada da aplicação
├── README.md
└── ESTRATEGIA_DE_TESTES.md # Documentação sobre os testes
```

## ✅ Testes Automatizados

O projeto possui uma suíte de testes automatizados escrita em JavaScript puro, sem dependências externas (como Jest). Os testes garantem que a lógica de busca, a integração com a API (simulada via mocks) e o fluxo completo de perguntas funcionem corretamente.

Para executar a suíte completa, certifique-se de ter o Node.js instalado e execute na raiz do projeto:

```bash
node tests/run-tests.js
```

## 📜 Licença

Este projeto é de uso interno da Leapy.


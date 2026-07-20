# Quickstart & Validation Guide: Assistente de Suporte CS Leapy

## Pré-requisitos
- Navegador moderno com suporte a ES6+.
- Acesso à API do Gemini.
- Servidor local (Live Server ou similar) rodando na raiz do projeto.

## Cenários de Validação

### 1. Carregamento da Aplicação
- **Ação**: Abrir o `index.html` no navegador.
- **Resultado Esperado**: O sistema deve buscar os 5 arquivos markdown da pasta `docs/` e exibir uma mensagem de pronta para uso.

### 2. Consulta de Informação Presente
- **Ação**: Inserir chave de API, digitar pergunta sobre política de faltas e enviar.
- **Resultado Esperado**: Feedback visual de carregamento deve ser exibido. O sistema deve retornar uma resposta citando `politica-faltas.md` no bloco de fonte destacado.

### 3. Consulta de Informação Ausente
- **Ação**: Digitar uma pergunta sobre um tema não relacionado aos documentos.
- **Resultado Esperado**: Feedback visual de carregamento. Sistema deve informar que a resposta não foi encontrada na base de conhecimento.

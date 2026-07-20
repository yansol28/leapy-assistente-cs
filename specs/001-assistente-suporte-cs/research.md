# Research Findings: Assistente de Suporte CS Leapy

## Resumo das Decisões Técnicas

- **Busca por palavra-chave**: Implementar tokenização da pergunta do usuário, comparação com o conteúdo de cada documento carregado (`docs/`), pontuação baseada em número de ocorrências, ordenação por relevância e retorno dos **no máximo 2 documentos com maior pontuação** (com score > 0). Caso contrário, informar a IA sobre a falta de contexto.
- **Integração Gemini**: Utilização de `fetch` para chamar a API REST do modelo `gemini-3.1-flash-lite`, enviando o contexto relevante obtido na busca. A chamada será configurada em **JSON Mode** (`responseMimeType: "application/json"`) com um schema JSON rígido mapeado ao modelo `Resposta` (com os campos `texto`, `fontes` e `raciocinio`).
- **Prompt da IA**: Instruções explícitas: responder apenas com base no contexto fornecido, não inventar informações, citar o nome do arquivo de origem de cada afirmação, e informar quando a resposta não estiver disponível.
- **Feedback Visual**: Implementação de estados de carregamento (loading state) no DOM para todas as operações assíncronas (fetch de documentos e chamada à IA).

## Rationale

- **Simplicidade**: A estrutura de arquivos definida (sem pasta src/) e a lógica de busca local atendem à restrição de "sem frameworks nem build step" da constituição.
- **Segurança**: Input de chave de API em campo `type="password"` minimiza riscos de exposição visual.

## Alternatives Considered

- **Bibliotecas de busca (Lunr.js, etc.)**: Rejeitado para manter o projeto leve e sem dependências externas.
- **Backend Node.js**: Rejeitado por estar fora do escopo.

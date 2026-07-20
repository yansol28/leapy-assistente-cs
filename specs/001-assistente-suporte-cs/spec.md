# Feature Specification: Assistente de Suporte CS Leapy

**Feature Branch**: `001-assistente-suporte-cs`

**Created**: 2026-07-19

**Status**: Draft

**Input**: User description: "Quero construir o Assistente de Suporte CS Leapy: uma ferramenta que responde perguntas do time de CS consultando uma base de conhecimento fixa de 5 documentos markdown (processo de efetivação, política de faltas, trilhas de aprendizagem, faturamento e cobrança, avaliações de performance). Fluxo esperado: 1. Ao carregar a página, o sistema busca os 5 documentos markdown da pasta docs/ via fetch e mantém o conteúdo em memória 2. Usuário digita uma pergunta em um campo de texto (ex: 'Quantos dias um aprendiz pode faltar por atestado médico?') 3. Ao enviar, o sistema faz uma busca por palavra-chave nos documentos carregados, identificando quais têm maior relevância para a pergunta 4. O sistema envia à IA a pergunta do usuário junto com o conteúdo dos documentos mais relevantes encontrados na busca (não todos os 5 documentos, apenas os relevantes) 5. A IA responde a pergunta, citando explicitamente de qual documento (pelo nome do arquivo) tirou cada informação, e explica brevemente seu raciocínio 6. A resposta é exibida na tela de forma clara, com a citação da fonte visualmente destacada (ex: em um bloco separado do restante da resposta) Critério de aceite: para perguntas cuja resposta exista claramente em algum dos documentos, o sistema deve citar corretamente o documento de origem. Para perguntas sem resposta nos documentos, o sistema deve indicar isso claramente, sem inventar uma resposta. Fora de escopo: histórico de conversas, múltiplas perguntas em sequência com contexto anterior, upload de novos documentos pela interface, login."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Consultar Base de Conhecimento (Priority: P1)

Como um membro do time de CS, quero fazer uma pergunta sobre processos internos e receber uma resposta baseada nos documentos oficiais, para que eu possa esclarecer dúvidas rapidamente.

**Why this priority**: É a funcionalidade central do assistente, entregando o valor principal.

**Independent Test**: Carregar a página, digitar uma pergunta cuja resposta está nos documentos e verificar se a resposta é exibida corretamente com a citação da fonte.

**Acceptance Scenarios**:

1. **Given** que a página foi carregada e os documentos foram carregados em memória, **When** o usuário digita uma pergunta sobre a política de faltas e envia, **Then** o sistema exibe uma resposta precisa e cita o arquivo 'politica-faltas.md'.
2. **Given** que a página foi carregada e os documentos foram carregados em memória, **When** o usuário digita uma pergunta que não está contemplada em nenhum dos documentos, **Then** o sistema exibe uma mensagem informando que não encontrou informações relevantes.

---

### Edge Cases

- O que acontece se a IA não encontrar informações nos documentos fornecidos? O sistema deve indicar que não encontrou a resposta.
- O que acontece se os documentos demorarem a carregar? Deve ser exibido um feedback visual de carregamento.
- Como lidar com perguntas ambíguas? A IA deve priorizar documentos com maior relevância baseada na busca por palavra-chave.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema deve buscar os 5 documentos Markdown da pasta `docs/` ao carregar a página.
- **FR-002**: O sistema deve manter o conteúdo dos documentos em memória para busca.
- **FR-003**: O sistema deve possuir um campo de texto para a entrada da pergunta do usuário.
- **FR-004**: O sistema deve realizar uma busca por palavra-chave nos documentos carregados antes de enviar para a IA.
- **FR-005**: O sistema deve enviar à IA a pergunta e o conteúdo apenas dos documentos mais relevantes.
- **FR-006**: A resposta da IA deve citar explicitamente o(s) documento(s) de origem.
- **FR-007**: O sistema deve exibir a resposta com a citação da fonte em um bloco visualmente destacado.
- **FR-008**: O sistema deve exibir feedback visual de carregamento durante a consulta à IA.
- **FR-009**: O sistema deve ser acessível, garantindo contraste de cores e navegabilidade por teclado.

### Key Entities *(include if feature involves data)*

- **Documento**: Representa um arquivo markdown (nome do arquivo e conteúdo).
- **Pergunta**: Representa a entrada de texto do usuário.
- **Resposta**: Representa a saída da IA (texto da resposta e fonte/documento).

## Clarifications

### Session 2026-07-19
- Q: Remover limites de tempo específicos de SC-001 e SC-003. → A: SC-001 e SC-003 foram atualizados para focar na exibição de feedback visual de carregamento, removendo limites de tempo baseados em segundos/milissegundos.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: O sistema deve exibir feedback visual de carregamento sempre que estiver buscando documentos ou aguardando resposta da IA, sem período de tempo indefinido sem indicação visual para o usuário.
- **SC-002**: 100% das respostas devem conter a citação correta do documento fonte, quando a informação estiver presente nos documentos.
- **SC-004**: O sistema deve atender aos critérios de contraste de cores (mínimo AA) e ser totalmente navegável via teclado.

## Assumptions

- Os arquivos markdown seguem um formato consistente que facilita a extração de informações.
- A API do Gemini está acessível e disponível para o tempo de resposta esperado.
- Não há necessidade de persistência de histórico de conversas entre sessões.

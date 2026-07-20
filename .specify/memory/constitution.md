<!--
Sync Impact Report:
- Version change: Initial (1.0.0)
- Added principles: 4 (Acessibilidade, Segurança, Desempenho, Transparência)
- Removed sections: 1 (unused principle slot)
- Templates requiring updates: ⚠ pending (plan-template.md, spec-template.md, tasks-template.md)
-->

# Assistente de Suporte CS Leapy Constitution

## Core Principles

### I. Acessibilidade
Contraste de cores adequado (mínimo AA), labels associados a inputs, elementos navegáveis por teclado.

### II. Segurança
Nunca commitar chaves de API no código; chave de API inserida pelo próprio usuário em campo type="password", sem persistência em storage.

### III. Desempenho
Toda chamada à IA deve ter feedback visual de carregamento; a busca por palavra-chave nos documentos deve ocorrer no client-side, antes da chamada à IA, para reduzir o volume de texto enviado no prompt.

### IV. Transparência
Toda resposta do assistente DEVE citar explicitamente de qual(is) documento(s) a informação foi extraída, e DEVE explicar brevemente o raciocínio usado.

## Stack Tecnológica e Restrições
Frontend: HTML + CSS + JavaScript puro, sem frameworks nem build step.
IA: API do Gemini (gemini-3.1-flash-lite).
Busca: keyword local.
Documentos: arquivos markdown estáticos.
Sem backend/DB/persistência.

## Processo de Trabalho
Commit a cada fatia.
Testar manualmente antes de passar para a próxima.
Revisão de código própria.

## Governance
Esta constituição superseda todas as práticas anteriores. Alterações exigem documentação e revisão.

**Version**: 1.0.0 | **Ratified**: 2026-07-19 | **Last Amended**: 2026-07-19

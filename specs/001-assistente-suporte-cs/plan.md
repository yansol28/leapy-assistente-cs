# Implementation Plan: Assistente de Suporte CS Leapy

**Branch**: `001-assistente-suporte-cs` | **Date**: 2026-07-19 | **Spec**: specs/001-assistente-suporte-cs/spec.md

**Input**: Feature specification from `specs/001-assistente-suporte-cs/spec.md`

## Summary

O "Assistente de Suporte CS Leapy" é uma ferramenta frontend (HTML/CSS/JS puro) que consulta documentos Markdown locais para responder perguntas do time de CS, utilizando a API do Gemini. A solução envolve carregar documentos em memória, realizar busca por palavra-chave client-side limitando o retorno aos **no máximo 2 documentos com maior pontuação** (score > 0), e enviar esse contexto relevante formatado para o modelo de linguagem utilizando **JSON Mode** para obter respostas perfeitamente estruturadas e com fontes citadas de forma transparente.

## Technical Context

**Language/Version**: JavaScript (ES6+), HTML5, CSS3

**Primary Dependencies**: Gemini API (via fetch em JSON Mode: `responseMimeType: "application/json"`)

**API Response Schema**: Correspondente ao modelo `Resposta` do data-model (campos: `texto`, `fontes` como array, `raciocinio`)

**Search Constraints**: Máximo de 2 documentos de maior relevância local baseados em ocorrência de palavras-chave

**Storage**: In-memory (após fetch inicial dos arquivos em docs/)

**Testing**: Testes manuais (conforme definido na constituição)

**Target Platform**: Navegador (client-side)

**Project Type**: Web Application (Single Page)

**Performance Goals**: Feedback visual imediato, busca eficiente

**Constraints**: Sem backend/DB, sem persistência, segurança de chave de API

**Scale/Scope**: 5 documentos, uso interno

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Acessibilidade: Conforme I. Acessibilidade.
- Segurança: Conforme II. Segurança (input type="password", sem persistência).
- Desempenho: Conforme III. Desempenho (feedback de carregamento, busca client-side por palavra-chave).
- Transparência: Conforme IV. Transparência (citação explícita de fonte e raciocínio).

## Project Structure

### Documentation (this feature)

```text
specs/001-assistente-suporte-cs/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
└── tasks.md
```

### Source Code (repository root)

```text
index.html
css/style.css
js/main.js
js/busca.js
js/api.js
docs/ (markdown documents exist here)
```

**Structure Decision**: Aplicação Web com arquivos na raiz, referenciando documentos em `docs/` conforme solicitado.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

N/A - Sem violações identificadas.

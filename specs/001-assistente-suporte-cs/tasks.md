# Tasks: Assistente de Suporte CS Leapy

**Input**: Design documents from `/specs/001-assistente-suporte-cs/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, quickstart.md

**Tests**: Testes manuais conforme a constituição (Processo de Trabalho: Testar manualmente antes de passar para a próxima).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- Paths are relative to the repository root:
  - `index.html`
  - `css/style.css`
  - `js/main.js`
  - `js/busca.js`
  - `js/api.js`
  - `docs/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create HTML boilerplate structure in `index.html`
- [X] T002 Initialize stylesheet and core theme variables in `css/style.css`
- [X] T003 [P] Add the list of 5 markdown documents to fetch in `js/main.js`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Implement API key input container with password visibility mask in `index.html`
- [X] T005 Create async markdown file loading helper to fetch files from `docs/` in `js/main.js`
- [X] T006 [P] Setup base REST fetch client and error handlers in `js/api.js`
- [X] T007 [P] Create styles for loaders, loading indicators, and API key input in `css/style.css`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Consultar Base de Conhecimento (Priority: P1) 🎯 MVP

**Goal**: Carregar os 5 documentos markdown locais em memória, permitir que o usuário digite uma pergunta, realizar busca local por palavras-chave relevantes, enviar a pergunta junto com o contexto relevante para a API do Gemini, e exibir a resposta de forma estruturada destacando as fontes de informação e o raciocínio.

**Independent Test**: Abrir a aplicação, inserir a chave de API do Gemini no input, digitar a pergunta "Quantos dias um aprendiz pode faltar por atestado médico?", enviar e verificar se o indicador visual de carregamento é exibido. A resposta gerada deve citar corretamente o arquivo `politica-faltas.md` no bloco destacado. Em seguida, digitar uma pergunta não contemplada e verificar se o sistema indica que não encontrou informações relevantes.

### Implementation for User Story 1

- [X] T008 [P] [US1] Create keyword tokenization, occurrence scoring, and ranking logic returning a maximum of 2 highest-scored documents in `js/busca.js`
- [X] T009 [P] [US1] Implement Gemini REST call in JSON Mode (`responseMimeType: "application/json"`) with a schema matching the `Resposta` model (fields: `texto`, `fontes`, `raciocinio`) in `js/api.js`
- [X] T010 [US1] Create question form, input textarea, and result output containers in `index.html`
- [X] T011 [US1] Bind keyword search and API execution on form submit with loading state triggers in `js/main.js`
- [X] T012 [US1] Implement result formatting and visual highlighted box rendering for citations and sources in `js/main.js`
- [X] T013 [US1] Add accessibility features including contrast minimum AA and keyboard focus management in `index.html`

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T014 [P] Validate contrast ratios and font sizing for AA compliance in `css/style.css`
- [X] T015 [P] Verify full application keyboard navigation (tab index) in `index.html`
- [X] T016 Verify success scenarios and edge cases from `specs/001-assistente-suporte-cs/quickstart.md`
- [X] T017 [P] Update project instructions and developer guide in `specs/001-assistente-suporte-cs/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories

### Within Each User Story

- Keyword search (`js/busca.js`) and API fetch (`js/api.js`) must be implemented before binding them together in `js/main.js`
- UI elements must be defined in `index.html` before rendering API results or setting up keyboard focus transitions in `js/main.js`
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel (T003)
- All Foundational tasks marked [P] can run in parallel within Phase 2 (T006, T007)
- Models/Core Logic within a story marked [P] can run in parallel (T008, T009)
- All Polish tasks marked [P] can run in parallel (T014, T015, T017)

---

## Parallel Example: User Story 1

```bash
# Implement search logic and API logic in parallel
Task: "Create keyword tokenization, occurrence scoring, and ranking logic in js/busca.js"
Task: "Implement Gemini REST call with system instruction prompt forcing citation and reasoning in js/api.js"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently (using scenarios in `quickstart.md`)
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Perform Polish phase to ensure AA accessibility, correct contrast, and robust keyboard navigation.

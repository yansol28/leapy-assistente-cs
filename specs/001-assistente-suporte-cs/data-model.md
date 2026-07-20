# Data Model: Assistente de Suporte CS Leapy

## Entidades Principais

### Documento
Representa um arquivo markdown carregado.
- `nome`: string (identificador do arquivo, ex: "politica-faltas.md")
- `conteudo`: string (texto completo do documento)

### Pergunta
Entrada do usuário.
- `texto`: string

### Resposta
Saída da IA.
- `texto`: string (conteúdo da resposta)
- `fontes`: array de string (nomes dos documentos utilizados)
- `raciocinio`: string (breve explicação do raciocínio da IA)

/**
 * fixtures.js
 * Dados de teste baseados nos documentos reais do projeto.
 * Esses fixtures simulam o objeto `loadedDocs` que o main.js carrega via fetch.
 */

const FIXTURES = {
  loadedDocs: {
    'avaliacoes-performance.md': `# Avaliações de Performance

## Periodicidade

As avaliações de performance dos aprendizes são realizadas a cada dois meses,
durante todo o contrato de aprendizagem.

## Critérios avaliados

Os principais critérios considerados nas avaliações são:

- Frequência e pontualidade;
- Engajamento nas trilhas de aprendizagem;
- Comportamento no ambiente de trabalho;
- Progressão técnica e desenvolvimento das competências.

## Consequências progressivas

Caso o aprendiz receba avaliações abaixo da média, as seguintes ações são tomadas:

- 1 avaliação abaixo da média: orientação informal do time de CS.
- 2 avaliações consecutivas abaixo da média: convocação formal da empresa parceira.
- 3 avaliações consecutivas abaixo da média: revisão de contrato.

## Prazo para correção

Após a divulgação do resultado, o aprendiz e a empresa parceira têm até 5 dias úteis
para solicitar correção caso haja divergência nos dados apresentados.

## Observações

O time de CS deve verificar eventuais discrepâncias entre os dados do sistema e
o registro real do aprendiz. O aprendiz sempre deve ter acesso ao resultado da
sua avaliação pela plataforma.
`,

    'faturamento-cobranca.md': `# Faturamento e Cobrança

## Mensalidade

O valor da mensalidade é definido por aprendiz e varia conforme o plano
contratado pela empresa parceira.

## Início da cobrança

A cobrança começa pela data de admissão do aprendiz, e não pela data de cadastro
na plataforma.

## Segunda via e nota fiscal

Para emissão de segunda via de boleto ou nota fiscal, o time de CS deve encaminhar
a solicitação ao canal #financeiro-empresas no Slack.

## Encerramento proporcional

No caso de desligamento do aprendiz, a cobrança é encerrada de forma proporcional
aos dias efetivamente trabalhados.

## Pontos de atenção

- Nunca prometer desconto sem consultar o time financeiro.
- Divergências de valores devem ser resolvidas formalmente, nunca por acordo verbal.
`,

    'politica-faltas.md': `# Política de Faltas e Justificativas

## Faltas justificadas

São consideradas faltas justificadas, sem impacto na avaliação de
performance do aprendiz:

- Atestados médicos (até 15 dias corridos por ocorrência);
- Comparecimento a provas ou atividades obrigatórias da instituição de
  ensino, mediante declaração da escola/curso;
- Falecimento de familiar de primeiro grau (até 2 dias úteis);
- Convocações legais (júri, eleição, serviço militar).

## Como registrar uma falta justificada

O aprendiz ou a empresa parceira deve anexar o comprovante na aba
"Frequência" do painel da Leapy, em até 5 dias úteis após a ausência.
Faltas registradas fora desse prazo entram em análise manual do time de
CS.

## Faltas não justificadas

Faltas sem comprovante impactam diretamente o indicador de frequência
do aprendiz, visível tanto para a empresa parceira quanto no relatório
mensal da Leapy. A partir de 3 faltas não justificadas em um mesmo mês,
o sistema gera um alerta automático para o time de CS revisar o caso
com a empresa.

## Consequências de frequência baixa

- Frequência abaixo de 75% no mês: alerta automático para o time de CS.
- Frequência abaixo de 75% por 2 meses consecutivos: elegível para
  revisão de contrato, conforme previsto na legislação de aprendizagem.

## Pontos de atenção para o time de CS

- Sempre verificar se o comprovante anexado corresponde ao tipo de
  falta declarado antes de aprovar a justificativa.
- Casos de faltas recorrentes por motivo de saúde devem ser
  encaminhados ao time de suporte psicossocial da Leapy, não tratados
  apenas como uma questão de frequência.
`,

    'processo-efetivacao.md': `# Processo de Efetivação do Aprendiz

## O que é

A efetivação é a contratação do aprendiz pelo quadro efetivo da empresa
parceira ao final (ou durante) o contrato de aprendizagem, encerrando o
vínculo de aprendizagem e iniciando um vínculo CLT tradicional.

## Quando pode acontecer

A efetivação pode ocorrer a qualquer momento durante o contrato de
aprendizagem, desde que:

- O aprendiz tenha completado ao menos 6 meses de contrato ativo;
- A empresa parceira tenha uma vaga formal disponível compatível com o
  perfil do aprendiz;
- Não haja pendências de performance registradas nos últimos 2 ciclos
  de avaliação na plataforma Leapy.

## Como solicitar

1. A empresa parceira abre uma solicitação de efetivação diretamente
   no painel administrativo da Leapy, na aba "Meus Aprendizes".
2. O time de CS da Leapy é notificado automaticamente e valida se o
   aprendiz atende aos critérios mínimos.
3. Após validação, a Leapy emite o termo de rescisão do contrato de
   aprendizagem e orienta a empresa sobre a documentação de admissão
   CLT.

## Prazo médio de processamento

O processo de validação e emissão de documentos leva, em média, 5 dias
úteis a partir da abertura da solicitação.

## Pontos de atenção para o time de CS

- Se o aprendiz tiver menos de 6 meses de contrato, a efetivação
  antecipada só é permitida mediante justificativa formal da empresa e
  aprovação do time jurídico da Leapy.
- Efetivações fora do prazo mínimo devem ser sinalizadas como exceção
  no sistema, usando a tag \`efetivacao-excecao\`.
`,

    'trilhas-aprendizagem.md': `# Trilhas de Aprendizagem

## Conceito

As trilhas de aprendizagem são os caminhos formativos disponíveis para
o aprendiz dentro da plataforma Leapy. Cada trilha corresponde a uma
área de atuação profissional.

## Áreas disponíveis

- Desenvolvimento de software;
- Análise de dados;
- Design;
- Marketing digital;
- Administração.

## Fluxo de acesso

O aprendiz acessa suas trilhas após o login na plataforma. Os módulos
são liberados progressivamente conforme o aprendizado avança.

## Carga horária

A carga horária semanal recomendada varia entre 4 e 8 horas, conforme
o plano contratado pela empresa parceira.

## Problemas comuns

- Convite não recebido: verificar se o e-mail cadastrado está correto.
- Trilha não atribuída: contactar o time de CS com a documentação da empresa.
- Módulo travado: aguardar a conclusão do módulo anterior antes de
  tentar avançar.

## Observações

- A troca de área de trilha deve ser formalizada pela empresa parceira.
- Dúvidas pedagógicas devem ser direcionadas ao coordenador de trilha.
`
  },

  // Perguntas de teste com respostas esperadas e documentos esperados
  perguntas: {
    faltas: {
      pergunta: 'Quantos dias um aprendiz pode faltar por atestado médico?',
      docEsperado: 'politica-faltas.md',
      infoEsperada: '15 dias corridos',
    },
    faltasNaoJustificadas: {
      pergunta: 'O que acontece com 3 faltas não justificadas no mês?',
      docEsperado: 'politica-faltas.md',
      infoEsperada: 'alerta automático',
    },
    efetivacao: {
      pergunta: 'Qual o tempo mínimo de contrato para efetivação?',
      docEsperado: 'processo-efetivacao.md',
      infoEsperada: '6 meses',
    },
    efetivacaoPasso: {
      pergunta: 'Como a empresa solicita a efetivação do aprendiz?',
      docEsperado: 'processo-efetivacao.md',
      infoEsperada: 'painel administrativo',
    },
    avaliacao: {
      pergunta: 'Quantas avaliações abaixo da média resultam em revisão de contrato?',
      docEsperado: 'avaliacoes-performance.md',
      infoEsperada: '3 avaliações',
    },
    foraDoEscopo: {
      pergunta: 'Qual a cor do uniforme da empresa?',
      docEsperado: null,
      infoEsperada: null,
    },
  },

  // Documentos mínimos para testar lógica isolada
  docsMinimos: {
    'doc-a.md': 'Este documento fala sobre faltas e ausências dos aprendizes.',
    'doc-b.md': 'Este documento trata de cobranças e faturamento mensal.',
    'doc-c.md': 'Documento sobre efetivação e contratação de aprendizes.',
  },
};

// Exporta para Node.js e para browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FIXTURES;
}

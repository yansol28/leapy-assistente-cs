const docFiles = [
    'avaliacoes-performance.md',
    'faturamento-cobranca.md',
    'politica-faltas.md',
    'processo-efetivacao.md',
    'trilhas-aprendizagem.md'
];

let loadedDocs = {};

async function loadDocuments() {
    const loadingIndicator = document.getElementById('loading-indicator');
    loadingIndicator.style.display = 'block';

    try {
        for (const file of docFiles) {
            const response = await fetch(`docs/${file}`);
            if (!response.ok) throw new Error(`Falha ao carregar ${file}`);
            loadedDocs[file] = await response.text();
        }
        construirIndiceFrequencia(loadedDocs);
        console.log('Índice de frequência construído.');
        
        console.log('Documentos carregados:', Object.keys(loadedDocs));
    } catch (error) {
        console.error('Erro ao carregar documentos:', error);
    } finally {
        loadingIndicator.style.display = 'none';
    }
}

document.addEventListener('DOMContentLoaded', loadDocuments);

// Ícones de olho (mostrar/ocultar), como SVG inline — sem dependências externas
const ICONE_MOSTRAR = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
const ICONE_OCULTAR = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

// Alterna a visibilidade da chave de API entre oculta (password) e visível (text)
document.getElementById('toggle-visibility').innerHTML = ICONE_MOSTRAR;
document.getElementById('toggle-visibility').addEventListener('click', () => {
    const campo = document.getElementById('api-key');
    const botao = document.getElementById('toggle-visibility');
    if (campo.type === 'password') {
        campo.type = 'text';
        botao.innerHTML = ICONE_OCULTAR;
        botao.setAttribute('aria-label', 'Ocultar chave de API');
    } else {
        campo.type = 'password';
        botao.innerHTML = ICONE_MOSTRAR;
        botao.setAttribute('aria-label', 'Mostrar chave de API');
    }
});

document.getElementById('question-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const apiKey = document.getElementById('api-key').value;
    const question = document.getElementById('question').value;
    const resultContainer = document.getElementById('result-container');
    const loadingIndicator = document.getElementById('loading-indicator');

    if (!apiKey) {
        alert('Por favor, insira a chave da API Gemini.');
        return;
    }

    loadingIndicator.style.display = 'block';
    resultContainer.innerHTML = '';

    try {
        const relevantDocs = findRelevantDocs(loadedDocs, question);
        const context = relevantDocs.map(doc => `Fonte: ${doc.name}\nConteúdo: ${doc.content}`).join('\n\n');
        
        if (relevantDocs.length === 0) {
            resultContainer.innerHTML = `
                <div class="result-box">
                    <p>Não encontrei informações relevantes nos documentos disponíveis para responder essa pergunta.</p>
                </div>
            `;
            loadingIndicator.style.display = 'none';
            return;
        }

        const response = await callGemini(question, context, apiKey);
        const data = JSON.parse(response.candidates[0].content.parts[0].text);

        resultContainer.innerHTML = `
            <div class="result-box">
                <p>${data.texto}</p>
                <div class="source-box">
                    <strong>Fontes:</strong> ${data.fontes.join(', ')}
                    <br><strong>Raciocínio:</strong> ${data.raciocinio}
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Erro:', error);
        resultContainer.innerHTML = '<p>Erro ao processar sua pergunta.</p>';
    } finally {
        loadingIndicator.style.display = 'none';
    }
});
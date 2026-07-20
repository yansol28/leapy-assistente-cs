async function callGemini(prompt, context, apiKey) {
const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${apiKey}`;    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: `Você é um assistente que responde SOMENTE com base no contexto fornecido. Se a resposta não estiver clara no contexto, diga isso explicitamente no campo "texto" ao invés de inventar informação.\n\nContexto: ${context}\n\nPergunta: ${prompt}\n\nResponda em formato JSON seguindo este esquema: { "texto": "string", "fontes": ["string"], "raciocinio": "string" }`                }]
            }],
            generationConfig: {
                responseMimeType: "application/json"
            }
        })
    });

    if (!response.ok) throw new Error('Erro na chamada da API');
    return await response.json();
}

import type { ArticleConfig } from '../types.ts';
import { Type } from "@google/genai";

const getProfessionalSeoPrompt = (config: ArticleConfig): string => {
    const primaryKeyword = config.keywords.split(',')[0].trim();
    const theme = config.keywords;
    const audience = config.audience === 'outros' && config.customAudience ? config.customAudience : config.audience;

    return `Prompt Profissional para Criar um Post SEO Humanizado com Estrutura Otimizada para Google e AdSense
Tarefa:
Crie um artigo de blog sobre "${theme}", com foco em SEO e monetização via AdSense, usando uma estrutura clara, humanizada, com distribuição estratégica da palavra-chave ao longo do texto.

📌 Regras Gerais de Escrita:
Tamanho do artigo: Aproximadamente ${config.wordCount} palavras.
Público-alvo: ${audience}.
Tom de voz: ${config.tone}. O tom deve ser conversacional, empático e próximo do leitor. Nada de linguagem robótica, genérica ou artificial.
Objetivo do artigo:
- Ranquear bem no Google (SEO on-page).
- Gerar tráfego orgânico qualificado.
- Aumentar tempo na página e visualização de anúncios (AdSense).

📎 Palavra-chave principal:
A palavra-chave principal é "${primaryKeyword}".
Deve aparecer naturalmente em pelo menos 2% do texto (exemplo: em um texto de ${config.wordCount} palavras, usar ${Math.round(config.wordCount * 0.02)} vezes a palavra-chave ou suas variações).
Utilize a palavra-chave principal:
- No título principal (H1)
- Em pelo menos 3 subtítulos (H2 ou H3)
- Nos 2 primeiros parágrafos da introdução
- No meio do artigo (em listas, exemplos e instruções)
- Na conclusão
- De forma distribuída e variada, evitando repetições mecânicas

💡 Use variações semânticas (sinônimos, perguntas relacionadas, palavras LSI) para reforçar o SEO sem comprometer a naturalidade.

🧱 Estrutura Detalhada do Post e Uso de Headings:
🟩 H1 – Título Principal (1 vez)
Deve conter a palavra-chave exata.
Seja claro, atrativo e direto.
Exemplo:
✅ Como Acabar com Pulgas em Cachorros: Dicas Caseiras e Eficientes
❌ Entenda o Problema das Pulgas: Informações Relevantes sobre o Assunto

🟨 Introdução (2–3 parágrafos)
Contextualize o problema ou tema com empatia.
Faça o leitor se identificar.
Coloque a palavra-chave já no 1º parágrafo.
Use frases como:
“Se você convive com ${primaryKeyword}, sabe como pode ser difícil...”
“Muita gente passa por isso e não sabe por onde começar.”

🟦 H2 – Subtítulos principais (mínimo 4 a 6)
Cada H2 representa um bloco de conteúdo.
Inclua a palavra-chave em pelo menos 3 deles.
Estrutura sugerida de H2s para qualquer tema:
- O que é "${theme}" e por que é importante
- Causas ou motivos por trás do problema
- Principais sinais ou sintomas
- Como resolver ou prevenir o problema
- Dicas práticas para o dia a dia
- Quando procurar ajuda profissional
Cada H2 pode conter H3 para expandir tópicos.

🟪 H3 – Subtítulos internos (usados dentro dos H2)
Use para dividir detalhes dentro de um mesmo assunto.
Ideal para listas, comparações, passos ou mitos x verdades.
Inclua variações da palavra-chave.
Exemplo:
H2: Como identificar pulgas em cães
H3: Sinais físicos mais comuns
H3: Comportamentos que indicam infestação

${config.enableImages ? `🖼️ Imagens e Gráficos: Insira ${config.imageCount} placeholders de imagem, no formato <!-- IMAGE_PLACEHOLDER_N --> (onde N é 1, 2, etc.), em locais relevantes DENTRO do corpo principal do artigo. Os placeholders DEVEM ser colocados entre os parágrafos do desenvolvimento do artigo.` : ''}

Se o tópico permitir uma comparação (ex: produtos, métodos, tecnologias), inclua uma tabela HTML simples comparando os itens. Por exemplo, para "tipos de cooktop", compare prós e contras de gás, elétrico e indução.

🟫 Conclusão (últimos 2 parágrafos)
Recapitule os principais pontos de forma leve.
Reforce que existe solução ou caminhos possíveis.
Use um tom encorajador.
Inclua a palavra-chave de forma natural no final.

🟨 Seção FAQ (H2 ou H3) – 5 a 10 perguntas e respostas
Responda dúvidas reais que as pessoas digitariam no Google.
Use ferramentas como “People Also Ask” ou sugestões do Google para encontrar termos relevantes.
A pergunta pode conter a palavra-chave, e a resposta deve ser objetiva (2 a 4 linhas por resposta).
Exemplo:
Pergunta: Como eliminar pulgas de forma natural?
Resposta: Você pode usar vinagre de maçã diluído, lavar as roupas de cama do pet e aspirar os cantos da casa diariamente.

🚫 Evite:
- Frases robóticas como: “Neste conteúdo você verá...” ou “Ao longo deste artigo iremos explorar...”
- Jargões técnicos sem explicação.
- Blocos muito longos de texto sem quebra.
- Repetição forçada da palavra-chave.

✅ Use:
- Exemplos práticos.
- Perguntas que criem empatia (“Você já passou por isso?”).
- Chamadas para ação suaves (sem tom de venda agressiva).
- Transições naturais como: “Mas e quando isso não funciona?” ou “Agora vem a parte mais importante...”

${config.enableResearch ? '🔎 Comportamento da IA: A IA deve buscar informações atuais na internet para garantir atualidade e relevância.' : ''}
`;
};


export const getDetailedArticlePrompt = (config: ArticleConfig, forJsonMode: boolean = false): string => {
    const jsonStructure = `{
    "title": "O título final do artigo gerado.",
    "htmlContent": "O conteúdo completo do artigo em formato HTML. Deve incluir bullet points no final e uma tabela comparativa se aplicável.",
    "metaDescription": "A meta descrição gerada, com no mínimo 140 caracteres.",
    "seoAnalysis": {
        "keywordDensity": "Densidade da palavra-chave como uma string de porcentagem (ex: '1.8%').",
        "readingLevel": "Nível de leitura estimado (ex: 'Fácil', '7ª série').",
        "wordCount": "A contagem total de palavras no artigo.",
        "seoWarning": "Uma advertência de SEO importante, se houver. Caso contrário, uma string vazia."
    },
    "improvementTips": [
        "Uma lista de 3 dicas de melhoria de SEO acionáveis e específicas para o artigo gerado."
    ]
}`;

    const articleInstructions = getProfessionalSeoPrompt(config);

    return `
Você é um especialista em SEO e redator de conteúdo profissional. Sua tarefa é gerar um artigo de alta qualidade, otimizado para SEO, com base nos seguintes requisitos.
${articleInstructions}
A resposta DEVE ser um único objeto JSON válido.
${forJsonMode ? `A estrutura do JSON deve ser a seguinte: \n${jsonStructure}` : ''}
`;
};


export const getArticleResponseSchema = () => ({
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "O título final do artigo gerado." },
        htmlContent: { type: Type.STRING, description: "O conteúdo completo do artigo em formato HTML, incluindo bullet points e tabelas se aplicável." },
        metaDescription: { type: Type.STRING, description: "A meta descrição gerada, com no mínimo 140 caracteres." },
        seoAnalysis: {
            type: Type.OBJECT,
            properties: {
                keywordDensity: { type: Type.STRING, description: "Densidade da palavra-chave como uma string de porcentagem (ex: '1.8%')." },
                readingLevel: { type: Type.STRING, description: "Nível de leitura estimado (ex: 'Fácil', '7ª série')." },
                wordCount: { type: Type.NUMBER, description: "A contagem total de palavras no artigo." },
                seoWarning: { type: Type.STRING, description: "Uma advertência de SEO importante, se houver. Caso contrário, uma string vazia." }
            },
            required: ["keywordDensity", "readingLevel", "wordCount", "seoWarning"],
        },
        improvementTips: {
            type: Type.ARRAY,
            description: "Uma lista de 3 dicas de melhoria de SEO.",
            items: { type: Type.STRING }
        }
    },
    required: ["title", "htmlContent", "metaDescription", "seoAnalysis", "improvementTips"],
});


export const suggestTitlesPrompt = (keywords: string): string => `
Com base nas seguintes palavras-chave, gere 5 sugestões de títulos criativos e otimizados para SEO para um artigo de blog.
Palavras-chave: "${keywords}"
Retorne a resposta como um objeto JSON com uma única chave "titles" contendo um array de strings.
`;

export const titleSuggestionsSchema = {
    type: Type.OBJECT,
    properties: {
        titles: {
            type: Type.ARRAY,
            items: {
                type: Type.STRING,
            },
        },
    },
    required: ["titles"],
};
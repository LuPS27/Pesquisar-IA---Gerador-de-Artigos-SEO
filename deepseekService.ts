
import type { ArticleConfig, ArticleData } from '../types.ts';
import { handleApiError } from './apiUtils.ts';
import { getDetailedArticlePrompt, suggestTitlesPrompt } from './prompts.ts';

const callDeepSeekAPI = async (apiKey: string, prompt: string) => {
     try {
        const response = await fetch('https://api.deepseek.com/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "deepseek-chat",
                messages: [
                    { role: "system", content: "Você é um assistente prestativo projetado para retornar um único objeto JSON válido." },
                    { role: "user", content: prompt }
                ],
                response_format: { type: "json_object" }
            })
        });
        
        const data = await response.json();

        if (!response.ok) {
            throw handleApiError(data, 'DeepSeek');
        }
        
        const responseText = data.choices[0].message.content;
        
        // Lógica de análise de JSON aprimorada para extrair o objeto JSON da resposta,
        // mesmo que esteja dentro de um bloco de código markdown ou cercado por outro texto.
        const match = responseText.match(/```(json)?\s*({[\s\S]*})\s*```|({[\s\S]*})/);
        if (!match) {
            throw new Error("Nenhum objeto JSON encontrado na resposta da DeepSeek.");
        }
        // O grupo 2 captura o conteúdo do bloco de código JSON, o grupo 3 captura um objeto JSON simples.
        const jsonStr = match[2] || match[3];
        if (!jsonStr) {
            throw new Error("Não foi possível extrair a string JSON da resposta da DeepSeek.");
        }
        return JSON.parse(jsonStr);

    } catch(error) {
        // Re-lança o erro já tratado ou um erro genérico
        if (error instanceof Error && (error.message.startsWith('Sua chave') || error.message.startsWith('Erro da API'))) {
            throw error;
        }
        console.error("Erro na chamada da API DeepSeek:", error);
        throw new Error("Falha ao comunicar com a API da DeepSeek. Verifique sua conexão e a chave de API.");
    }
}


export const generateArticleContent = async (config: ArticleConfig): Promise<ArticleData> => {
    const apiKey = config.apiKeys[config.aiProvider];
    if (!apiKey) {
        throw new Error("Nenhuma chave de API fornecida para a DeepSeek.");
    }

    const prompt = getDetailedArticlePrompt(config, true);
    const articleJson = await callDeepSeekAPI(apiKey, prompt);

    return {
        ...articleJson,
        htmlContent: articleJson.htmlContent || '<p>Erro ao gerar conteúdo com DeepSeek.</p>',
        sources: [], 
    };
};

export const suggestTitles = async (config: ArticleConfig): Promise<string[]> => {
    const apiKey = config.apiKeys[config.aiProvider];
    if (!apiKey) {
        throw new Error("Nenhuma chave de API fornecida para a DeepSeek.");
    }

    const prompt = suggestTitlesPrompt(config.keywords);
    const suggestionsJson = await callDeepSeekAPI(apiKey, prompt);

    return suggestionsJson.titles || [];
};
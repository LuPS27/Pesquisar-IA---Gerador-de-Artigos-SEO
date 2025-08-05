import type { ArticleConfig, ArticleData } from '../types.ts';
import { getDetailedArticlePrompt, suggestTitlesPrompt } from './prompts.ts';
import { handleApiError } from './apiUtils.ts';

async function generateImages(apiKey: string, prompt: string, count: number, style: string): Promise<string[]> {
    const fullPrompt = `Uma imagem no estilo ${style} representando: ${prompt}. Sem texto na imagem.`;
    
    try {
        // DALL-E 3 requer n=1, então fazemos chamadas paralelas se count > 1
        const imagePromises = Array.from({ length: count }, () => 
            fetch('https://api.openai.com/v1/images/generations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: "dall-e-3",
                    prompt: fullPrompt,
                    n: 1, // Sempre 1 para DALL-E 3
                    size: "1792x1024", // Formato 16:9 para melhor layout
                    response_format: 'b64_json',
                    quality: 'hd', // Imagens de maior qualidade
                    style: 'vivid' // Imagens mais vibrantes
                })
            })
        );

        const responses = await Promise.all(imagePromises);
        
        const imageUrls: string[] = [];
        for (const res of responses) {
            const data = await res.json();
            if (!res.ok) {
                // Lança o primeiro erro que encontrar
                throw handleApiError(data, 'DALL-E 3');
            }
            if (data.data && data.data[0]?.b64_json) {
                imageUrls.push(`data:image/png;base64,${data.data[0].b64_json}`);
            } else {
                throw new Error('A API da DALL-E 3 retornou uma resposta inesperada sem dados de imagem.');
            }
        }
        
        return imageUrls;

    } catch (error) {
        if (error instanceof Error) throw error;
        throw new Error('Erro desconhecido ao gerar imagens com DALL-E 3.');
    }
}

export const generateSingleImage = async (apiKey: string, prompt: string, style: string): Promise<string> => {
    const urls = await generateImages(apiKey, prompt, 1, style);
    if (urls.length === 0) {
        throw new Error('A API de imagem não retornou nenhuma imagem.');
    }
    return urls[0];
};


export const generateArticleContent = async (config: ArticleConfig): Promise<ArticleData> => {
    const apiKey = config.apiKeys[config.aiProvider];
    if (!apiKey) {
        throw new Error("Nenhuma chave de API fornecida para a OpenAI.");
    }

    try {
        const prompt = getDetailedArticlePrompt(config, true);

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "gpt-3.5-turbo", // Modelo padronizado para maior compatibilidade
                messages: [
                    { role: "system", content: "Você é um assistente prestativo projetado para retornar um único objeto JSON válido. Se a pesquisa na internet for solicitada, use seu conhecimento para fornecer informações atualizadas." },
                    { role: "user", content: prompt }
                ],
                response_format: { type: "json_object" }
            })
        });

        const data = await response.json();
        if (!response.ok) {
            throw handleApiError(data, 'OpenAI');
        }

        const articleJson = JSON.parse(data.choices[0].message.content);
        
        let finalHtml = articleJson.htmlContent;

        if (config.enableImages && config.imageCount > 0) {
            const imagePrompt = articleJson.title || config.keywords;
            const imageUrls = await generateImages(apiKey, imagePrompt, config.imageCount, config.imageStyle);
            
            imageUrls.forEach((url, index) => {
                const placeholder = `<!-- IMAGE_PLACEHOLDER_${index + 1} -->`;
                const imageTag = `<img src="${url}" alt="${imagePrompt}" class="my-4 rounded-lg shadow-md mx-auto" />`;
                finalHtml = finalHtml.replace(placeholder, imageTag);
            });
        }

        return {
            ...articleJson,
            htmlContent: finalHtml || '<p>Erro ao gerar conteúdo.</p>',
            sources: [],
        };
    } catch (error) {
        if (error instanceof Error) throw error;
        throw new Error('Erro desconhecido ao gerar artigo com OpenAI.');
    }
};

export const suggestTitles = async (config: ArticleConfig): Promise<string[]> => {
    const apiKey = config.apiKeys[config.aiProvider];
    if (!apiKey) {
        throw new Error("Nenhuma chave de API fornecida para a OpenAI.");
    }

    try {
        const prompt = suggestTitlesPrompt(config.keywords);

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "gpt-3.5-turbo", // Modelo padronizado para maior compatibilidade
                messages: [
                    { role: "system", content: "Você é um assistente prestativo projetado para retornar um único objeto JSON válido." },
                    { role: "user", content: prompt }
                ],
                response_format: { type: "json_object" }
            })
        });

        const data = await response.json();
        if (!response.ok) {
            throw handleApiError(data, 'OpenAI');
        }

        const suggestionsJson = JSON.parse(data.choices[0].message.content);
        return suggestionsJson.titles || [];
    } catch(error) {
        if (error instanceof Error) throw error;
        throw new Error('Erro desconhecido ao sugerir títulos com OpenAI.');
    }
};
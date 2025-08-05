import type { ArticleConfig, ArticleData } from '../types.ts';
import { handleApiError } from './apiUtils.ts';
import { getDetailedArticlePrompt, suggestTitlesPrompt } from './prompts.ts';

// Helper to call OpenAI for text generation
async function generateTextWithOpenAI(config: ArticleConfig): Promise<any> {
    const openaiApiKey = config.apiKeys['openai'];
    if (!openaiApiKey) {
        throw new Error('A geração de texto para a Stability AI requer uma chave de API da OpenAI. Por favor, insira-a.');
    }
    const prompt = getDetailedArticlePrompt(config, true);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${openaiApiKey}`
        },
        body: JSON.stringify({
            model: "gpt-4o-mini", // Using a capable model for text structure
            messages: [
                { role: "system", content: "Você é um assistente prestativo projetado para retornar um único objeto JSON válido. Você está criando a estrutura de texto para um artigo que terá imagens geradas pela Stability AI." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        })
    });
    const data = await response.json();
    if (!response.ok) {
        throw handleApiError(data, 'OpenAI (para Stability AI)');
    }
    return JSON.parse(data.choices[0].message.content);
}

export const generateSingleImage = async (stabilityApiKey: string, prompt: string, style: string): Promise<string> => {
    const imagePrompt = `Uma imagem no estilo ${style} representando: ${prompt}. Sem texto na imagem. Cinematográfico.`;
    
    const formData = new FormData();
    formData.append('prompt', imagePrompt);
    formData.append('output_format', 'jpeg');
    formData.append('aspect_ratio', '16:9');

    const response = await fetch('https://api.stability.ai/v2beta/stable-image/generate/sd3', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${stabilityApiKey}`,
            'Accept': 'image/*'
        },
        body: formData,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw handleApiError({ error: errorData }, 'Stability AI');
    }

    const blob = await response.blob();
    return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};


// Main function
export const generateArticleContent = async (config: ArticleConfig): Promise<ArticleData> => {
    const stabilityApiKey = config.apiKeys[config.aiProvider];
    if (!stabilityApiKey) {
        throw new Error("Nenhuma chave de API fornecida para a Stability AI.");
    }

    // 1. Generate text with OpenAI
    const articleJson = await generateTextWithOpenAI(config);
    let finalHtml = articleJson.htmlContent;

    // 2. Generate images with Stability AI if enabled
    if (config.enableImages && config.imageCount > 0 && finalHtml.includes('<!-- IMAGE_PLACEHOLDER_')) {
        const imagePrompt = `Uma imagem no estilo ${config.imageStyle} representando: ${articleJson.title || config.keywords}. Sem texto na imagem. Cinematográfico.`;
        
        const imageRequests = Array.from({ length: config.imageCount }, async (_, index) => {
            try {
                const formData = new FormData();
                formData.append('prompt', imagePrompt);
                formData.append('output_format', 'jpeg');
                 // For safety, aspect ratio is fixed for now, can be expanded later
                formData.append('aspect_ratio', '16:9');

                const response = await fetch('https://api.stability.ai/v2beta/stable-image/generate/sd3', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${stabilityApiKey}`,
                        'Accept': 'image/*'
                    },
                    body: formData,
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    console.error(`Stability AI image ${index + 1} generation failed:`, errorData);
                    return { success: false };
                }
                const blob = await response.blob();
                const base64 = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result as string);
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                });
                return { success: true, url: base64, placeholder: `<!-- IMAGE_PLACEHOLDER_${index + 1} -->` };
            } catch (error) {
                console.error(`Error fetching Stability AI image ${index + 1}:`, error);
                return { success: false };
            }
        });
        
        const imageResults = await Promise.all(imageRequests);

        imageResults.forEach(result => {
            if (result.success) {
                const imageTag = `<img src="${result.url}" alt="${articleJson.title || config.keywords}" class="my-4 rounded-lg shadow-md mx-auto" />`;
                finalHtml = finalHtml.replace(result.placeholder, imageTag);
            }
        });
    }

    return {
        ...articleJson,
        htmlContent: finalHtml,
        sources: [],
    };
};

export const suggestTitles = async (config: ArticleConfig): Promise<string[]> => {
    const openaiApiKey = config.apiKeys['openai'];
    if (!openaiApiKey) {
        throw new Error('A sugestão de títulos para a Stability AI requer uma chave de API da OpenAI.');
    }

    try {
        const prompt = suggestTitlesPrompt(config.keywords);
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${openaiApiKey}`
            },
            body: JSON.stringify({
                model: "gpt-3.5-turbo-0125",
                messages: [
                    { role: "system", content: "Você é um assistente prestativo projetado para retornar JSON." },
                    { role: "user", content: prompt }
                ],
                response_format: { type: "json_object" }
            })
        });

        const data = await response.json();
        if (!response.ok) {
            throw handleApiError(data, 'OpenAI (para Stability AI)');
        }
        const suggestionsJson = JSON.parse(data.choices[0].message.content);
        return suggestionsJson.titles || [];
    } catch (error) {
        if (error instanceof Error) throw error;
        throw new Error('Erro desconhecido ao sugerir títulos.');
    }
};


import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import type { ArticleConfig, ArticleData, GroundingChunk } from '../types.ts';
import { getDetailedArticlePrompt, getArticleResponseSchema, suggestTitlesPrompt, titleSuggestionsSchema } from './prompts.ts';

const handleGeminiError = (error: any): Error => {
    if (error instanceof Error) {
        let message = error.message;
        
        const jsonMatch = message.match(/{.*}/);
        if (jsonMatch) {
            try {
                const parsedError = JSON.parse(jsonMatch[0]);
                if (parsedError?.error?.message) {
                    message = parsedError.error.message;
                }
            } catch (e) {
                // Not a valid JSON or parsing failed, ignore and use the original message.
            }
        }

        const lowerCaseMessage = message.toLowerCase();

        if (lowerCaseMessage.includes('api key not valid')) {
            return new Error('A chave de API do Google Gemini é inválida. Verifique a chave fornecida.');
        }
        if (lowerCaseMessage.includes('quota')) {
            return new Error('Você excedeu sua cota de API do Google Gemini. Verifique seu plano e uso.');
        }
        return new Error(`Erro da API Gemini: ${message}`);
    }
    return new Error('Ocorreu um erro desconhecido ao se comunicar com a API do Gemini.');
};


async function generateImages(ai: GoogleGenAI, prompt: string, count: number, style: string): Promise<string[]> {
    const fullPrompt = `Uma imagem no estilo ${style} representando: ${prompt}. Sem texto na imagem.`;
    const MAX_IMAGES_PER_REQUEST = 4;
    const allImageUrls: string[] = [];
    let remainingImages = count;

    while (remainingImages > 0) {
        const imagesToGenerateInThisBatch = Math.min(remainingImages, MAX_IMAGES_PER_REQUEST);
        
        const response = await ai.models.generateImages({
            model: 'imagen-3.0-generate-002',
            prompt: fullPrompt,
            config: {
                numberOfImages: imagesToGenerateInThisBatch,
                outputMimeType: 'image/jpeg',
                aspectRatio: '16:9',
            },
        });

        const newImageUrls = response.generatedImages.map(img => `data:image/jpeg;base64,${img.image.imageBytes}`);
        allImageUrls.push(...newImageUrls);
        remainingImages -= imagesToGenerateInThisBatch;
    }

    return allImageUrls;
}

export const generateSingleImage = async (apiKey: string, prompt: string, style: string): Promise<string> => {
    try {
        const ai = new GoogleGenAI({ apiKey });
        const imageUrls = await generateImages(ai, prompt, 1, style);
        if (imageUrls.length === 0) {
            throw new Error('A API de imagem não retornou nenhuma imagem.');
        }
        return imageUrls[0];
    } catch(error) {
        throw handleGeminiError(error);
    }
}

export const generateArticleContent = async (config: ArticleConfig): Promise<ArticleData> => {
    const apiKey = config.apiKeys[config.aiProvider];
    if (!apiKey) {
        throw new Error("Nenhuma chave de API fornecida para o Google Gemini.");
    }

    try {
        const ai = new GoogleGenAI({ apiKey: apiKey });
        // Sempre passe 'true' para forJsonMode para garantir que o prompt contenha a estrutura JSON,
        // o que é crucial para o modo de schema e útil para o modo de pesquisa.
        const prompt = getDetailedArticlePrompt(config, true);
        let response: GenerateContentResponse;

        if (config.enableResearch) {
            response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    tools: [{ googleSearch: {} }],
                },
            });
        } else {
            response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: getArticleResponseSchema(),
                },
            });
        }
        
        const responseText = response.text.trim();
        let articleJson;
        try {
            // Lógica de análise de JSON aprimorada para extrair o objeto JSON da resposta,
            // mesmo que esteja dentro de um bloco de código markdown ou cercado por outro texto.
            const match = responseText.match(/```(json)?\s*({[\s\S]*})\s*```|({[\s\S]*})/);
            if (!match) {
                throw new Error("Nenhum objeto JSON encontrado na resposta.");
            }
            // O grupo 2 captura o conteúdo do bloco de código JSON, o grupo 3 captura um objeto JSON simples.
            const jsonStr = match[2] || match[3];
            if (!jsonStr) {
                throw new Error("Não foi possível extrair a string JSON da resposta.");
            }
            articleJson = JSON.parse(jsonStr);

        } catch (e) {
            console.error("Falha ao analisar a resposta JSON do Gemini:", responseText, e);
            const errorMessage = e instanceof Error ? e.message : 'Erro desconhecido na análise.';
            throw new Error(`A IA (Gemini) retornou uma resposta em um formato inválido. Detalhes: ${errorMessage}`);
        }

        let finalHtml = articleJson.htmlContent;
        
        // Remove citation markers like [1], [2, 3], 【13†source】 from the generated text.
        if (finalHtml) {
            finalHtml = finalHtml.replace(/\s*(?:\[\d+(?:,\s*\d+)*\]|【\d+†source】)/g, '');
        }


        if (config.enableImages && config.imageCount > 0) {
            const imagePrompt = articleJson.title || config.keywords;
            const imageUrls = await generateImages(ai, imagePrompt, config.imageCount, config.imageStyle);
            
            imageUrls.forEach((url, index) => {
                const placeholder = `<!-- IMAGE_PLACEHOLDER_${index + 1} -->`;
                const imageTag = `<img src="${url}" alt="${imagePrompt}" class="my-4 rounded-lg shadow-md mx-auto" />`;
                finalHtml = finalHtml.replace(placeholder, imageTag);
            });
        }

        const geminiChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
        const sources: GroundingChunk[] = geminiChunks
            .filter((chunk: any) => chunk.web?.uri)
            .map((chunk: any) => ({
                web: {
                    uri: chunk.web.uri,
                    title: chunk.web.title || chunk.web.uri,
                },
            }));

        return {
            ...articleJson,
            htmlContent: finalHtml,
            sources: sources
        };
    } catch (error) {
        throw handleGeminiError(error);
    }
};

export const suggestTitles = async (config: ArticleConfig): Promise<string[]> => {
    const apiKey = config.apiKeys[config.aiProvider];
    if (!apiKey) {
        throw new Error("Nenhuma chave de API fornecida para o Google Gemini.");
    }
    
    try {
        const ai = new GoogleGenAI({ apiKey: apiKey });
        const prompt = suggestTitlesPrompt(config.keywords);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: titleSuggestionsSchema,
            },
        });
        
        const responseText = response.text.trim();
        const suggestionsJson = JSON.parse(responseText);

        return suggestionsJson.titles || [];
    } catch (error) {
        throw handleGeminiError(error);
    }
};
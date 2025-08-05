import type { ArticleConfig, ArticleData } from '../types.ts';
import * as geminiService from './geminiService.ts';
import * as openaiService from './openaiService.ts';
import * as deepseekService from './deepseekService.ts';
import * as stabilityService from './stabilityService.ts';
import * as grokService from './grokService.ts';

export const generateArticleContent = (config: ArticleConfig): Promise<ArticleData> => {
    switch (config.aiProvider) {
        case 'google-gemini':
            return geminiService.generateArticleContent(config);
        case 'openai':
            return openaiService.generateArticleContent(config);
        case 'deepseek':
            return deepseekService.generateArticleContent(config);
        case 'stability-ai':
            return stabilityService.generateArticleContent(config);
        case 'grok':
            return grokService.generateArticleContent(config);
        default:
            throw new Error(`Provedor de IA desconhecido: ${config.aiProvider}`);
    }
};

export const suggestTitles = (config: ArticleConfig): Promise<string[]> => {
    switch (config.aiProvider) {
        case 'google-gemini':
            return geminiService.suggestTitles(config);
        case 'openai':
            return openaiService.suggestTitles(config);
        case 'deepseek':
            return deepseekService.suggestTitles(config);
        case 'stability-ai':
            return stabilityService.suggestTitles(config);
        case 'grok':
            return grokService.suggestTitles(config);
        default:
            throw new Error(`Provedor de IA desconhecido: ${config.aiProvider}`);
    }
};

export const generateSingleImage = (config: ArticleConfig, prompt: string, style: string): Promise<string> => {
    const apiKey = config.apiKeys[config.aiProvider];
    if (!apiKey) {
        throw new Error(`Nenhuma chave de API fornecida para ${config.aiProvider}.`);
    }

    switch (config.aiProvider) {
        case 'google-gemini':
            return geminiService.generateSingleImage(apiKey, prompt, style);
        case 'openai':
            return openaiService.generateSingleImage(apiKey, prompt, style);
        case 'stability-ai':
             if (!config.apiKeys['stability-ai']) throw new Error('Nenhuma chave de API fornecida para a Stability AI.');
            return stabilityService.generateSingleImage(config.apiKeys['stability-ai'], prompt, style);
        // Adicionar outros provedores de imagem aqui se necessário
        default:
            throw new Error(`Geração de imagem não suportada para o provedor: ${config.aiProvider}`);
    }
};
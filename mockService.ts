import type { ArticleConfig, ArticleData } from '../types.ts';
import { AI_PROVIDER_OPTIONS } from '../constants.ts';

const getMockArticle = (config: ArticleConfig): ArticleData => {
    const providerLabel = AI_PROVIDER_OPTIONS.find(p => p.value === config.aiProvider)?.label || config.aiProvider;
    return {
        title: config.title || `Artigo Simulado Sobre ${config.keywords}`,
        htmlContent: `
            <h1>${config.title || `O Guia Completo Sobre ${config.keywords}`} (Simulação ${providerLabel})</h1>
            <p>Este é um artigo de exemplo gerado pelo serviço de simulação para <strong>${providerLabel}</strong>. Ele foi configurado para o público-alvo: <em>${config.audience}</em> com um tom <em>${config.tone}</em>.</p>
            <p>A funcionalidade completa para este provedor de IA ainda não foi implementada. Esta é apenas uma resposta para demonstrar que a palavra-chave principal (<strong>${config.keywords}</strong>) foi recebida corretamente.</p>
            <h2>Subtítulo com a Palavra-chave: ${config.keywords.split(',')[0].trim()}</h2>
            <ul>
                <li>Tópico 1 de exemplo</li>
                <li>Tópico 2 de exemplo</li>
            </ul>
            <p>Obrigado por testar a aplicação!</p>
        `,
        seoAnalysis: {
            keywordDensity: 'N/A',
            readingLevel: 'Fácil',
            wordCount: 120,
            seoWarning: 'Este é um conteúdo de simulação. Nenhuma análise real foi feita.'
        },
        improvementTips: [
            `Para ${providerLabel}, implemente o serviço real da API.`,
            'Conecte com o modelo de linguagem correto.',
            'Analisar a resposta real da API para popular esta seção.'
        ],
        sources: []
    };
};

const getMockTitles = (keywords: string, providerName: string): string[] => {
    const mainKeyword = keywords.split(',')[0].trim();
    if (!mainKeyword) {
        return [
            `Título Sugerido 1 (${providerName})`,
            `Título Sugerido 2 (${providerName})`,
            `Título Sugerido 3 (${providerName})`,
        ];
    }
    return [
        `O Guia Definitivo para ${mainKeyword}`,
        `5 Dicas Essenciais sobre ${mainKeyword}`,
        `${mainKeyword}: Tudo o que Você Precisa Saber`,
        `Como ${mainKeyword} Pode Mudar Sua Vida`,
        `Os Maiores Erros ao Lidar com ${mainKeyword}`,
    ];
};

const mockedServiceCall = async <T>(config: ArticleConfig, action: (c: ArticleConfig) => T, delay: number): Promise<T> => {
    const apiKey = config.apiKeys[config.aiProvider];
    const providerLabel = AI_PROVIDER_OPTIONS.find(p => p.value === config.aiProvider)?.label || config.aiProvider;

    if (!apiKey) {
        throw new Error(`Nenhuma chave de API fornecida para ${providerLabel}.`);
    }

    console.log(`MOCK SERVICE: Executando ação para ${providerLabel}`);
    await new Promise(resolve => setTimeout(resolve, delay));
    return action(config);
};

export const generateArticleContent = (config: ArticleConfig): Promise<ArticleData> => {
    return mockedServiceCall(config, getMockArticle, 1500);
};

export const suggestTitles = (config: ArticleConfig): Promise<string[]> => {
    const action = (c: ArticleConfig) => {
        const providerLabel = AI_PROVIDER_OPTIONS.find(p => p.value === c.aiProvider)?.label || c.aiProvider;
        return getMockTitles(c.keywords, providerLabel);
    };
    return mockedServiceCall(config, action, 800);
};

import type { ArticleConfig, ArticleData } from '../types.ts';

// SERVIÇO DE SIMULAÇÃO (MOCK)

const getMockArticle = (config: ArticleConfig): ArticleData => ({
    title: config.title || `Artigo Simulado Sobre ${config.keywords} (Estilo Grok)`,
    htmlContent: `
        <h1>${config.title || `Uma Análise Perspicaz Sobre ${config.keywords}`}</h1>
        <p>Este é um artigo simulado no estilo <strong>Grok</strong>, baseado no novo "Prompt Profissional de SEO". Ele foi configurado para o público-alvo: <em>${config.audience}</em> com um tom <em>${config.tone}</em>, e com um toque de humor irônico.</p>
        <p>A palavra-chave principal (<strong>${config.keywords}</strong>) foi recebida. Como sou uma simulação, não posso acessar informações em tempo real ou gerar imagens, mas posso certamente dar uma opinião sobre isso.</p>
        <h2>${config.keywords.split(',')[0].trim()}: Por que se importar?</h2>
        <p>Honestamente, é uma pergunta excelente. A maioria das pessoas passa a vida sem pensar nisso. Mas você não. Você é curioso. E é por isso que está aqui. Continue assim.</p>
        <br/>
        <h2>Perguntas Frequentes</h2>
        <h3>P: Isto é uma FAQ de verdade?</h3>
        <p>R: Quase. É uma simulação, lembra? Mas se fosse real, seria brilhante.</p>
        <h3>P: Posso usar isso para o meu blog?</h3>
        <p>R: Claro, se seu público aprecia um pouco de sarcasmo existencial. Por sua conta e risco.</p>
        <p>Obrigado por testar esta simulação!</p>
    `,
    metaDescription: `Esta é uma meta descrição simulada para um artigo sobre ${config.keywords}, gerada com o sarcasmo característico do Grok. Perfeita para quem não leva as coisas tão a sério.`,
    seoAnalysis: {
        keywordDensity: '1.5%',
        readingLevel: 'Intermediário',
        wordCount: 150,
        seoWarning: 'Este é um conteúdo de simulação. Nenhuma análise real foi feita.'
    },
    improvementTips: [
        `Implemente a API real do Grok quando estiver disponível.`,
        'Adicione um pouco mais de sarcasmo.',
        'Verifique os fatos (se eu fosse real, claro).'
    ],
    sources: []
});

const getMockTitles = (keywords: string): string[] => {
    const mainKeyword = keywords.split(',')[0].trim();
    return [
        `Por que ${mainKeyword} é mais interessante do que você pensa`,
        `A verdade não contada sobre ${mainKeyword}`,
        `${mainKeyword}: Não é o que sua mãe te disse`,
        `Desvendando ${mainKeyword}: Uma jornada irônica`,
        `Pare de se preocupar com ${mainKeyword} (e leia isto em vez disso)`,
    ];
};

const mockedServiceCall = async <T>(config: ArticleConfig, action: (c: ArticleConfig) => T, delay: number): Promise<T> => {
    if (!config.apiKeys[config.aiProvider]) {
        throw new Error(`Nenhuma chave de API fornecida para Grok.`);
    }
    await new Promise(resolve => setTimeout(resolve, delay));
    return action(config);
};

export const generateArticleContent = (config: ArticleConfig): Promise<ArticleData> => {
    return mockedServiceCall(config, getMockArticle, 1200);
};

export const suggestTitles = (config: ArticleConfig): Promise<string[]> => {
    const action = (c: ArticleConfig) => getMockTitles(c.keywords);
    return mockedServiceCall(config, action, 700);
};
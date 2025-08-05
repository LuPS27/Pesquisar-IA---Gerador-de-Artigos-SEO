export interface ArticleConfig {
    aiProvider: string;
    keywords: string;
    title: string;
    audience: string;
    customAudience?: string;
    tone: string;
    wordCount: number;
    enableResearch: boolean;
    enableImages: boolean;
    imageCount: number;
    imageStyle: string;
    apiKeys: { [key: string]: string };
}

export interface SeoAnalysis {
    keywordDensity: string;
    readingLevel: string;
    wordCount: number;
    seoWarning: string;
}

export interface GroundingChunk {
    web: {
        uri: string;
        title: string;
    };
}

export interface ArticleData {
    title: string;
    htmlContent: string;
    seoAnalysis: SeoAnalysis;
    improvementTips: string[];
    sources: GroundingChunk[];
    metaDescription?: string;
}

export interface TitleSuggestion {
    title: string;
    status: 'idle' | 'selected';
}
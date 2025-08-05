import React, { useState, useCallback } from 'react';
import { ArticleConfig, ArticleData, TitleSuggestion } from './types.ts';
import { generateArticleContent, suggestTitles as suggestTitlesService } from './services/index.ts';
import { AI_PROVIDER_OPTIONS } from './constants.ts';
import Header from './components/Header.tsx';
import ArticleForm from './components/ArticleForm.tsx';
import ResultsDisplay from './components/ResultsDisplay.tsx';
import Footer from './components/Footer.tsx';
import { ToastContainer, toast } from 'react-toastify';

const App: React.FC = () => {
    const [config, setConfig] = useState<ArticleConfig>({
        aiProvider: 'google-gemini',
        keywords: '',
        title: '',
        audience: '',
        customAudience: '',
        tone: 'informativo',
        wordCount: 1000,
        enableResearch: false,
        enableImages: false,
        imageCount: 2,
        imageStyle: 'Realista',
        apiKeys: {},
    });
    const [article, setArticle] = useState<ArticleData | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSuggesting, setIsSuggesting] = useState(false);
    const [titleSuggestions, setTitleSuggestions] = useState<TitleSuggestion[]>([]);

    const handleGenerate = useCallback(async () => {
        const currentProvider = AI_PROVIDER_OPTIONS.find(p => p.value === config.aiProvider);
        if (!config.apiKeys[config.aiProvider]) {
            toast.error(`Por favor, insira sua chave de API para ${currentProvider?.label}.`);
            return;
        }
        if (!config.keywords || !config.audience || !config.tone || (config.audience === 'outros' && !config.customAudience)) {
            toast.error('Por favor, preencha todos os campos obrigatórios.');
            return;
        }

        setIsLoading(true);
        setArticle(null);
        setTitleSuggestions([]);

        try {
            const result = await generateArticleContent(config);
            setArticle(result);
            toast.success('Artigo gerado com sucesso!');
        } catch (error) {
            console.error("Error generating article:", error);
            const errorMessage = error instanceof Error ? error.message : "Ocorreu um erro desconhecido.";
            toast.error(`Falha ao gerar artigo: ${errorMessage}`);
            setArticle({
                 title: 'Erro na Geração',
                 htmlContent: `<p>Não foi possível gerar o artigo. Verifique se sua chave de API é válida, tem saldo e as permissões necessárias. Erro: ${errorMessage}</p>`,
                 seoAnalysis: {
                     keywordDensity: '0%',
                     readingLevel: '-',
                     wordCount: 0,
                     seoWarning: 'A geração do artigo falhou.'
                 },
                 improvementTips: ['Verifique a validade da sua chave de API.', 'Confira se há saldo/créditos na sua conta de API.', 'Tente novamente ou contate o suporte.'],
                 sources: [],
                 metaDescription: 'Não foi possível gerar a meta descrição devido a um erro.',
            });
        } finally {
            setIsLoading(false);
        }
    }, [config]);
    
    const handleSuggestTitles = useCallback(async () => {
        const currentProvider = AI_PROVIDER_OPTIONS.find(p => p.value === config.aiProvider);
        if (!config.apiKeys[config.aiProvider]) {
            toast.error(`Por favor, insira sua chave de API para ${currentProvider?.label}.`);
            return;
        }
        if (!config.keywords) {
            toast.error('Por favor, insira as palavras-chave para gerar títulos.');
            return;
        }
        setIsSuggesting(true);
        setTitleSuggestions([]);
        try {
            const suggestions = await suggestTitlesService(config);
            setTitleSuggestions(suggestions.map(s => ({ title: s, status: 'idle' })));
            toast.success('Sugestões de título geradas!');
        } catch (error) {
            console.error("Error suggesting titles:", error);
            const errorMessage = error instanceof Error ? error.message : "Ocorreu um erro desconhecido.";
            toast.error(`Falha ao sugerir títulos: ${errorMessage}`);
        } finally {
            setIsSuggesting(false);
        }
    }, [config]);

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                         <ArticleForm 
                            config={config}
                            setConfig={setConfig}
                            onGenerate={handleGenerate}
                            onSuggestTitles={handleSuggestTitles}
                            isLoading={isLoading}
                            isSuggesting={isSuggesting}
                            titleSuggestions={titleSuggestions}
                            setTitleSuggestions={setTitleSuggestions}
                         />
                    </div>
                    <div className="lg:col-span-2 space-y-6">
                        <ResultsDisplay article={article} isLoading={isLoading} config={config} />
                    </div>
                </div>
            </main>
            <Footer />
            <ToastContainer position="bottom-right" autoClose={5000} hideProgressBar={false} theme="colored" />
        </div>
    );
};

export default App;
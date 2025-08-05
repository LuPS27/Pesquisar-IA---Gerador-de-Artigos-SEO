
import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="gradient-bg text-white py-6 shadow-lg">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold flex items-center">
                            <i className="fas fa-newspaper mr-3"></i>
                            <span>Pesquisar IA - Gerador de Artigos SEO</span>
                        </h1>
                        <p className="mt-2 text-sm md:text-base">Crie conteúdos otimizados e humanizados em minutos</p>
                    </div>
                    <div className="hidden md:block">
                        <div className="flex items-center space-x-2 bg-white/20 rounded-full px-4 py-2">
                            <i className="fas fa-bolt"></i>
                            <span>Powered by Gemini</span>
                        </div>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-white/20 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                    <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm ring-1 ring-white/20">
                        <h2 className="font-bold text-base mb-2 flex items-center"><i className="fas fa-cogs mr-2 opacity-80"></i>Como Funciona</h2>
                        <p className="opacity-90">Nossa ferramenta utiliza IA para analisar suas palavras-chave e gerar artigos completos, otimizados para SEO e com imagens únicas. Você define o tema, o público e o tom, e a IA cria um conteúdo original e humanizado para ilustrar seu texto.</p>
                    </div>
                    <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm ring-1 ring-white/20">
                        <h2 className="font-bold text-base mb-2 flex items-center"><i className="fas fa-rocket mr-2 opacity-80"></i>Como Utilizar</h2>
                        <ol className="list-decimal list-inside space-y-1 opacity-90">
                            <li><strong>Configure:</strong> Preencha os campos à esquerda, incluindo sua chave de API e palavras-chave.</li>
                            <li><strong>Gere:</strong> Clique em "Gerar Artigo" e aguarde a IA criar seu conteúdo ao lado.</li>
                            <li><strong>Ajuste Imagens:</strong> Passe o mouse sobre uma imagem e clique em "Refazer" para gerar uma nova versão.</li>
                            <li><strong>Finalize:</strong> Copie o artigo gerado, revise o texto e publique em seu site.</li>
                        </ol>
                    </div>
                </div>
            </div>
            <style>{`
                .gradient-bg {
                    background: linear-gradient(135deg, #6B46C1 0%, #4299E1 100%);
                }
            `}</style>
        </header>
    );
};

export default Header;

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
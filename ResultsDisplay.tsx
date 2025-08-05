import React, { useState, useEffect, useRef } from 'react';
import type { ArticleConfig, ArticleData } from '../types.ts';
import { generateSingleImage as generateSingleImageService } from '../services/index.ts';
import { toast } from 'react-toastify';

interface ResultsDisplayProps {
    article: ArticleData | null;
    isLoading: boolean;
    config: ArticleConfig;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ article, isLoading, config }) => {
    const [copyButtonText, setCopyButtonText] = useState('Copiar');
    const articleContentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const clickHandlers: { el: HTMLButtonElement; handler: (e: MouseEvent) => void }[] = [];

        const addImageControls = () => {
            if (articleContentRef.current && article && config.enableImages) {
                // Primeiro, limpe quaisquer controles antigos para evitar duplicação
                articleContentRef.current.querySelectorAll('.image-control-wrapper').forEach(wrapper => {
                    const img = wrapper.querySelector('img');
                    if (img) {
                        wrapper.parentNode?.insertBefore(img, wrapper);
                        wrapper.remove();
                    }
                });

                const images = articleContentRef.current.querySelectorAll<HTMLImageElement>('.prose img');
                images.forEach((img) => {
                    if (img.closest('.image-control-wrapper')) return;

                    const wrapper = document.createElement('div');
                    wrapper.className = 'relative group';

                    const button = document.createElement('button');
                    button.innerHTML = `<i class="fas fa-sync-alt mr-2"></i>Refazer`;
                    button.className = 'absolute top-2 right-2 z-10 bg-black bg-opacity-60 text-white px-3 py-1.5 text-xs font-semibold rounded-md hover:bg-opacity-80 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100';
                    button.style.cursor = 'pointer';
                    
                    const newImg = img.cloneNode(true) as HTMLImageElement;
                    wrapper.appendChild(newImg);
                    wrapper.appendChild(button);
                    
                    img.parentNode?.replaceChild(wrapper, img);

                    const clickHandler = async (event: MouseEvent) => {
                        event.preventDefault();
                        event.stopPropagation();

                        const overlay = document.createElement('div');
                        overlay.className = 'absolute inset-0 bg-black/70 flex items-center justify-center text-white rounded-lg z-20';
                        overlay.innerHTML = '<i class="fas fa-spinner fa-spin text-2xl"></i>';
                        wrapper.appendChild(overlay);
                        button.disabled = true;

                        try {
                            const prompt = article.title || config.keywords;
                            const newImageSrc = await generateSingleImageService(config, prompt, config.imageStyle);
                            newImg.src = newImageSrc;
                        } catch (error) {
                             const errorMessage = error instanceof Error ? error.message : "Ocorreu um erro desconhecido.";
                            toast.error(`Falha ao refazer a imagem: ${errorMessage}`);
                        } finally {
                            wrapper.removeChild(overlay);
                            button.disabled = false;
                        }
                    };

                    button.addEventListener('click', clickHandler);
                    clickHandlers.push({ el: button, handler: clickHandler });
                });
            }
        };

        addImageControls();

        // Cleanup
        return () => {
            clickHandlers.forEach(({ el, handler }) => el.removeEventListener('click', handler));
        };
    }, [article, config]);
    
    const copyToClipboard = () => {
        if (articleContentRef.current) {
            const htmlContent = articleContentRef.current.innerHTML;
            const textContent = articleContentRef.current.innerText;

            try {
                const htmlBlob = new Blob([htmlContent], { type: 'text/html' });
                const textBlob = new Blob([textContent], { type: 'text/plain' });
                const clipboardItem = new ClipboardItem({
                    'text/html': htmlBlob,
                    'text/plain': textBlob,
                });

                navigator.clipboard.write([clipboardItem]).then(() => {
                    setCopyButtonText('Copiado!');
                    toast.success('Artigo copiado com imagens e formatação!');
                    setTimeout(() => setCopyButtonText('Copiar'), 2000);
                }).catch(err => {
                    toast.error('Falha ao copiar o conteúdo formatado.');
                    console.error('Could not copy rich text: ', err);
                });
            } catch (error) {
                // Fallback for browsers that don't support ClipboardItem.
                console.log('ClipboardItem API not supported, falling back to text copy.');
                navigator.clipboard.writeText(textContent).then(() => {
                    setCopyButtonText('Copiado!');
                    toast.success('Artigo copiado como texto (formatação não suportada).');
                    setTimeout(() => setCopyButtonText('Copiar'), 2000);
                }).catch(err => {
                    toast.error('Falha ao copiar o texto.');
                    console.error('Could not copy text: ', err);
                });
            }
        }
    };

    const downloadArticle = () => {
        if (article?.htmlContent) {
            const blob = new Blob([article.htmlContent], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const filename = article.title.toLowerCase().replace(/\s+/g, '-') + '.html';
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            toast.success('Artigo baixado como HTML!');
        }
    };
    
    const seoAnalysisData = article?.seoAnalysis;

    return (
        <>
            {/* Article Preview */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                    <h2 className="text-xl font-semibold text-gray-800 flex items-center"><i className="fas fa-file-alt mr-2 text-blue-600"></i>Pré-visualização do Artigo</h2>
                    {article && (
                        <div className="flex space-x-2">
                            <button onClick={copyToClipboard} className="text-sm bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md flex items-center transition">
                                <i className={`fas ${copyButtonText === 'Copiado!' ? 'fa-check' : 'fa-copy'} mr-2`}></i> {copyButtonText}
                            </button>
                            <button onClick={downloadArticle} className="text-sm bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md flex items-center transition">
                                <i className="fas fa-download mr-2"></i> Baixar
                            </button>
                        </div>
                    )}
                </div>

                <div className="article-preview relative">
                    {isLoading && (
                         <div className="text-center py-10 text-gray-500">
                            <i className="fas fa-spinner fa-spin text-4xl mb-3 text-purple-600"></i>
                            <p className="font-semibold">Gerando seu artigo...</p>
                            <p className="text-sm mt-1">Isso pode levar alguns segundos.</p>
                        </div>
                    )}
                    {!isLoading && !article && (
                        <div className="text-center py-10 text-gray-400" id="emptyState">
                            <i className="fas fa-newspaper text-4xl mb-3"></i>
                            <p>Seu artigo aparecerá aqui</p>
                            <p className="text-sm mt-1">Configure as opções ao lado e clique em "Gerar Artigo"</p>
                        </div>
                    )}
                    {article && (
                        <>
                           <div id="articleContent" ref={articleContentRef} className="prose max-w-none" dangerouslySetInnerHTML={{ __html: article.htmlContent }}></div>
                           
                           {article.sources && article.sources.length > 0 && (
                                <div className="mt-6 pt-4 border-t">
                                    <h3 className="font-semibold text-gray-700 mb-2">Fontes de Pesquisa:</h3>
                                    <ul className="list-disc pl-5 space-y-1 text-sm">
                                        {article.sources.map((source, index) => (
                                            <li key={index}>
                                                <a href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all">
                                                    {source.web.title || source.web.uri}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* SEO Analysis */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center"><i className="fas fa-chart-line mr-2 text-green-600"></i>Análise SEO</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-center">
                        <div className="text-sm text-gray-500">Densidade de palavras-chave</div>
                        <div className="text-2xl font-semibold text-gray-800" id="keywordDensity">{seoAnalysisData?.keywordDensity || '0%'}</div>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-center">
                        <div className="text-sm text-gray-500">Contagem de palavras</div>
                        <div className="text-2xl font-semibold text-gray-800" id="wordCountDisplay">{seoAnalysisData?.wordCount || 0}</div>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-center">
                        <div className="text-sm text-gray-500">Nível de leitura</div>
                        <div className="text-2xl font-semibold text-gray-800" id="readingLevel">{seoAnalysisData?.readingLevel || '-'}</div>
                    </div>
                </div>

                {article?.metaDescription && (
                     <div className="bg-gray-50 p-4 rounded-lg mt-4 border border-gray-200">
                        <h3 className="font-medium text-gray-700 mb-2">Meta Descrição</h3>
                        <p className="text-sm text-gray-600" id="metaDescription">
                            {article.metaDescription}
                        </p>
                    </div>
                )}

                {seoAnalysisData?.seoWarning && (
                     <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 my-4">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <i className="fas fa-exclamation-triangle text-yellow-500 mt-1"></i>
                            </div>
                            <div className="ml-3">
                                <h3 className="text-sm font-medium text-yellow-800">Atenção SEO</h3>
                                <div className="mt-2 text-sm text-yellow-700">
                                    {seoAnalysisData.seoWarning}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div className="bg-gray-50 p-4 rounded-lg mt-4">
                    <h3 className="font-medium text-gray-700 mb-2">Dicas para melhorar seu artigo</h3>
                    {article?.improvementTips && article.improvementTips.length > 0 ? (
                        <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600">
                            {article.improvementTips.map((tip, index) => <li key={index}>{tip}</li>)}
                        </ul>
                    ) : (
                         <p className="text-sm text-gray-500">Gere um artigo para receber dicas de SEO.</p>
                    )}
                </div>
            </div>
            <style>{`
                .article-preview { max-height: 800px; overflow-y: auto; border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; background-color: #f8fafc; }
                .prose :where(img):not(:where([class~="not-prose"] *)) { margin-top: 1em; margin-bottom: 1em; display: block; }
                .prose .image-control-wrapper { display: inline-block; }
            `}</style>
        </>
    );
};

export default ResultsDisplay;
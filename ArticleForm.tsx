
import React, { useState } from 'react';
import type { ArticleConfig, TitleSuggestion } from '../types.ts';
import { AUDIENCE_OPTIONS, TONE_OPTIONS, IMAGE_STYLE_OPTIONS, AI_PROVIDER_OPTIONS } from '../constants.ts';

interface ArticleFormProps {
    config: ArticleConfig;
    setConfig: React.Dispatch<React.SetStateAction<ArticleConfig>>;
    onGenerate: () => void;
    onSuggestTitles: () => void;
    isLoading: boolean;
    isSuggesting: boolean;
    titleSuggestions: TitleSuggestion[];
    setTitleSuggestions: React.Dispatch<React.SetStateAction<TitleSuggestion[]>>;
}

const ArticleForm: React.FC<ArticleFormProps> = ({
    config,
    setConfig,
    onGenerate,
    onSuggestTitles,
    isLoading,
    isSuggesting,
    titleSuggestions,
    setTitleSuggestions
}) => {
    const [showApiKey, setShowApiKey] = useState(false);
    const [showOpenAIApiKey, setShowOpenAIApiKey] = useState(false);
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        
        if (name === 'apiKey') {
            setConfig(prev => ({
                ...prev,
                apiKeys: {
                    ...prev.apiKeys,
                    [prev.aiProvider]: value,
                }
            }));
        } else if (name === 'openaiApiKeyForStability') {
            setConfig(prev => ({
                ...prev,
                apiKeys: {
                    ...prev.apiKeys,
                    'openai': value,
                }
            }));
        } else if (name === 'audience' && value !== 'outros') {
            setConfig(prev => ({ ...prev, audience: value, customAudience: '' }));
        } else {
            const target = e.target as HTMLInputElement;
            const isCheckbox = type === 'checkbox';
            
            let finalValue: any = value;
            if (isCheckbox) {
                finalValue = target.checked;
            } else if (name === 'imageCount') {
                const parsedValue = parseInt(value, 10);
                // Previne que NaN seja setado no estado, o que causa erro na API
                finalValue = isNaN(parsedValue) ? 1 : parsedValue;
            }
            
            setConfig(prev => ({ ...prev, [name]: finalValue }));
        }
    };

    const currentProvider = AI_PROVIDER_OPTIONS.find(opt => opt.value === config.aiProvider);
    const providerCapabilities = currentProvider?.capabilities || { research: false, images: false };

    const handleProviderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newProviderValue = e.target.value;
        setConfig(prev => ({
            ...prev,
            aiProvider: newProviderValue,
        }));
    };

    const handleRangeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value, 10);
        setConfig(prev => ({ ...prev, wordCount: value }));
    };

    const setWordCount = (count: number) => {
        setConfig(prev => ({ ...prev, wordCount: count }));
    };

    const handleSuggestionClick = (suggestion: TitleSuggestion) => {
        setConfig(prev => ({...prev, title: suggestion.title}));
        setTitleSuggestions(prev => prev.map(s => ({...s, status: s.title === suggestion.title ? 'selected' : 'idle'})));
    };
    
    const currentApiKey = config.apiKeys[config.aiProvider] || '';
    const isStabilityWithMissingKey = config.aiProvider === 'stability-ai' && !config.apiKeys['openai'];

    return (
        <div className="bg-white rounded-xl shadow-md p-6 h-fit sticky top-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center"><i className="fas fa-cog mr-2 text-purple-600"></i>Configurações do Artigo</h2>
            
            <form onSubmit={(e) => { e.preventDefault(); onGenerate(); }} className="space-y-4">
                
                <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2" htmlFor="aiProvider">
                        <i className="fas fa-robot mr-2"></i>Provedor de IA
                    </label>
                    <select id="aiProvider" name="aiProvider" value={config.aiProvider} onChange={handleProviderChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 transition bg-white">
                        {AI_PROVIDER_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                </div>

                <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2" htmlFor="apiKey">
                        <i className="fas fa-key mr-2"></i>Chave API de {currentProvider?.keyName}*
                    </label>
                    <div className="relative">
                        <input
                            type={showApiKey ? 'text' : 'password'}
                            id="apiKey"
                            name="apiKey"
                            value={currentApiKey}
                            onChange={handleInputChange}
                            required
                            placeholder={currentProvider?.placeholder}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 transition pr-10"
                        />
                        <button
                            type="button"
                            onClick={() => setShowApiKey(!showApiKey)}
                            className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500 hover:text-gray-700"
                            aria-label={showApiKey ? 'Ocultar chave' : 'Mostrar chave'}
                        >
                            <i className={`fas ${showApiKey ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                        </button>
                    </div>
                     <p className="mt-2 text-xs text-gray-500">
                        <i className="fas fa-lock mr-1"></i>Sua chave é usada apenas nesta sessão e não é armazenada.
                    </p>
                </div>
                
                {config.aiProvider === 'stability-ai' && (
                    <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg animate-fade-in">
                        <label className="block text-gray-700 text-sm font-medium mb-2" htmlFor="openaiApiKeyForStability">
                            <i className="fas fa-key mr-2 text-blue-500"></i>Chave API da OpenAI* <span className="font-normal">(Necessária para o texto)</span>
                        </label>
                        <div className="relative">
                            <input
                                type={showOpenAIApiKey ? 'text' : 'password'}
                                id="openaiApiKeyForStability"
                                name="openaiApiKeyForStability"
                                value={config.apiKeys['openai'] || ''}
                                onChange={handleInputChange}
                                required
                                placeholder="Insira sua chave API da OpenAI (sk-...)"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition pr-10"
                            />
                             <button
                                type="button"
                                onClick={() => setShowOpenAIApiKey(!showOpenAIApiKey)}
                                className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500 hover:text-gray-700"
                                aria-label={showOpenAIApiKey ? 'Ocultar chave' : 'Mostrar chave'}
                            >
                                <i className={`fas ${showOpenAIApiKey ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                            </button>
                        </div>
                        <p className="mt-2 text-xs text-gray-500">
                            A Stability AI gera as imagens, e a OpenAI (GPT) gera o texto do artigo.
                        </p>
                    </div>
                )}

                <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2" htmlFor="keywords">
                        Palavras-chave* <span className="text-xs text-gray-500">(separadas por vírgula)</span>
                    </label>
                    <input type="text" id="keywords" name="keywords" value={config.keywords} onChange={handleInputChange} required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 transition"/>
                </div>

                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-gray-700 text-sm font-medium" htmlFor="title">
                            Título do Artigo <span className="text-xs text-gray-500">(opcional)</span>
                        </label>
                        <button
                            type="button"
                            onClick={onSuggestTitles}
                            disabled={isSuggesting || isLoading || !currentApiKey || !config.keywords || isStabilityWithMissingKey}
                            title={!config.keywords ? "Insira palavras-chave para sugerir títulos" : "Gerar sugestões de títulos"}
                            className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 rounded-md transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center shrink-0"
                        >
                            {isSuggesting
                                ? <i className="fas fa-spinner fa-spin"></i>
                                : <><i className="fas fa-lightbulb mr-1"></i><span>Sugerir</span></>}
                        </button>
                    </div>
                    <input
                        type="text"
                        id="title"
                        name="title"
                        value={config.title}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                    />
                    {titleSuggestions.length > 0 && (
                        <div className="mt-3 space-y-2 animate-fade-in">
                            <h4 className="text-sm font-medium text-gray-600">Sugestões:</h4>
                            {titleSuggestions.map((s, i) => (
                                <div
                                    key={i}
                                    onClick={() => handleSuggestionClick(s)}
                                    className={`p-2 border rounded-md text-sm cursor-pointer transition ${s.status === 'selected' ? 'bg-purple-600 text-white border-purple-600' : 'bg-white hover:bg-gray-50 border-gray-200'}`}
                                >
                                    {s.title}
                                </div>
                            ))}
                        </div>
                    )}
                </div>


                <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2" htmlFor="audience">Público-alvo*</label>
                    <select id="audience" name="audience" value={config.audience} onChange={handleInputChange} required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 transition bg-white">
                        <option value="" disabled>Selecione...</option>
                        {AUDIENCE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                </div>
                
                {config.audience === 'outros' && (
                    <div className="animate-fade-in">
                        <label className="block text-gray-700 text-sm font-medium mb-2" htmlFor="customAudience">
                           Especifique o público-alvo*
                        </label>
                        <input
                            type="text"
                            id="customAudience"
                            name="customAudience"
                            value={config.customAudience || ''}
                            onChange={handleInputChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                            placeholder="Ex: Programadores iniciantes"
                        />
                    </div>
                )}

                <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2" htmlFor="tone">Tom de voz*</label>
                    <select id="tone" name="tone" value={config.tone} onChange={handleInputChange} required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 transition bg-white">
                        {TONE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                </div>

                <div className="pt-2">
                    <label className="block text-gray-700 text-sm font-medium mb-2">Tamanho do artigo</label>
                    <div className="flex flex-wrap gap-2 mb-3">
                        {[600, 2000, 5000].map(size => (
                            <button type="button" key={size} onClick={() => setWordCount(size)}
                                className={`px-3 py-1 rounded-md text-sm transition border ${config.wordCount === size ? 'gradient-bg text-white border-transparent' : 'bg-gray-500 hover:bg-gray-600 text-white border-transparent'}`}>
                                {size === 600 ? 'Pequeno' : size === 2000 ? 'Médio' : 'Grande'} ({size})
                            </button>
                        ))}
                    </div>
                    <div className="flex items-center">
                        <input type="range" id="wordCount" name="wordCount" min="300" max="5000" value={config.wordCount} step="50"
                            onChange={handleRangeChange} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer range-thumb"/>
                        <span className="ml-4 text-gray-700 font-medium w-12 text-center">{config.wordCount}</span>
                    </div>
                </div>

                <div className="pt-2 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h3 className="font-medium text-gray-800 mb-3">Configurações de IA</h3>
                    
                    <div className="space-y-3">
                        <div className="flex items-center">
                            <input type="checkbox" id="enableResearch" name="enableResearch" checked={config.enableResearch} onChange={handleInputChange} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed" disabled={!providerCapabilities.research} />
                            <label htmlFor="enableResearch" className={`ml-2 text-sm text-gray-700 ${!providerCapabilities.research ? 'text-gray-400' : ''}`}>
                                Pesquisa na Internet
                                {!providerCapabilities.research && <span className="text-xs ml-1 text-gray-400">(Apenas Gemini)</span>}
                            </label>
                        </div>
                        
                        <div className="flex items-center">
                            <input type="checkbox" id="enableImages" name="enableImages" checked={config.enableImages} onChange={handleInputChange} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed" disabled={!providerCapabilities.images} />
                            <label htmlFor="enableImages" className={`ml-2 text-sm text-gray-700 ${!providerCapabilities.images ? 'text-gray-400' : ''}`}>
                                Gerar imagens para o artigo
                                {!providerCapabilities.images && <span className="text-xs ml-1 text-gray-400">(Indisponível para {currentProvider?.keyName})</span>}
                            </label>
                        </div>

                        {config.enableImages && providerCapabilities.images && (
                            <div className="pl-6 space-y-2 animate-fade-in">
                                <div>
                                    <label className="block text-gray-700 text-xs font-medium mb-1">Estilo</label>
                                    <select name="imageStyle" value={config.imageStyle} onChange={handleInputChange} className="w-full px-2 py-1 border border-gray-300 rounded text-sm bg-white">
                                        {IMAGE_STYLE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-gray-700 text-xs font-medium mb-1">Quantidade</label>
                                    <input type="number" name="imageCount" min="1" max="8" value={config.imageCount} onChange={handleInputChange} className="w-full px-2 py-1 border border-gray-300 rounded text-sm"/>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                
                <div className="text-xs text-gray-500 pt-2">
                    <i className="fas fa-info-circle mr-1"></i> Todo conteúdo gerado é original. Pesquisas na internet são usadas apenas como referência.
                </div>

                <button type="submit" disabled={isLoading || !currentApiKey || isStabilityWithMissingKey}
                    className="w-full gradient-bg text-white py-3 px-4 rounded-md font-medium hover:opacity-90 transition duration-200 flex items-center justify-center disabled:opacity-60 disabled:cursor-not-allowed">
                    {isLoading ? <><i className="fas fa-spinner fa-spin mr-2"></i> Gerando Artigo...</> : <><i className="fas fa-magic mr-2"></i> Gerar Artigo</>}
                </button>
            </form>
            <style>{`
                .gradient-bg { background: linear-gradient(135deg, #6B46C1 0%, #4299E1 100%); }
                .range-thumb::-webkit-slider-thumb { background: #6B46C1; }
                .range-thumb::-moz-range-thumb { background: #6B46C1; }
                @keyframes fade-in { 0% { opacity: 0; transform: translateY(-5px); } 100% { opacity: 1; transform: translateY(0); } }
                .animate-fade-in { animation: fade-in 0.3s ease-out; }
            `}</style>
        </div>
    );
};

export default ArticleForm;
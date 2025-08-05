
export const handleApiError = (error: any, providerName: string): Error => {
    let errorMessage = `Erro desconhecido da API ${providerName}.`;

    // Estrutura de erro da OpenAI, DeepSeek, e outras APIs compatíveis
    if (error && typeof error === 'object' && 'error' in error && typeof error.error === 'object' && error.error !== null) {
        const errObj = error.error;
        const message = String(errObj.message || '').toLowerCase();
        const type = String(errObj.type || '').toLowerCase();
        const code = String(errObj.code || '').toLowerCase();

        if (code === 'insufficient_quota' || type === 'insufficient_quota' || message.includes('exceeded your current quota')) {
            errorMessage = `Você excedeu sua cota de uso para a API ${providerName}. Por favor, verifique seu plano e detalhes de faturamento.`;
        } else if (code === 'invalid_api_key' || message.includes('invalid_api_key') || message.includes('incorrect api key') || (type === 'invalid_request_error' && message.includes('api key'))) {
             errorMessage = `A chave de API fornecida para ${providerName} é inválida ou expirou.`;
        } else if (code === 'rate_limit_exceeded' || message.includes('rate_limit_exceeded') || message.includes('rate limit')) {
            errorMessage = `Você excedeu o limite de requisições para a API ${providerName}. Por favor, aguarde e tente novamente.`;
        } else {
             errorMessage = `Erro da API ${providerName}: ${errObj.message || 'Ocorreu um erro não especificado.'}`;
        }
    } else if (error instanceof Error) {
        // Erros genéricos ou de outras fontes
        errorMessage = error.message;
    }
    
    return new Error(errorMessage);
};

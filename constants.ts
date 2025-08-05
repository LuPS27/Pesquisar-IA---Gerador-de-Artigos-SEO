
export const AI_PROVIDER_OPTIONS = [
    { 
        value: 'google-gemini', 
        label: 'Google Gemini', 
        keyName: 'Google Gemini', 
        placeholder: 'Insira sua chave API do Google Gemini',
        capabilities: { research: true, images: true }
    },
    { 
        value: 'openai', 
        label: 'OpenAI (GPT + DALL-E)', 
        keyName: 'OpenAI', 
        placeholder: 'Insira sua chave API da OpenAI (sk-...)',
        capabilities: { research: true, images: true }
    },
    { 
        value: 'deepseek', 
        label: 'DeepSeek', 
        keyName: 'DeepSeek', 
        placeholder: 'Insira sua chave API da DeepSeek',
        capabilities: { research: true, images: false }
    },
    { 
        value: 'stability-ai', 
        label: 'Stability AI', 
        keyName: 'Stability AI', 
        placeholder: 'Insira sua chave API da Stability AI',
        capabilities: { research: false, images: true } // Simulado, mas a capacidade existe
    },
    { 
        value: 'grok', 
        label: 'Grok', 
        keyName: 'Grok', 
        placeholder: 'Insira sua chave API da Grok',
        capabilities: { research: false, images: false }
    },
];

export const AUDIENCE_OPTIONS = [
    { value: 'amantes de fitness', label: 'Amantes de fitness' },
    { value: 'aposentados', label: 'Aposentados' },
    { value: 'artistas e criativos', label: 'Artistas e criativos' },
    { value: 'chefs de cozinha', label: 'Chefs de cozinha' },
    { value: 'diy (faça você mesmo)', label: 'DIY (Faça você mesmo)' },
    { value: 'donas de casa', label: 'Donas de casa' },
    { value: 'donos de pet', label: 'Donos de pet' },
    { value: 'empreendedores', label: 'Empreendedores' },
    { value: 'entusiastas de tecnologia', label: 'Entusiastas de tecnologia' },
    { value: 'estudantes', label: 'Estudantes' },
    { value: 'gamers', label: 'Gamers' },
    { value: 'iniciantes em finanças', label: 'Iniciantes em finanças' },
    { value: 'iniciantes no marketing digital', label: 'Iniciantes no marketing digital' },
    { value: 'investidores', label: 'Investidores' },
    { value: 'jovens adultos', label: 'Jovens adultos' },
    { value: 'mães solo', label: 'Mães solo' },
    { value: 'pais de primeira viagem', label: 'Pais de primeira viagem' },
    { value: 'pequenos empresários', label: 'Pequenos empresários' },
    { value: 'profissionais de marketing', label: 'Profissionais de marketing' },
    { value: 'profissionais de saúde', label: 'Profissionais de saúde' },
    { value: 'viajantes', label: 'Viajantes' },
    { value: 'outros', label: 'Outros' },
];

export const TONE_OPTIONS = [
    { value: 'amigável', label: 'Amigável' },
    { value: 'cético', label: 'Cético' },
    { value: 'empático', label: 'Empático' },
    { value: 'entusiasmado', label: 'Entusiasmado' },
    { value: 'humorístico', label: 'Humorístico' },
    { value: 'informativo', label: 'Informativo' },
    { value: 'inspirador', label: 'Inspirador' },
    { value: 'motivacional', label: 'Motivacional' },
    { value: 'persuasivo', label: 'Persuasivo' },
    { value: 'profissional', label: 'Profissional' },
    { value: 'sério', label: 'Sério' },
    { value: 'técnico', label: 'Técnico' },
];

export const IMAGE_STYLE_OPTIONS = [
    'Realista',
    'Ilustração',
    'Fotográfico',
    '3D',
    'Minimalista',
    'Arte Digital',
];
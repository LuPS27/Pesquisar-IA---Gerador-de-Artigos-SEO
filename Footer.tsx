
import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="bg-gray-800 text-white py-6 mt-12">
            <div className="container mx-auto px-4">
                <div className="text-center">
                    <h3 className="text-lg font-semibold">Pesquisar IA - Gerador de Artigos SEO</h3>
                    <p className="text-sm text-gray-400">Crie conteúdos otimizados com IA em minutos</p>
                </div>
                <div className="border-t border-gray-700 mt-6 pt-6 text-sm text-gray-400 text-center">
                    © {new Date().getFullYear()} Gerador de Artigos SEO. Todos os direitos reservados.
                </div>
            </div>
        </footer>
    );
};

export default Footer;

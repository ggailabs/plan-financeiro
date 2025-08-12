import React, { useState } from 'react';
import RodaDaVidaChart from '../components/RodaDaVida/RodaDaVidaChart';

const RodaDaVida: React.FC = () => {
  const [showComparison, setShowComparison] = useState(false);
  const [currentScores, setCurrentScores] = useState({
    mentalidadeEnriquecedora: 1,
    sonhosMetasFinanceiras: 1,
    geracaoRendaAtiva: 1,
    geracaoRendaPoupada: 1,
    geracaoRendaPassiva: 1,
    gestaoFinanceira: 1,
    bomUsoCartao: 1,
    dominioTecnologias: 1,
    reservaDaPaz: 1,
    gestaoPatrimonial: 1,
  });

  const [previousScores] = useState({
    mentalidadeEnriquecedora: 1,
    sonhosMetasFinanceiras: 1,
    geracaoRendaAtiva: 1,
    geracaoRendaPoupada: 1,
    geracaoRendaPassiva: 1,
    gestaoFinanceira: 1,
    bomUsoCartao: 1,
    dominioTecnologias: 1,
    reservaDaPaz: 1,
    gestaoPatrimonial: 1,
  });

  const categories = [
    {
      key: 'mentalidadeEnriquecedora',
      subject: '1. ME',
      fullName: 'Mentalidade Enriquecedora',
      description: 'Consegue ver riqueza e oportunidades de enriquecimento material e integral na maior parte do tempo, consegue perceber pensamentos detratores e questioná-los, consegue sonhar grande e sente que a riqueza é pra você.',
    },
    {
      key: 'sonhosMetasFinanceiras',
      subject: '2. S&MF',
      fullName: 'Sonhos e Metas Financeiras',
      description: 'Planos estabelecidos e conectados aos valores humanos para curto, médio e longo prazo.',
    },
    {
      key: 'geracaoRendaAtiva',
      subject: '3. GRA',
      fullName: 'Geração de Renda Ativa',
      description: 'Sua hora de trabalho já está adequada a sua entrega de trabalho, há disposição para outras fontes de renda como desapegos, cashback, etc.',
    },
    {
      key: 'geracaoRendaPoupada',
      subject: '4. GRPOU',
      fullName: 'Geração de Renda Poupada',
      description: 'Revisa periodicamente seus custos e já eliminou possíveis ralos, fazendo sempre escolhas inteligentes.',
    },
    {
      key: 'geracaoRendaPassiva',
      subject: '5. GRPAS',
      fullName: 'Geração de Renda Passiva',
      description: 'Já investe e faz o dinheiro trabalhar por você.',
    },
    {
      key: 'gestaoFinanceira',
      subject: '6. GFE',
      fullName: 'Gestão Financeira Equilibrada',
      description: 'Já sabe gerir o seu dinheiro e sabe seu custo essencial, seu valor de reserva, seus ativos e passivos.',
    },
    {
      key: 'bomUsoCartao',
      subject: '7. BUCD',
      fullName: 'Bom Uso do Cartão de Crédito e do Dinheiro',
      description: 'Já sabe fazer dinheiro com suas compras do dia a dia e sabe tomar boas decisões para o seu dinheiro (pix, cartão - à vista ou parcelado).',
    },
    {
      key: 'dominioTecnologias',
      subject: '8. DTF',
      fullName: 'Domínio das Tecnologias Financeiras',
      description: 'Já sabe usar banco digital, corretora de valor e ativar meios de proteção contra fraudes financeiras.',
    },
    {
      key: 'reservaDaPaz',
      subject: '9. RP',
      fullName: 'Reserva da Paz',
      description: 'Tem reserva da paz concluída de acordo com seu atual perfil financeiro.',
    },
    {
      key: 'gestaoPatrimonial',
      subject: '10. GPS',
      fullName: 'Gestão Patrimonial e Sucessória',
      description: 'Sabe a importância de ter plano de saúde e seguros, sabe quando deve ter uma previdência privada e sabe compor sua carteira de investimentos para atingir seus objetivos de vida.',
    },
  ];

  const chartData = categories.map((category) => ({
    subject: category.subject,
    fullName: category.fullName,
    antes: previousScores[category.key as keyof typeof previousScores],
    depois: currentScores[category.key as keyof typeof currentScores],
  }));

  const handleScoreChange = (key: string, value: number) => {
    setCurrentScores((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const averageScore = Object.values(currentScores).reduce((sum, score) => sum + score, 0) / 10;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Roda da Vida Financeira</h1>
          <p className="text-gray-600">
            Avalie seu desenvolvimento financeiro em 10 quesitos fundamentais
          </p>
        </div>
        
        <div className="flex items-center space-x-4 mt-4 sm:mt-0">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={showComparison}
              onChange={(e) => setShowComparison(e.target.checked)}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Mostrar comparação</span>
          </label>
        </div>
      </div>

      {/* Score Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-multiplique text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Pontuação Média</h3>
          <div className="text-3xl font-bold text-multiplique-primary">
            {averageScore.toFixed(1)}/10
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
            <div
              className="bg-multiplique-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${(averageScore / 10) * 100}%` }}
            />
          </div>
        </div>

        <div className="card-multiplique text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Pontos Fortes</h3>
          <div className="text-2xl font-bold text-green-600">
            {Object.values(currentScores).filter(score => score >= 7).length}
          </div>
          <p className="text-sm text-gray-600 mt-2">Quesitos com nota ≥ 7</p>
        </div>

        <div className="card-multiplique text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Oportunidades</h3>
          <div className="text-2xl font-bold text-orange-600">
            {Object.values(currentScores).filter(score => score <= 5).length}
          </div>
          <p className="text-sm text-gray-600 mt-2">Quesitos com nota ≤ 5</p>
        </div>
      </div>

      {/* Chart and Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart */}
        <div className="card-multiplique">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Visualização da Roda da Vida
          </h3>
          <RodaDaVidaChart data={chartData} showComparison={showComparison} />
          
          {showComparison && (
            <div className="flex justify-center space-x-6 mt-4">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-gray-400 rounded mr-2"></div>
                <span className="text-sm text-gray-600">Antes</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-orange-500 rounded mr-2"></div>
                <span className="text-sm text-gray-600">Depois</span>
              </div>
            </div>
          )}
        </div>

        {/* Score Input Form */}
        <div className="card-multiplique">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Avalie cada quesito (1 a 10)
          </h3>
          <p className="text-sm text-gray-600 mb-6">
            <strong>10 = Alto desempenho</strong> • <strong>1 = Baixo desempenho</strong>
          </p>
          
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {categories.map((category) => (
              <div key={category.key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-900">
                    {category.subject} - {category.fullName}
                  </label>
                  <span className="text-lg font-bold text-multiplique-primary">
                    {currentScores[category.key as keyof typeof currentScores]}
                  </span>
                </div>
                
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={currentScores[category.key as keyof typeof currentScores]}
                  onChange={(e) => handleScoreChange(category.key, Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
                
                <p className="text-xs text-gray-500 leading-tight">
                  {category.description}
                </p>
              </div>
            ))}
          </div>
          
          <div className="mt-6 pt-4 border-t border-gray-200">
            <button className="btn-primary w-full">
              Salvar Avaliação
            </button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="card-multiplique">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Entenda cada quesito da Roda da Vida
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((category) => (
            <div key={category.key} className="border-l-4 border-multiplique-primary pl-4">
              <h4 className="font-semibold text-gray-900 mb-1">
                {category.subject} - {category.fullName}
              </h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                {category.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RodaDaVida;
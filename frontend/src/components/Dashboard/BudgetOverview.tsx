import React from 'react';

interface BudgetCategory {
  name: string;
  spent: number;
  budget: number;
}

interface BudgetOverviewProps {
  categories: BudgetCategory[];
}

const BudgetOverview: React.FC<BudgetOverviewProps> = ({ categories }) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage <= 50) return 'bg-green-500';
    if (percentage <= 80) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getProgressBgColor = (percentage: number) => {
    if (percentage <= 50) return 'bg-green-100';
    if (percentage <= 80) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="card-multiplique">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Orçamento por Categoria</h3>
        <a
          href="/budgets"
          className="text-sm text-multiplique-primary hover:text-multiplique-dark font-medium"
        >
          Gerenciar
        </a>
      </div>

      <div className="space-y-4">
        {categories.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Nenhum orçamento configurado</p>
            <p className="text-sm text-gray-400 mt-1">
              Configure seus orçamentos para acompanhar seus gastos
            </p>
          </div>
        ) : (
          categories.map((category, index) => {
            const percentage = category.budget > 0 ? (category.spent / category.budget) * 100 : 0;
            const isOverBudget = percentage > 100;

            return (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">{category.name}</span>
                  <span className="text-sm text-gray-600">
                    {formatCurrency(category.spent)} / {formatCurrency(category.budget)}
                  </span>
                </div>
                
                <div className={`w-full rounded-full h-2 ${getProgressBgColor(percentage)}`}>
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(percentage)}`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  />
                </div>
                
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`font-medium ${
                      isOverBudget ? 'text-red-600' : 'text-gray-600'
                    }`}
                  >
                    {percentage.toFixed(1)}% usado
                  </span>
                  {isOverBudget && (
                    <span className="text-red-600 font-medium">
                      Excedeu em {formatCurrency(category.spent - category.budget)}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default BudgetOverview;
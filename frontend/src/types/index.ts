export interface User {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string;
}

export interface Transaction {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  description: string;
  date: string;
  category?: string;
  categoryId?: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'INCOME' | 'EXPENSE';
}

export interface Budget {
  id: string;
  categoryId: string;
  category?: Category;
  amount: number;
  month: number;
  year: number;
}

export interface DashboardSummary {
  summary: {
    month: number;
    year: number;
    totalIncome: number;
    totalExpense: number;
    balance: number;
  };
  categories: Array<{
    spent: number;
    budget: number;
    name: string;
  }>;
  recentTransactions: Transaction[];
}

export interface RodaDaVidaEntry {
  id: string;
  date: string;
  mentalidadeEnriquecedora: number;
  sonhosMetasFinanceiras: number;
  geracaoRendaAtiva: number;
  geracaoRendaPoupada: number;
  geracaoRendaPassiva: number;
  gestaoFinanceira: number;
  bomUsoCartao: number;
  dominioTecnologias: number;
  reservaDaPaz: number;
  gestaoPatrimonial: number;
}

export interface Investment {
  id: string;
  type: string;
  description: string;
  initialValue: number;
  purchaseDate: string;
}

export interface FinancialGoal {
  id: string;
  description: string;
  targetAmount: number;
  deadline: string;
}
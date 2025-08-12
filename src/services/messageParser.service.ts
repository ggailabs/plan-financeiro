import { TransactionType } from '@prisma/client';

interface ParsedMessage {
  amount: number;
  description: string;
  categoryGuess?: string | undefined;
  type: TransactionType;
  date?: Date | undefined;
}

/**
 * Serviço para analisar e extrair informações de mensagens do WhatsApp
 * Exemplos de mensagens:
 * - "150,00 supermercado pago cartao credito"
 * - "recebi 1500 salario"
 * - "gastei 50 reais com uber"
 */
export class MessageParserService {
  /**
   * Analisa uma mensagem e extrai informações financeiras
   * @param message Texto da mensagem do WhatsApp
   * @returns Objeto com as informações extraídas
   */
  public parseMessage(message: string): ParsedMessage {
    const words = message.toLowerCase().split(/\s+/);
    
    // Verificar se há palavras-chave de receita
    const isIncome = this.hasIncomeKeywords(words);
    
    // Extrair valor monetário
    const amount = this.extractAmount(message);
    
    // Extrair descrição
    const description = this.extractDescription(message) || "";
    
    // Tentar adivinhar a categoria
    const categoryGuess = this.guessCategoryFromMessage(message);
    
    // Extrair data (se presente)
    const date = this.extractDate(message);
    
    return {
      amount,
      description,
      categoryGuess,
      type: isIncome ? TransactionType.INCOME : TransactionType.EXPENSE,
      ...(date && { date })
    };
  }
  
  /**
   * Verifica se há palavras-chave de receita
   */
  private hasIncomeKeywords(words: string[]): boolean {
    const incomeKeywords = ['recebi', 'receita', 'salário', 'salario', 'entrada', 'ganho', 'ganhei', 'depósito', 'deposito', 'recebimento'];
    
    return incomeKeywords.some(keyword => words.includes(keyword));
  }
  
  /**
   * Verifica se um texto contém qualquer uma das palavras-chave
   */
  private containsAny(text: string, keywords: string[]): boolean {
    return keywords.some(keyword => text.includes(keyword));
  }
  
  /**
   * Extrai o valor monetário da mensagem
   */
  private extractAmount(message: string): number {
    // Padrões comuns de valores monetários em português
    // - 150,00
    // - 150.00
    // - 150
    // - R$ 150,00
    // - 150 reais
    
    // Remover símbolos de moeda e espaços extras
    let cleanMessage = message.replace(/r\$|\$/g, '').trim();
    
    // Procurar por padrões de números
    const numberPattern = /(\d+[.,]?\d*)/;
    const match = cleanMessage.match(numberPattern);
    
    if (match && match[1]) {
      // Converter para formato numérico (substituindo vírgula por ponto)
      const valueStr = match[1].replace(',', '.');
      return parseFloat(valueStr);
    }
    
    // Valor padrão se não conseguir extrair
    return 0;
  }
  
  /**
   * Extrai a descrição da transação
   */
  private extractDescription(message: string): string {
    // Remover valores monetários, símbolos de moeda e palavras-chave comuns
    let cleanMessage = message
      .replace(/r\$|\$/g, '')
      .replace(/\d+[.,]?\d*/g, '')
      .replace(/reais|recebi|gastei|paguei|comprei|pago|cartao|credito|debito/g, '')
      .trim();
    
    // Se a descrição ficar muito curta, usar parte da mensagem original
    if (cleanMessage.length < 3) {
      // Extrair palavras que não são valores ou símbolos monetários
      const words = message.split(' ')
        .filter(word => !word.match(/^\d+[.,]?\d*$/) && !word.match(/^r\$|\$$/i));
      
      cleanMessage = words.slice(0, 3).join(' ').trim();
    }
    
    return cleanMessage;
  }
  
  /**
   * Tenta adivinhar a categoria com base na descrição
   */
  private guessCategoryFromMessage(message: string): string | undefined {
    const lowerMessage = message.toLowerCase();
    
    // Categorias de despesas
    if (this.containsAny(lowerMessage, ['aliment', 'comid', 'restaurante', 'lanche', 'café', 'mercado', 'super'])) {
      return 'Alimentação';
    }
    
    if (this.containsAny(lowerMessage, ['trans', 'uber', '99', 'táxi', 'ônibus', 'metrô', 'avião', 'trem', 'passagem', 'combustível', 'gasolina', 'diesel', 'etanol'])) {
      return 'Transporte';
    }
    
    if (this.containsAny(lowerMessage, ['aluguel', 'condomínio', 'condominio', 'iptu'])) {
      return 'Habitação';
    }
    
    if (this.containsAny(lowerMessage, ['luz', 'água', 'agua', 'energia', 'gás', 'gas', 'internet', 'fibra', 'starlink', 'telefone'])) {
      return 'Contas';
    }
    
    if (this.containsAny(lowerMessage, ['cinema', 'netflix', 'spotify', 'show', 'teatro'])) {
      return 'Lazer';
    }
    
    // Categorias de receitas
    if (this.containsAny(lowerMessage, ['salário', 'salario', 'pagamento'])) {
      return 'Salário';
    }
    
    if (this.containsAny(lowerMessage, ['freelance', 'freela', 'projeto'])) {
      return 'Freelance';
    }
    
    if (this.containsAny(lowerMessage, ['dividendo', 'juros', 'rendimento', 'investimento'])) {
      return 'Investimentos';
    }
    
    return undefined;
  }
  
  /**
   * Extrai a data da mensagem (se presente)
   */
  private extractDate(message: string): Date | undefined {
    // Padrões de data comuns em português
    // - dia 10
    // - 10/05
    // - 10/05/2023
    // - hoje
    // - ontem
    
    const today = new Date();
    
    // Verificar palavras-chave
    if (message.includes('hoje')) {
      return today;
    }
    
    if (message.includes('ontem')) {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      return yesterday;
    }
    
    // Procurar padrões de data
    const datePattern = /(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/;
    const match = message.match(datePattern);
    
    if (match) {
      const day = parseInt(match[1]!, 10);
      const month = parseInt(match[2]!, 10) - 1; // Meses em JS são 0-indexed
      
      // Se o ano foi especificado
      if (match[3]) {
        let year = parseInt(match[3]!, 10);
        // Ajustar ano de 2 dígitos
        if (year < 100) {
          year += year < 50 ? 2000 : 1900;
        }
        return new Date(year, month, day);
      }
      
      // Se só tem dia e mês, usar o ano atual
      return new Date(today.getFullYear(), month, day);
    }
    
    // Procurar padrão "dia X"
    const dayPattern = /dia (\d{1,2})/i;
    const dayMatch = message.match(dayPattern);
    
    if (dayMatch) {
      const day = parseInt(dayMatch[1]!, 10);
      return new Date(today.getFullYear(), today.getMonth(), day);
    }
    
    return undefined;
  }
}

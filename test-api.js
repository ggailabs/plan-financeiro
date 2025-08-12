#!/usr/bin/env node

import fetch from 'node-fetch';
import { setTimeout } from 'timers/promises';

// Configuração
const API_URL = 'http://localhost:3001';
const TESTS = [
  // Teste básico de saúde da API
  {
    name: 'API Health Check',
    method: 'GET',
    endpoint: '/',
    expected: { status: 200 }
  },
  // Testes de autenticação
  {
    name: 'Auth Routes Check',
    method: 'GET',
    endpoint: '/auth/google',
    expected: { status: 302 } // Redirecionamento esperado
  },
  // Testes de rotas de agente
  {
    name: 'Agent Routes Check',
    method: 'GET',
    endpoint: '/agent/status',
    expected: { status: 401 } // Não autenticado
  },
  // Testes de transações
  {
    name: 'Transactions Routes Check',
    method: 'GET',
    endpoint: '/api/transactions',
    expected: { status: 401 } // Não autenticado
  },
  // Testes de categorias
  {
    name: 'Categories Routes Check',
    method: 'GET',
    endpoint: '/api/categories',
    expected: { status: 401 } // Não autenticado
  }
];

// Cores para o console
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// Função para executar os testes
async function runTests() {
  console.log(`${colors.cyan}=== Testando API em ${API_URL} ===${colors.reset}\n`);
  
  let passed = 0;
  let failed = 0;
  
  for (const test of TESTS) {
    try {
      console.log(`${colors.blue}Testando: ${test.name}${colors.reset}`);
      console.log(`${test.method} ${API_URL}${test.endpoint}`);
      
      const response = await fetch(`${API_URL}${test.endpoint}`, {
        method: test.method,
        headers: {
          'Content-Type': 'application/json'
        },
        redirect: 'manual' // Não seguir redirecionamentos automaticamente
      });
      
      const result = {
        status: response.status,
        statusText: response.statusText
      };
      
      // Verificar se o status corresponde ao esperado
      if (result.status === test.expected.status) {
        console.log(`${colors.green}✓ PASSOU: Status ${result.status} ${result.statusText}${colors.reset}`);
        passed++;
      } else {
        console.log(`${colors.red}✗ FALHOU: Status ${result.status} ${result.statusText} (esperado: ${test.expected.status})${colors.reset}`);
        failed++;
      }
      
      // Tentar obter o corpo da resposta se for JSON
      try {
        if (response.headers.get('content-type')?.includes('application/json')) {
          const body = await response.json();
          console.log('Resposta:', body);
        }
      } catch (e) {
        // Ignorar erros ao tentar ler o corpo
      }
      
    } catch (error) {
      console.log(`${colors.red}✗ ERRO: ${error.message}${colors.reset}`);
      failed++;
    }
    
    console.log(''); // Linha em branco entre testes
    await setTimeout(500); // Pequena pausa entre requisições
  }
  
  // Resumo dos testes
  console.log(`${colors.cyan}=== Resumo dos Testes ===${colors.reset}`);
  console.log(`Total: ${TESTS.length}`);
  console.log(`${colors.green}Passou: ${passed}${colors.reset}`);
  console.log(`${colors.red}Falhou: ${failed}${colors.reset}`);
  
  return { passed, failed };
}

// Executar os testes
runTests()
  .then(({ passed, failed }) => {
    process.exit(failed > 0 ? 1 : 0);
  })
  .catch(error => {
    console.error(`${colors.red}Erro fatal: ${error}${colors.reset}`);
    process.exit(1);
  });

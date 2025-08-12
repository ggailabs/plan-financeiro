import 'dotenv/config';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
const API_URL = process.env.API_URL || 'http://localhost:3001';
const colors = {
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
    reset: '\x1b[0m'
};
async function safeFetch(url, init) {
    const controller = AbortSignal.timeout(7000);
    return fetch(url, { ...init, signal: controller, redirect: 'manual' });
}
async function main() {
    console.log(`${colors.cyan}=== Testes Autenticados de API em ${API_URL} ===${colors.reset}`);
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        console.error(`${colors.red}FALHA: JWT_SECRET não definido no ambiente${colors.reset}`);
        process.exit(1);
    }
    // 1) Garantir usuário de teste
    const email = 'e2e.user@example.com';
    const user = await prisma.user.upsert({
        where: { email },
        update: {},
        create: { email, name: 'E2E User' },
    });
    console.log(`${colors.green}✓ Usuário de teste: ${user.id}${colors.reset}`);
    // 2) Gerar token
    const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: '1h' });
    const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
    };
    let passed = 0;
    let failed = 0;
    // 3) Agent status 200
    try {
        const r = await safeFetch(`${API_URL}/agent/status`, { headers });
        const ok = r.status === 200;
        console.log(ok ? `${colors.green}✓ Agent /agent/status: ${r.status}${colors.reset}` : `${colors.red}✗ Agent /agent/status: ${r.status}${colors.reset}`);
        ok ? passed++ : failed++;
    }
    catch (e) {
        console.error(`${colors.red}✗ Agent /agent/status erro: ${e.message}${colors.reset}`);
        failed++;
    }
    // 4) Criar transação
    let createdId;
    try {
        const payload = {
            type: 'EXPENSE',
            amount: 123.45,
            description: 'E2E despesa',
            date: new Date().toISOString(),
        };
        const r = await safeFetch(`${API_URL}/api/transactions`, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
        });
        const body = await r.json().catch(() => ({}));
        createdId = body?.data?.id || body?.id || body?.transaction?.id;
        const ok = r.status === 201 && !!createdId;
        console.log(ok ? `${colors.green}✓ POST /api/transactions: ${r.status} id=${createdId}${colors.reset}` : `${colors.red}✗ POST /api/transactions: ${r.status}${colors.reset}`);
        ok ? passed++ : failed++;
    }
    catch (e) {
        console.error(`${colors.red}✗ POST /api/transactions erro: ${e.message}${colors.reset}`);
        failed++;
    }
    if (!createdId) {
        console.log(`${colors.yellow}Teste interrompido: não foi possível criar transação.${colors.reset}`);
        console.log(`Resumo: pass=${passed} fail=${failed}`);
        return;
    }
    // 5) Listar transações
    try {
        const r = await safeFetch(`${API_URL}/api/transactions`, { headers });
        const ok = r.status === 200;
        console.log(ok ? `${colors.green}✓ GET /api/transactions: ${r.status}${colors.reset}` : `${colors.red}✗ GET /api/transactions: ${r.status}${colors.reset}`);
        ok ? passed++ : failed++;
    }
    catch (e) {
        console.error(`${colors.red}✗ GET /api/transactions erro: ${e.message}${colors.reset}`);
        failed++;
    }
    // 6) Buscar por ID
    try {
        const r = await safeFetch(`${API_URL}/api/transactions/${createdId}`, { headers });
        const ok = r.status === 200;
        console.log(ok ? `${colors.green}✓ GET /api/transactions/${createdId}: ${r.status}${colors.reset}` : `${colors.red}✗ GET /api/transactions/${createdId}: ${r.status}${colors.reset}`);
        ok ? passed++ : failed++;
    }
    catch (e) {
        console.error(`${colors.red}✗ GET /api/transactions/:id erro: ${e.message}${colors.reset}`);
        failed++;
    }
    // 7) Atualizar (PUT)
    try {
        const r = await safeFetch(`${API_URL}/api/transactions/${createdId}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({ description: 'E2E atualizado', amount: 200 }),
        });
        const ok = r.status === 200;
        console.log(ok ? `${colors.green}✓ PUT /api/transactions/${createdId}: ${r.status}${colors.reset}` : `${colors.red}✗ PUT /api/transactions/${createdId}: ${r.status}${colors.reset}`);
        ok ? passed++ : failed++;
    }
    catch (e) {
        console.error(`${colors.red}✗ PUT /api/transactions/:id erro: ${e.message}${colors.reset}`);
        failed++;
    }
    // 8) Remover (DELETE)
    try {
        const r = await safeFetch(`${API_URL}/api/transactions/${createdId}`, {
            method: 'DELETE',
            headers,
        });
        const ok = r.status === 200 || r.status === 204;
        console.log(ok ? `${colors.green}✓ DELETE /api/transactions/${createdId}: ${r.status}${colors.reset}` : `${colors.red}✗ DELETE /api/transactions/${createdId}: ${r.status}${colors.reset}`);
        ok ? passed++ : failed++;
    }
    catch (e) {
        console.error(`${colors.red}✗ DELETE /api/transactions/:id erro: ${e.message}${colors.reset}`);
        failed++;
    }
    console.log(`${colors.cyan}=== Resumo Autenticado ===${colors.reset}`);
    console.log(`Total: ${passed + failed}`);
    console.log(`Passou: ${passed}`);
    console.log(`Falhou: ${failed}`);
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=e2e-auth-transactions.js.map
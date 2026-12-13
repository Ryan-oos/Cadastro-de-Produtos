// Conexao com o banco Neon - Prova: Cadastro de Produtos
// Autor: Ryan da Silva

import { neon } from '@neondatabase/serverless';

const databaseUrl = process.env.EXPO_PUBLIC_DATABASE_URL;

if (!databaseUrl) {
  throw new Error('Variavel EXPO_PUBLIC_DATABASE_URL nao encontrada no .env');
}

const sql = neon(databaseUrl, {
  disableWarningInBrowsers: true,
});

export async function listarProdutos() {
  return await sql`
    SELECT id, nome, preco
    FROM produtos
    ORDER BY id DESC
  `;
}

export async function salvarProduto(nome, preco) {
  const [criado] = await sql`
    INSERT INTO produtos (nome, preco)
    VALUES (${nome}, ${preco})
    RETURNING id, nome, preco
  `;
  return criado;
}

export async function excluirProduto(id) {
  await sql`
    DELETE FROM produtos
    WHERE id = ${id}
  `;
}

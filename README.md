# Prova - Cadastro de Produtos

Aplicativo em React Native com Expo conectado ao banco PostgreSQL no Neon para cadastro, listagem e exclusao de produtos.

**Autor:** Ryan da Silva

## Tabela no Neon

```sql
CREATE TABLE produtos (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  preco NUMERIC(10,2) NOT NULL
);
```

## Como rodar

1. Instale as dependencias:
   ```bash
   npm install
   ```
2. Copie `.env.example` para `.env` e informe sua connection string do Neon em `EXPO_PUBLIC_DATABASE_URL`.
3. Inicie o projeto:
   ```bash
   npx expo start
   ```

# ProvaP2-

## Produtos Neon

Aplicativo em React Native com Expo para cadastrar, listar e excluir produtos. O app usa uma API Node.js como intermediária para manter a credencial do Neon fora do dispositivo.

### Requisitos

- Node.js 22.13 ou superior (requisito do Expo SDK 58)
- Um projeto Neon
- Expo Go ou emulador Android/iOS

### Preparar o banco Neon

No SQL Editor do Neon, execute:

```sql
CREATE TABLE produtos (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  preco NUMERIC(10,2) NOT NULL
);
```

O arquivo [backend/schema.sql](backend/schema.sql) contém o mesmo esquema.

### Iniciar a API

```powershell
cd backend
Copy-Item .env.example .env
```

Edite `backend/.env` e substitua `DATABASE_URL` pela connection string do Neon. Depois:

```powershell
npm install
npm start
```

A API disponibiliza `GET /api/produtos`, `POST /api/produtos` e `DELETE /api/produtos/:id` na porta 3000.

### Iniciar o app Expo

Na raiz do projeto, copie o exemplo:

```powershell
Copy-Item .env.example .env
```

Edite `.env` e informe o endereço da API:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:3000
```

Troque o IP de exemplo pelo endereço IPv4 do computador na rede local. O celular e o computador precisam estar na mesma rede; no emulador Android, use `http://10.0.2.2:3000`. Reinicie o Expo após alterar `.env`.

```powershell
npm install
npx expo start
```

Escaneie o QR code com o Expo Go. O formulário aceita preços com vírgula ou ponto e duas casas decimais.

### Endpoints

- `GET /api/produtos`: lista os produtos mais recentes primeiro.
- `POST /api/produtos`: recebe `{ "nome": "Produto", "preco": "12.50" }`.
- `DELETE /api/produtos/:id`: exclui o produto indicado.

Configure a connection string apenas em `backend/.env`; não a coloque no app Expo.
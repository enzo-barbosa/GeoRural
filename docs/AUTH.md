# Autenticação

O GeoRural usa sessão por **JWT em cookie httpOnly** e senhas com **Argon2**.
Não há recuperação de senha nem verificação de email (fora do escopo do TCC).

## Variáveis de ambiente

```env
JWT_SECRET_KEY=dev-insecure-secret-change-me-please-32-bytes
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080
AUTH_COOKIE_NAME=georural_access
AUTH_COOKIE_SECURE=false
```

Gere um segredo real:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Em produção/HTTPS, use `AUTH_COOKIE_SECURE=true`.

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/auth/register` | cria conta e inicia a sessão |
| POST | `/api/auth/login` | valida email/senha e inicia a sessão |
| POST | `/api/auth/logout` | apaga o cookie |
| GET | `/api/auth/me` | retorna o usuário autenticado |
| PATCH | `/api/auth/me` | atualiza nome, email e/ou senha |
| DELETE | `/api/auth/me` | exclui a conta e os dados associados |

### Perfil e exclusão de conta

`PATCH /api/auth/me` aceita:

```json
{
  "name": "Novo nome",
  "email": "novo@example.com",
  "current_password": "senha-atual",
  "new_password": "nova-senha"
}
```

- nome e email são opcionais;
- trocar a senha exige `current_password` válido;
- email duplicado retorna 409;
- nome vazio ou só com espaços retorna 422.

`DELETE /api/auth/me` exige a senha atual no corpo:

```json
{ "password": "senha-atual" }
```

- remove análises, áreas, arquivos em `outputs/` e a conta;
- retorna 204 e limpa o cookie;
- retorna 401 se a senha estiver errada;
- retorna **409** se houver análise `queued` ou `running`; nesse caso nada é
  removido. O usuário deve aguardar ou excluir/cancelar os jobs na fila antes.

Exemplo com `curl`:

```bash
curl -c cookies.txt -X POST http://localhost:8000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Teste","email":"teste@example.com","password":"senha1234"}'

curl -b cookies.txt http://localhost:8000/api/auth/me
```

O cookie é `httpOnly`, `SameSite=Lax` e enviado automaticamente pelo navegador
no mesmo site. As rotas de classificação exigem sessão; `/api/health` e
`/api/geocode` continuam públicos.

## Limitações

- JWT é stateless: o logout apaga o cookie, mas não revoga tokens já emitidos.
- Não há rate limiting no login.
- As imagens em `/outputs/...` são servidas apenas para o dono da análise;
  sem sessão retornam 401 e outro usuário recebe 404.
- O frontend usa o proxy do Vite (`/api` e `/outputs`), então o cookie funciona
  em `localhost:5173` sem configuração extra.

# Guia de Deploy Online para Apresentação no IFRS

Este guia mostra como deixar o **SIFRAC** online em um link `https://...` para abrir direto no navegador no computador do IFRS durante a banca.

---

## Opção 1 (Mais fácil — Grátis, 100% pelo navegador): **Render.com**

O repositório possui um [Dockerfile](../Dockerfile) unificado e um [render.yaml](../render.yaml) na raiz que sobem **Frontend Vue 3 + Backend Spring Boot + Banco com dados de exemplo + LDAP de demonstração** em um único serviço gratuito.

### Passo a passo (leva 3 minutos)
1. Acesse **https://render.com** e clique em **Get Started for Free** -> entre com sua conta do **GitHub**.
2. No painel do Render, clique em **New +** (canto superior direito) -> **Blueprint** *(ou **Web Service**)*.
   - Se escolher **Blueprint**: selecione o repositório `thiagoopg/sifrac` e clique em **Apply**. Tudo já vem preenchido automaticamente pelo `render.yaml`!
   - Se escolher **Web Service**: selecione `thiagoopg/sifrac`, deixe **Runtime: Docker**, escolha o plano **Free** e clique em **Deploy Web Service**.
3. Aguarde o primeiro build terminar (~3 a 5 minutos). O Render vai gerar seu link fixo, por exemplo:
   `https://sifrac.onrender.com`

### Dica de ouro para o dia da banca
No plano **Free** do Render, se ninguém acessar o site por 15 minutos, ele entra em modo de espera e o **primeiro** carregamento leva cerca de **40 a 50 segundos** para acordar.
- **5 minutos antes de começar sua apresentação**, abra o link no navegador do computador da sala e já deixe na tela de Login. A partir daí ele responde instantaneamente durante toda a apresentação!

---

## Usuários Prontos para Demonstrar na Banca

Todos já vêm pré-configurados no LDAP de demonstração com a senha **`senha123`**:

| Perfil | Login | Senha | O que demonstrar |
|--------|-------|-------|------------------|
| **ALUNO** | `thiagolima` | `senha123` | Ver progresso no Dashboard, abrir nova solicitação anexando um PDF e clicar em **Emitir Parecer PDF**. |
| **COORDENADOR** | `marceloschmitt` | `senha123` | Avaliar (deferir/indeferir) solicitações pendentes, ver discentes do curso e clicar em **Emitir Parecer PDF** com cabeçalho oficial do IFRS. |
| **ADMIN_CAMPUS** | `coordpoa` | `senha123` | Gerenciar cursos e tipos de hora do Campus Porto Alegre e emitir pareceres. |
| **ADMINISTRADOR** | `admin` | `senha123` | Visão multi-campus, gestão de campi/usuários e tela **Alunos** com botão **Parecer PDF**. |

---

## Opção 2 (Alternativa Docker Compose completo em VM ou PC local)

Se quiser subir com **PostgreSQL + LLDAP + Mailpit** separados em uma VM ou no seu PC com túnel HTTPS Cloudflare:

```bash
docker compose -f docker-compose.prod.yml --profile tunnel up -d --build
docker logs sifrac-prod-tunnel
```

#!/bin/sh
set -e

LLDAP_URL="${LLDAP_URL:-http://lldap:17170}"
ADMIN_USER="${LLDAP_ADMIN_USERNAME:-admin}"
ADMIN_PASS="${LLDAP_LDAP_USER_PASS:-senha123}"
DEMO_PASS="${DEMO_USERS_PASSWORD:-senha123}"

echo "[LLDAP-SEED] Aguardando LLDAP responder em ${LLDAP_URL}..."
MAX_RETRIES=30
COUNT=0
TOKEN=""

while [ $COUNT -lt $MAX_RETRIES ]; do
  RESP=$(curl -s -X POST "${LLDAP_URL}/auth/simple/login" \
    -H "Content-Type: application/json" \
    -d "{\"username\":\"${ADMIN_USER}\",\"password\":\"${ADMIN_PASS}\"}" || true)
  TOKEN=$(printf '%s' "$RESP" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')
  if [ -n "$TOKEN" ]; then
    break
  fi
  COUNT=$((COUNT + 1))
  sleep 2
done

if [ -z "$TOKEN" ]; then
  echo "[LLDAP-SEED] ERRO: Nao foi possivel autenticar no LLDAP."
  exit 1
fi

echo "[LLDAP-SEED] Autenticado com sucesso! Populando usuarios de apresentacao..."

criar_usuario() {
  UID_USER="$1"
  EMAIL_USER="$2"
  NOME_USER="$3"

  curl -s -X POST "${LLDAP_URL}/api/graphql" \
    -H "Authorization: Bearer ${TOKEN}" \
    -H "Content-Type: application/json" \
    -d "{\"query\":\"mutation(\$u:CreateUserInput!){createUser(user:\$u){id}}\",\"variables\":{\"u\":{\"id\":\"${UID_USER}\",\"email\":\"${EMAIL_USER}\",\"displayName\":\"${NOME_USER}\"}}}" >/dev/null || true

  /app/lldap_set_password \
    --base-url "${LLDAP_URL}" \
    --token "${TOKEN}" \
    --username "${UID_USER}" \
    --password "${DEMO_PASS}" >/dev/null

  echo "[LLDAP-SEED] Usuario pronto: ${UID_USER}"
}

criar_usuario "coordpoa" "coord.poa@ifrs.edu.br" "Coordenador de Campus POA"
criar_usuario "marceloschmitt" "marcelo.schmitt@ifrs.edu.br" "Marcelo Augusto Rauh Schmitt"
criar_usuario "thiagolima" "2024009471@aluno.poa.ifrs.edu.br" "Thiago Adriel Oliveira de Lima"
criar_usuario "mariasantos" "maria.santos@ifrs.edu.br" "Maria Silva Santos"
criar_usuario "joaooliveira" "joao.oliveira@ifrs.edu.br" "Joao Pedro Oliveira"
criar_usuario "anaferreira" "ana.ferreira@ifrs.edu.br" "Ana Paula Ferreira"

echo "[LLDAP-SEED] Todos os usuarios de demonstracao foram configurados com sucesso!"

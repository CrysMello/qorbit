#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

mkdir -p qa/.tmp qa/relatorios
export QORBIT_DB_PATH="$ROOT_DIR/qa/.tmp/qa.db"
export MAIL_ENABLED=false
export QORBIT_AI_ENABLED=false
export SPRING_PROFILES_ACTIVE=local
export QORBIT_SUPER_ADMIN_EMAIL=admin@qorbit.local
export QORBIT_SUPER_ADMIN_PASSWORD='Qorbit@Admin#2025!'
export QORBIT_LOCAL_USER_EMAIL=user@qorbit.local
export QORBIT_LOCAL_USER_PASSWORD='Qorbit@2025'

rm -f "$ROOT_DIR/qa/.tmp/qa.db" "$ROOT_DIR/qa/.tmp/qa.db-shm" "$ROOT_DIR/qa/.tmp/qa.db-wal"
rm -f "$ROOT_DIR/qa/app.log"

mvn spring-boot:run > "$ROOT_DIR/qa/app.log" 2>&1 &
APP_PID=$!
echo "$APP_PID" > "$ROOT_DIR/qa/.tmp/app.pid"

for _ in $(seq 1 240); do
  if curl --fail --silent --show-error --output /dev/null --max-time 2 http://localhost:18080/auth/login; then
    echo "Qorbit disponível em http://localhost:18080 (PID $APP_PID)"
    exit 0
  fi
  if ! kill -0 "$APP_PID" 2>/dev/null; then
    cat "$ROOT_DIR/qa/app.log"
    exit 1
  fi
  sleep 1
done

echo "Timeout: /auth/login não respondeu em 4 minutos"
cat "$ROOT_DIR/qa/app.log"
exit 1

#!/usr/bin/env bash
# Reorganizes FiAPI: moves files with git mv and fixes the import paths.
# Deletes nothing. Run from the repo root:  bash reorganize.sh
set -euo pipefail

die() { echo "ERROR: $*" >&2; exit 1; }

[ -f backend/server.js ] && [ -f frontend/src/main.jsx ] || die "run from the FiAPI root (or already reorganized)"
[ -z "$(git status --porcelain --untracked-files=no)" ] || die "commit or stash your changes first"
command -v node >/dev/null || die "node is required"

B=backend
S=backend/src
F=frontend/src

# old path            new path
MOVES="
$B/app.js                                   $S/app.js
$B/server.js                                $S/server.js
$S/routes/v1/index.routes.js                $S/routes.js

$S/config/env.config.js                     $S/config/env.js
$S/schemas/env.schema.js                    $S/config/env.schema.js

$S/config/pool.js                           $S/db/pool.js
$S/lib/postgres.js                          $S/db/postgres.js
$S/config/tables.config.js                  $S/db/tables.js

$S/lib/redis.js                             $S/redis/client.js
$S/lib/cache.js                             $S/redis/cache.js
$S/config/cacheKeys.js                      $S/redis/keys.js
$S/middlewares/rateLimiter.middleware.js    $S/redis/rateLimit.js

$S/middlewares/asyncHandler.middleware.js   $S/middlewares/asyncHandler.js
$S/middlewares/auth.middleware.js           $S/middlewares/auth.js
$S/middlewares/errorHandler.middleware.js   $S/middlewares/errorHandler.js
$S/middlewares/errorLogger.middleware.js    $S/middlewares/errorLogger.js
$S/middlewares/requestLogger.middleware.js  $S/middlewares/requestLogger.js
$S/middlewares/validate.middleware.js       $S/middlewares/validate.js

$S/routes/v1/auth.routes.js                 $S/modules/auth/auth.routes.js
$S/controllers/auth.controller.js           $S/modules/auth/auth.controller.js
$S/services/auth.service.js                 $S/modules/auth/auth.service.js

$S/routes/v1/user.routes.js                 $S/modules/users/users.routes.js
$S/controllers/user.controller.js           $S/modules/users/users.controller.js
$S/services/user.service.js                 $S/modules/users/users.service.js
$S/schemas/user.schema.js                   $S/modules/users/users.schema.js

$S/routes/v1/account.routes.js              $S/modules/accounts/accounts.routes.js
$S/controllers/account.controller.js        $S/modules/accounts/accounts.controller.js
$S/services/account.service.js              $S/modules/accounts/accounts.service.js
$S/schemas/account.schema.js                $S/modules/accounts/accounts.schema.js
$S/services/pin.service.js                  $S/modules/accounts/pin.js
$S/services/rib.service.js                  $S/modules/accounts/rib.js

$S/routes/v1/transaction.routes.js          $S/modules/transactions/transactions.routes.js
$S/controllers/transaction.controller.js    $S/modules/transactions/transactions.controller.js
$S/services/transaction.service.js          $S/modules/transactions/transactions.service.js
$S/schemas/transaction.schema.js            $S/modules/transactions/transactions.schema.js

$F/api.js                                   $F/api/api.js
$F/Field.jsx                                $F/components/Field.jsx
$F/Dashboard.jsx                            $F/pages/Dashboard.jsx
$F/index.css                                $F/styles/index.css
$F/fromData.jsx                             $F/utils/fromData.jsx
"

# 1. check everything BEFORE moving anything
while read -r from to; do
  [ -z "$from" ] && continue
  [ -f "$from" ] || die "missing file: $from"
  [ ! -e "$to" ] || die "destination already exists: $to"
done <<< "$MOVES"

# 2. move (git mv keeps history)
while read -r from to; do
  [ -z "$from" ] && continue
  mkdir -p "$(dirname "$to")"
  git mv "$from" "$to"
done <<< "$MOVES"

# 3. fix relative imports and the paths to server.js
MOVES="$MOVES" node --input-type=module << 'JS'
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
const p = path.posix;

const moved = new Map(process.env.MOVES.trim().split("\n")
  .filter((l) => l.trim()).map((l) => l.trim().split(/\s+/)));
const original = new Map([...moved].map(([a, b]) => [b, a]));
const files = execSync("git ls-files backend frontend", { encoding: "utf8" })
  .split("\n").filter((f) => /\.(js|jsx)$/.test(f));
const existed = new Set([...files.map((f) => original.get(f) ?? f), ...moved.keys()]);

for (const file of files) {
  const oldFile = original.get(file) ?? file;
  const text = fs.readFileSync(file, "utf8");
  const next = text.replace(
    /(\bfrom\s*|\bimport\s*\(?\s*)(["'])(\.{1,2}\/[^"']+)\2/g,
    (match, head, quote, spec) => {
      const base = p.join(p.dirname(oldFile), spec);
      const ext = ["", ".js", ".jsx"].find((e) => existed.has(base + e));
      if (ext === undefined) return match;
      const target = moved.get(base + ext) ?? base + ext;
      let rel = p.relative(p.dirname(file), target);
      if (ext) rel = rel.slice(0, -ext.length); // keep extensionless style
      if (!rel.startsWith(".")) rel = "./" + rel;
      return head + quote + rel + quote;
    },
  );
  if (next !== text) fs.writeFileSync(file, next);
}

const edit = (file, from, to) => {
  if (!fs.existsSync(file)) return;
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replaceAll(from, to));
};
edit("package.json", "nodemon server.js", "nodemon src/server.js");
edit("README.md", "nodemon server.js", "nodemon src/server.js");
edit("backend/package.json", '"main": "index.js"', '"main": "src/server.js"');
JS

# 4. new folders for later
for d in "$S/db/migrations" backend/tests; do
  mkdir -p "$d" && touch "$d/.gitkeep"
done

# 5. example env file (names only, no real secrets)
[ -e backend/.env.example ] || cat > backend/.env.example << 'ENV'
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=
DB_NAME=fiapi
DEFAULT_DB=postgres
REDIS_URL=redis://127.0.0.1:6379
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
COOKIE_SECRET=
BANK_CODE=000
BRANCH_CODE=000
RIB_CHECK_KEY=00
DEFAULT_CURRENCY=MAD
ENV

git add -A backend frontend package.json README.md
echo "Done. Review with:  git diff --staged --stat"

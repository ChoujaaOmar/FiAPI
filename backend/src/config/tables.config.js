const usersTable = `
    CREATE TABLE IF NOT EXISTS users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    cin VARCHAR(50) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    num_accounts INT DEFAULT 0,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
`;

const accountsTable = `
    CREATE TABLE IF NOT EXISTS accounts (
    acc_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nickname VARCHAR(50) NOT NULL,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
    bank_code VARCHAR(3) GENERATED ALWAYS AS (LEFT(rib,3)) STORED,
    rib VARCHAR(24) UNIQUE NOT NULL,
    balance NUMERIC(15, 2) NOT NULL DEFAULT 0.00 CHECK (balance >= 0),
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CLOSED','BLOCKED' ,'FROZEN')),
    currency VARCHAR(3) DEFAULT 'MAD' NOT NULL,
    pin_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (nickname, user_id)
    );
`;

const transactionsTable = `
    CREATE TABLE IF NOT EXISTS transactions (
    tran_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_acc_id UUID REFERENCES accounts(acc_id) ON DELETE SET NULL, -- NULL for external deposits
    receiver_acc_id UUID REFERENCES accounts(acc_id) ON DELETE SET NULL,   -- NULL for external withdrawals
    type VARCHAR(20) NOT NULL CHECK (type IN ('DEPOSIT', 'WITHDRAWAL', 'TRANSFER', 'FEE', 'REVERSAL')),
    amount NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
`;

const refrechTokenTable = `
    CREATE TABLE IF NOT EXISTS refresh_tokens (

    token_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID  NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,

    expires_at TIMESTAMPTZ NOT NULL,
    replaced_by_token_id UUID REFERENCES refresh_tokens(token_id) ON DELETE SET NULL,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    revoked_at TIMESTAMPTZ,
    revoked_reason TEXT,

    CONSTRAINT token_hash_not_empty CHECK(token_hash <> '')


    )
`;

const indexes = [
  "CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON accounts(user_id);",
  "CREATE INDEX IF NOT EXISTS idx_transactions_sender_account ON transactions(sender_acc_id);",
  "CREATE INDEX IF NOT EXISTS idx_transactions_receiver_account ON transactions(receiver_acc_id);",

  "CREATE INDEX IF NOT EXISTS idx_refresh_tokens_hash ON refresh_tokens(token_hash)",
  "CREATE INDEX IF NOT EXISTS idx_refresh_tokens_hash ON refresh_tokens(user_id)",
  "CREATE INDEX IF NOT EXISTS idx_refresh_tokens_hash ON refresh_tokens(expires_at)"
];

export { usersTable, accountsTable, transactionsTable, refrechTokenTable, indexes };

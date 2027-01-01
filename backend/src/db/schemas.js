const usersTable = `
    CREATE TABLE IF NOT EXISTS users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_name TEXT NOT NULL CHECK(length(user_name) <= 100 ),
    user_name_updated_at TIMESTAMPTZ,
    email TEXT UNIQUE NOT NULL CHECK(length(email) <= 255 ),
    email_updated_at TIMESTAMPTZ,
    cin TEXT UNIQUE NOT NULL CHECK(length(cin) <= 50),
    is_active BOOLEAN DEFAULT TRUE,
    num_accounts INT DEFAULT 0,
    password_hash TEXT NOT NULL CHECK(length(password_hash) <= 255),
    password_updated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    );
`;

const accountsTable = `
    CREATE TABLE IF NOT EXISTS accounts (
    acc_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nickname TEXT NOT NULL CHECK(length(nickname) <= 55),
    nickname_updated_at TIMESTAMPTZ,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
    bank_code TEXT GENERATED ALWAYS AS (LEFT(rib,3)) STORED CHECK(length(bank_code) <= 3),
    rib TEXT UNIQUE NOT NULL CHECK(length(rib) <= 24),
    balance NUMERIC(15, 2) NOT NULL DEFAULT 0.00 CHECK (balance >= 0 AND MOD(balance, 100) = 0),
    status TEXT DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CLOSED','BLOCKED' ,'FROZEN')) CHECK(length(status) <= 20),
    currency TEXT DEFAULT 'MAD' NOT NULL CHECK(length(currency) <= 3),
    pin_hash TEXT NOT NULL CHECK(length(pin_hash) <= 255),
    pin_updated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (nickname, user_id)
    );
`;

const triggersAndFunctions = `
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION enforce_users_change_limits()
RETURNS TRIGGER AS $$
DECLARE
  cooldown INTERVAL := INTERVAL '15 days';
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.user_name IS DISTINCT FROM OLD.user_name THEN
      IF OLD.user_name_updated_at IS NOT NULL
         AND CURRENT_TIMESTAMP < OLD.user_name_updated_at + cooldown THEN
        RAISE EXCEPTION 'Username can only be updated once every 15 days'
          USING ERRCODE = 'P0001',
                CONSTRAINT = 'user_name',
                DETAIL = to_char(OLD.user_name_updated_at + cooldown, 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
      END IF;
      NEW.user_name_updated_at = CURRENT_TIMESTAMP;
    END IF;

    IF NEW.email IS DISTINCT FROM OLD.email THEN
      IF OLD.email_updated_at IS NOT NULL
         AND CURRENT_TIMESTAMP < OLD.email_updated_at + cooldown THEN
        RAISE EXCEPTION 'email can only be updated once every 15 days'
          USING ERRCODE = 'P0001',
                CONSTRAINT = 'email',
                DETAIL = to_char(OLD.email_updated_at + cooldown, 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
      END IF;
      NEW.email_updated_at = CURRENT_TIMESTAMP;
    END IF;

    IF NEW.password_hash IS DISTINCT FROM OLD.password_hash THEN
      IF OLD.password_updated_at IS NOT NULL
         AND CURRENT_TIMESTAMP < OLD.password_updated_at + cooldown THEN
        RAISE EXCEPTION 'Password can only be updated once every 15 days'
          USING ERRCODE = 'P0001',
                CONSTRAINT = 'password_hash',
                DETAIL = to_char(OLD.password_updated_at + cooldown, 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
      END IF;
      NEW.password_updated_at = CURRENT_TIMESTAMP;
    END IF;
  END IF;

  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION enforce_accounts_change_limits()
RETURNS TRIGGER AS $$
DECLARE
  cooldown INTERVAL := INTERVAL '15 days';
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.nickname IS DISTINCT FROM OLD.nickname THEN
      IF OLD.nickname_updated_at IS NOT NULL
         AND CURRENT_TIMESTAMP < OLD.nickname_updated_at + cooldown THEN
        RAISE EXCEPTION 'Nickname can only be updated once every 15 days'
          USING ERRCODE = 'P0001',
                CONSTRAINT = 'nickname',
                DETAIL = to_char(OLD.nickname_updated_at + cooldown, 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
      END IF;
      NEW.nickname_updated_at = CURRENT_TIMESTAMP;
    END IF;

    IF NEW.pin_hash IS DISTINCT FROM OLD.pin_hash THEN
      IF OLD.pin_updated_at IS NOT NULL
         AND CURRENT_TIMESTAMP < OLD.pin_updated_at + cooldown THEN
        RAISE EXCEPTION 'Pin can only be updated once every 15 days'
          USING ERRCODE = 'P0001',
                CONSTRAINT = 'pin_hash',
                DETAIL = to_char(OLD.pin_updated_at + cooldown, 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
      END IF;
      NEW.pin_updated_at = CURRENT_TIMESTAMP;
    END IF;
  END IF;

  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_update_limits ON users;
DROP TRIGGER IF EXISTS trg_users_write_limits ON users;
CREATE TRIGGER trg_users_write_limits
BEFORE INSERT OR UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION enforce_users_change_limits();

DROP TRIGGER IF EXISTS trg_accounts_pin_limit ON accounts;
DROP TRIGGER IF EXISTS trg_accounts_write_limits ON accounts;
CREATE TRIGGER trg_accounts_write_limits
BEFORE INSERT OR UPDATE ON accounts
FOR EACH ROW
EXECUTE FUNCTION enforce_accounts_change_limits();

DROP TRIGGER IF EXISTS trg_transactions_updated_at ON transactions;
CREATE TRIGGER trg_transactions_updated_at
BEFORE INSERT OR UPDATE ON transactions
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_refresh_tokens_updated_at ON refresh_tokens;
CREATE TRIGGER trg_refresh_tokens_updated_at
BEFORE INSERT OR UPDATE ON refresh_tokens
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
`;

const transactionsTable = `
    CREATE TABLE IF NOT EXISTS transactions (
    tran_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_acc_id UUID REFERENCES accounts(acc_id) ON DELETE SET NULL,
    receiver_acc_id UUID REFERENCES accounts(acc_id) ON DELETE SET NULL,
    type TEXT NOT NULL CHECK (type IN ('DEPOSIT', 'WITHDRAWAL', 'TRANSFER', 'FEE', 'REVERSAL')) CHECK(length(type) <= 20),
    amount NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    );
`;

const refrechTokenTable = `
    CREATE TABLE IF NOT EXISTS refresh_tokens (
    token_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    replaced_by_token_id UUID REFERENCES refresh_tokens(token_id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMPTZ,
    revoked_reason TEXT,
    CONSTRAINT token_hash_not_empty CHECK(token_hash <> '')
    );
`;

const indexes = [
  "CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON accounts(user_id);",
  "CREATE INDEX IF NOT EXISTS idx_transactions_sender_account ON transactions(sender_acc_id);",
  "CREATE INDEX IF NOT EXISTS idx_transactions_receiver_account ON transactions(receiver_acc_id);",
  "CREATE INDEX IF NOT EXISTS idx_refresh_tokens_hash ON refresh_tokens(token_hash);",
  "CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);",
  "CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);",
];

export {
  usersTable,
  accountsTable,
  transactionsTable,
  refrechTokenTable,
  indexes,
  triggersAndFunctions,
};

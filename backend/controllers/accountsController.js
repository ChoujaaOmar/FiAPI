const bcrypt = require("bcrypt");
const { query } = require("../config/dbConnections");

const send = require("../utils/response");

const createAccount = async (req, res, next) => {
    const user = req.user;
    const { pin, account_number } = req.body;
    const pin_hash = await bcrypt.hash(pin, 10);
    
    const balance = user?.balance || 0;
    const results = await query(
        "INSERT INTO accounts (account_number, owner_id, pin_hash, balance) VALUES ($1, $2, $3, $4) RETURNING  acc_id",
        [account_number, user.user_id, pin_hash, balance],
    );

    const account = results.rows[0];

    const resultsUser = await query("UPDATE users SET num_accounts=num_accounts+1 WHERE user_id=$1 RETURNING num_accounts", [user.user_id]);
    return send(res, {
        status: 200,
        message: `Successfully created the account ${account.account_number}`,
        data: {
            account_number: account_number,
            balance: balance,
            status: "ACTIVE",
            user_id: user.user_id,
            num_accounts: resultsUser.rows[0].num_accounts,
        },
    });
};

module.exports = { createAccount };

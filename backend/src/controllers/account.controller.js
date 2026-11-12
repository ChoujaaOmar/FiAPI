const asyncHandler = require("../middlewares/asyncHandler.middleware")
const Send = require("../utils/Send");
const accountService = require("../services/account.service");
const createAccount = asyncHandler(async (req, res, next) => {
    const user = req.user;
    const { pin, account_number, balance = 0 } = req.body;

    const data = await accountService.createAccount(
        user,
        pin,
        account_number,
        balance,
    );

    Send.res(res, {
        status: 201,
        message: `Successfully created the account ${account.account_number}`,
        data: data,
    });
});

const getAccount = asyncHandler(async (req, res, next) => {
    const { acc_id } = req.params;
    const user = req.user;

    const data = await accountService.getAccount(user, acc_id);
    Send.res(res, {
        status: 200,
        data: data,
    });
});

module.exports = { createAccount, getAccount };

import asyncHandler from "../middlewares/asyncHandler.middleware.js";
import Send from "../utils/Send.js";
import accountService from "../services/account.service.js";
import env from "../config/env.config.js"

const createAccount = asyncHandler(async (req, res, next) => {
    const user = req.user;
    const { pin, balance, nickname, currency=env.CURRENCY} = req.body || {};
 const data = await accountService.createAccount(
        user,
        pin,
        balance,
        nickname,
        currency,
    );

    Send.res(res, {
        status: 201,
        message: `Successfully created the account ${data.acc_number}`,
        data: data,
    });
});

const getAccount = asyncHandler(async (req, res, next) => {
    const { acc_id } = req.params || {};
    const user = req.user;

    const data = await accountService.getAccount(user, acc_id);
    Send.res(res, {
        status: 200,
        data: data,
    });
});

export default { createAccount, getAccount };

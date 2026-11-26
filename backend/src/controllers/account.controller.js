import asyncHandler from "../middlewares/asyncHandler.middleware.js";
import Send from "../utils/Send.js";
import accountService from "../services/account.service.js";
import env from "../config/env.config.js";
import { query } from "../config/postgres.config.js";

const createAccount = asyncHandler(async (req, res, next) => {
    const user = req.user;
    const { balance, nickname, currency = env.CURRENCY } = req.body || {};
    const data = await accountService.createAccount(
        user,
        balance,
        nickname,
        currency,
    );

    Send.res(res, {
        status: 201,
        message: `Successfully created the account ${data.accNumber}`,
        data,
    });
});

const getAccount = asyncHandler(async (req, res, next) => {
    const { accId } = req.params || {};
    const user = req.user;

    const data = await accountService.getAccount(user, accId);
    Send.res(res, {
        status: 200,
        data,
    });
});

const deleteAccount = asyncHandler(async (req, res, next) => {
    const { accId} = req.params || {};
    const {pin} = req.body || {};
    const user = req.user;
   const deletedAccount = await accountService.deleteAccount(user, accId, pin);
    Send.res(res, {
        status: 200,
        message: `Successfully deleted your account:  ${deletedAccount}`,
    });
});

export default { createAccount, getAccount, deleteAccount }; 

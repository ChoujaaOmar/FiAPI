import asyncHandler from "../middlewares/asyncHandler.middleware.js";
import Send from "../utils/Send.js";
import accountService from "../services/account.service.js";
import env from "../config/env.config.js";

const createAccount = asyncHandler(async (req, res, next) => {
    const userId = req.userId;
    const {
        balance,
        nickname,
        currency = env.DEFAULT_CURRENCY,
    } = req.body || {};
    const data = await accountService.createAccount(
        userId,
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
    const userId = req.userId;

    const data = await accountService.getAccount(userId, accId);
    Send.res(res, {
        status: 200,
        data,
    });
});

const deleteAccount = asyncHandler(async (req, res, next) => {
    const { accId} = req.params || {};
    const {pin} = req.body || {};
    const userId = req.userId;
   const deletedAccount = await accountService.deleteAccount(userId, accId, pin);
    Send.res(res, {
        status: 200,
        message: `Successfully deleted your account:  ${deletedAccount}`,
    });
});

export default { createAccount, getAccount, deleteAccount }; 

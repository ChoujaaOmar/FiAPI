import { asyncHandler } from "../middlewares/asyncHandler.middleware.js";
import { sendSuccess } from "../utils/response.js";
import * as accountService from "../services/account.service.js";
import { env } from "../config/env.config.js";

export const createAccount = asyncHandler(async (req, res, next) => {
  const userId = req.userId;
  const { balance, nickname, currency = env.DEFAULT_CURRENCY } = req.body || {};
  const data = await accountService.createAccount(
    userId,
    balance,
    nickname,
    currency,
  );

  sendSuccess(res, {
    status: 201,
    message: `Successfully created the account ${data.accNumber}`,
    data,
  });
});

export const getAccount = asyncHandler(async (req, res, next) => {
  const { accId } = req.params || {};
  const userId = req.userId;

  const data = await accountService.getAccount(userId, accId);
  sendSuccess(res, {
    status: 200,
    data,
  });
});

export const deleteAccount = asyncHandler(async (req, res, next) => {
  const { accId } = req.params || {};
  const userId = req.userId;
  const nickname = await accountService.deleteAccount(userId, accId);
  sendSuccess(res, {
    status: 200,
    message: `Successfully deleted your account:  ${nickname}`,
  });
});

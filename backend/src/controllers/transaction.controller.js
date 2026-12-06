import asyncHandler from "../middlewares/asyncHandler.middleware.js";

import Send from "../utils/Send.js";
import transactionService from "../services/transaction.service.js";


const deposit = asyncHandler(async (req, res, next) => {
    const { accId, amount, pin  } = req.body || {};
    const userId = req.userId;
    const data = transactionService.deposit(userId, accId, amount, pin);
    return Send.res(res, {
        status: 200,
        message: "deposit transaction successful",
        data,
    });
});

const withdraw = asyncHandler(async (req, res, next) => {
    const { accId, amount, pin } = req.body || {};
    const userId = req.userId;


    const data = await transactionService.withdraw(userId, accId, amount, pin);
    return Send.res(res, {
        status: 200,
        message: "Withdrawal transaction successful",
         data,
    });
});

const transfer = asyncHandler(async (req, res, next) => {
    const { senderAccountId, receiverRib, amount, pin } = req.body || {};
     const userId = req.userId;


    const data = await transactionService.transfer(
        userId,
        senderAccountId,
        receiverRib,
        amount,
        pin,
    );
    return Send.res(res, {
        status: 200,
        message: "transfer transaction successful",
         data,
    });
});

export  default { deposit, withdraw, transfer };

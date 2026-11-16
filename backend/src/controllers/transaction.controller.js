import asyncHandler from "../middlewares/asyncHandler.middleware.js";

import Send from "../utils/Send.js";
import transactionService from "../services/transaction.service.js";


const deposit = asyncHandler(async (req, res, next) => {
    const { acc_id, amount, pin  } = req.body || {};
    const user = req.user;
    const data = transactionService.deposit(user, acc_id, amount, pin);
    return Send.res(res, {
        status: 200,
        message: "deposit transaction successful",
        data: data,
    });
});

const withdraw = asyncHandler(async (req, res, next) => {
    const user = req.user;
    const { acc_id, amount, pin } = req.body || {};

    const data = await transactionService.withdraw(user, acc_id, amount, pin);
    return Send.res(res, {
        status: 200,
        message: "Withdrawal transaction successful",
        data: data,
    });
});

const transfer = asyncHandler(async (req, res, next) => {
    const user = req.user;
    const { from_account_id, to_account_number, amount, pin } = req.body || {};

    const data = await transactionService.transfer(
        user,
        from_account_id,
        to_account_number,
        amount,
        pin,
    );
    return Send.res(res, {
        status: 200,
        message: "transfer transaction successful",
        data: data,
    });
});

export  default { deposit, withdraw, transfer };

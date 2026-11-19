import Send from "../utils/Send.js";
import asyncHandler from "../middlewares/asyncHandler.middleware.js";

import service from "../services/user.service.js";

const register = asyncHandler(async (req, res, next) => {
    const { full_name: fullName, email, cin, password } = req.body || {};
    console.log(`register body:`, req.body, fullName, email, cin, password);
    const data = await service.register(fullName, email, cin, password);

    Send.res(res, {
        status: 201,
        data: data,
        message: `Successfully Created the user ${fullName}.`,
    });
});

const login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body || {};
    const tokens = await service.login(email, password);
    Send.res(res, {
        status: 200,
        data: tokens,
        message: "seccussfully login!",
    });
});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const { refresh_token: refreshToken } = req.body || {};
    const accessToken = await service.refreshAccessToken(refreshToken);
    Send.res(res, {
        status: 200,
        data: {
            access_token: accessToken,
        },
        message: "Access token refreshed successfully!",
    });
});

const getUser = asyncHandler(async (req, res, next) => {
    let user = req.user;

    const userInfo = await service.getUser(user);
    return Send.res(res, {
        status: 200,
        data: userInfo,
        message: "Here is your information!",
    });
});

const deleteUser = asyncHandler(async (req, res, next) => {
    let user = req.user;
    const { password } = req.body || {};
    await service.deleteUser(user, password);
    Send.res(res, {
        status: 200,
        message: "User account Deleted!",
    });
});

export default { getUser, deleteUser, register, login, refreshAccessToken };

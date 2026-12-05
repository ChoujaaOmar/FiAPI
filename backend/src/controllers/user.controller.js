import Send from "../utils/Send.js";
import asyncHandler from "../middlewares/asyncHandler.middleware.js";

import service from "../services/user.service.js";
import ApiError from "../utils/ApiError.js";

const register = asyncHandler(async (req, res, next) => {
    const { firstName, lastName, email, cin, password } = req.body || {};
    const data = await service.register(
        firstName,
        lastName,
        email,
        cin,
        password,
    );

    Send.res(res, {
        status: 201,
        data,
        message: `Successfully Created the user ${data.fullName}.`,
    });
});

const login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body || {};
    const { accessToken, refreshToken } = await service.login(email, password);

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        path: "/api/v1/auth/refresh",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        // secure: true,
        // sameSite: ,
    });
    Send.res(res, {
        status: 200,
        data: { accessToken },
        message: "seccussfully login!",
    });
});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const { refreshToken } = req.cookies || {};
    const data = await service.refreshAccessToken(refreshToken);
    Send.res(res, {
        status: 200,
        data,
        message: "Access token refreshed successfully!",
    });
});

const getUser = asyncHandler(async (req, res, next) => {
    let user = req.user;

    const data = await service.getUser(user);
    return Send.res(res, {
        status: 200,
        data,
        message: "Here is your information!",
    });
});

const deleteUser = asyncHandler(async (req, res, next) => {
    let { userId } = req.user;
    await service.deleteUser(userId);
    Send.res(res, {
        status: 200,
        message: "User account Deleted!",
    });
});

export default { getUser, deleteUser, register, login, refreshAccessToken };

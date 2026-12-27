import {  sendSuccess } from "../utils/response.js";
import {asyncHandler} from "../middlewares/asyncHandler.middleware.js";

import * as userService from "../services/user.service.js";

export const register = asyncHandler(async (req, res, next) => {
  const { firstName, lastName, email, cin, password } = req.body || {};
  const data = await userService.register(
    firstName,
    lastName,
    email,
    cin,
    password,
  );

  sendSuccess(res, {
    status: 201,
    data,
    message: `Successfully Created the user ${data.fullName}.`,
  });
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body || {};
  const { refreshToken: oldRefreshToken } = req.signedCookies || {};
  const { accessToken, refreshToken } = await userService.login(
    email,
    password,
    oldRefreshToken,
  );

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    path: "/api/v1/auth/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    signed: true,
    // secure: true,
    sameSite: "strict",
  });
  sendSuccess(res, {
    status: 200,
    data: { accessToken },
    message: "seccussfully login!",
  });
});

export const refreshAccessToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.signedCookies || {};
  const data = await userService.refreshAccessToken(refreshToken);
  sendSuccess(res, {
    status: 200,
    data,
    message: "Access token refreshed successfully!",
  });
});

export const getUser = asyncHandler(async (req, res, next) => {
  let userId = req.userId;

  const data = await userService.getUser(userId);
  return sendSuccess(res, {
    status: 200,
    data,
    message: "Here is your information!",
  });
});

export const deleteUser = asyncHandler(async (req, res, next) => {
  const userId = req.userId;
  await userService.deleteUser(userId);
  sendSuccess(res, {
    status: 200,
    message: "User account Deleted!",
  });
});



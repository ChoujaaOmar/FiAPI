import { sendSuccess } from "../utils/response.js";
import { asyncHandler } from "../middlewares/asyncHandler.middleware.js";

import * as authService from "../services/auth.service.js";

export const register = asyncHandler(async (req, res, next) => {
  const { userName, email, cin, password } = req.body || {};
  const data = await authService.register(userName, email, cin, password);

  sendSuccess(res, {
    status: 201,
    data,
    message: `Successfully Created the user ${data.userName}.`,
  });
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body || {};
  const { refreshToken: oldRefreshToken } = req.signedCookies || {};
  const { accessToken, refreshToken } = await authService.login(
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
  const data = await authService.refreshAccessToken(refreshToken);
  sendSuccess(res, {
    status: 200,
    data,
    message: "Access token refreshed successfully!",
  });
});

export const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.signedCookies;
  await authService.logout(refreshToken);
  res.clearCookie("refreshToken", { path: "/api/v1/auth/" });
  res.json({ success: true });
});

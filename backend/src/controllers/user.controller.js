import { sendSuccess } from "../utils/response.js";
import { asyncHandler } from "../middlewares/asyncHandler.middleware.js";

import * as userService from "../services/user.service.js";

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

export const updateEmail = asyncHandler(async (req, res, next) => {
  const userId = req.userId;
  const { email, password } = req.body;
  const data = await userService.updateEmail(userId, email, password);
  sendSuccess(res, {
    status: 200,
    message: "You're email is updated successfully!",
    data,
  });
});

export const updateUserName = asyncHandler(async (req, res, next) => {
  const userId = req.userId;
  const { userName } = req.body;
  const data = await userService.updateUserName(userId, userName);
  sendSuccess(res, {
    status: 200,
    message: "Your name is updated successfully!",
    data,
  });
});

export const updatePassword = asyncHandler(async (req, res, next) => {
  const userId = req.userId;
  const { currentPassword, newPassword } = req.body;
  const data = await userService.updatePassword(
    userId,
    currentPassword,
    newPassword,
  );

  sendSuccess(res, {
    status: 200,
    message: "Your password is updated successfully!",
    data,
  });
});

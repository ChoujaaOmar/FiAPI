import {  sendSuccess } from "../utils/response.js";
import {asyncHandler} from "../middlewares/asyncHandler.middleware.js";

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



import Send from "../utils/Send.js";
import asyncHandler from "../middlewares/asyncHandler.middleware.js";

import service from "../services/user.service.js";



const register = asyncHandler(async (req, res, next) => {
    const { full_name, email, cin, password } = req.body || {};
   
    const data = await service.register(full_name, email, cin, password)

    Send.res(res, {
        status: 201,
        data: data,
        message: `Successfully Created the user ${full_name}.`,
    });
});

const login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body || {};

    const token = await service.login(email,password)
    Send.res(res, {
        status: 200,
        data: {
            token,
        },
        message: "seccussfully login!",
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

export default { getUser, deleteUser , register, login};

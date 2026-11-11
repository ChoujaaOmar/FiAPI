const Send = require("../utils/Send");
const asyncHandler = require("../middlewares/asyncHandler.middleware");

const service = require("../services/users.service");



const register = asyncHandler(async (req, res, next) => {
    const { full_name, email, cin, password: passwd } = req.body;
   
    const data = await service.register(full_name, email, cin, passwd)

    Send.res(res, {
        status: 201,
        data: data,
        message: `Successfully Created the user ${full_name}.`,
    });
});

const login = asyncHandler(async (req, res, next) => {
    const { email, password: passwd } = req.body;

    const token = await service.login(email,passwd)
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
    const { password } = req.body;
    await service.deleteUser(user, password);
    Send.res(res, {
        status: 200,
        message: "User account Deleted!",
    });
});

module.exports = { getUser, deleteUser , register, login};

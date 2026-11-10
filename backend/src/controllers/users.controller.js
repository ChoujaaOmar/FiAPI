const Send = require("../utils/Send");
const asyncHandler = require("../middlewares/asyncHandler.middleware");

const service = require("../services/users.service");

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

module.exports = { getUser, deleteUser };

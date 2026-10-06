const { query } = require("../config/dbConnections");
const send = require("../utils/response");
const getUser = async (req, res, next) => {
    try {
        let user = req.user;
        console.log(`user from userController: `, user);

        const results = await query(
            "SELECT full_name, cin ,num_accounts FROM users WHERE email=$1 AND user_id=$2",
            [user.email, user.user_id],
        );
        user = { user_id: user.user_id, email: user.email, ...results.rows[0] };

        if (user) {
            return send(res, {
                status: 200,
                data: user,
                message: "here is your information!",
            });
        }

        return send(res, {
            status: 404,
            success: false,
            message: "No user found!",
        });

    } catch (err) {
        console.error("error in the userController: ", err.message);
    }
};

module.exports = { getUser };

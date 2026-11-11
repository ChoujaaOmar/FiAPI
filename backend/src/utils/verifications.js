const { query } = require("../config/dbConnections");
const ApiError = require("./ApiError");
const bcrypt = require("bcrypt");

const verifyPin = async (pin) => {
    const results = await query(
        "SELECT pin_hash FROM accounts WHERE acc_id=$1",
        [acc_id],
    );
    const isValide = await bcrypt.compare(pin, results.rows[0].pin_hash);
    if (!isValide) {
        throw new ApiError(401, "Invalid credentials!");
    }
    return true;
};

module.exports = { verifyPin };

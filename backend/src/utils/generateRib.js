import env from "../config/env.config.js";
import generate16Digits from "../utils/generate16digits.js";
const generateRib = async () => {
    let attempts = 0;
    const maxAttempts = 10;
    let rib = "";
    let accountNumber = "";
    const { RIB_CHECK_KEY, BRANCH_CODE, BANK_CODE } = env;
    while (attempts < maxAttempts) {
        accountNumber = generate16Digits();
        rib = BANK_CODE + BRANCH_CODE + accountNumber + RIB_CHECK_KEY;
        const { rowCount } = await query(
            "SELECT rib FROM accounts WHERE rib=$1 ",
            [rib],
        );

        if (rowCount === 0) {
            console.log("found the rib unique: ", rib);
            return rib;
        }

        attempts++;
    }

    throw new ApiError(
        500,
        "Unable to generate a unique RIB. Please try again.",
    );
};

export default generateRib;

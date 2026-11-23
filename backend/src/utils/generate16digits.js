import crypto from "crypto";
function generate16Digits() {
    let result = String(crypto.randomInt(1, 10));
    
    for (let i = 0; i < 15; i++) {
        const digit = crypto.randomInt(0, 10);
        result += digit;
    }
    return result
}

export default generate16Digits;

import crypto from "crypto";
function generateNDigits(Num=16) {
    let result = String(crypto.randomInt(1, 10));
    
    for (let i = 0; i < Num-1; i++) {
        const digit = crypto.randomInt(0, 10);
        result += digit;
    }
    return result
}

export default generateNDigits;

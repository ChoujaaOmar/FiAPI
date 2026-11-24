import crypto from "crypto"

export default function generatePin(){

     let result = String(crypto.randomInt(1, 10));
        
        for (let i = 0; i < 3; i++) {
            const digit = crypto.randomInt(0, 10);
            result += digit;
        }
        return result
}
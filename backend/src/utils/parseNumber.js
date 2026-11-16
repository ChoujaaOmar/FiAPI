export default function parseNumber(input){
    if(typeof input ==="number"){
        return input
    }
    if(input=== undefined || input === null || input == ""){
        return null
    }
    const num = Number(input);
    if(Number.isNaN(num)){
        return null
    }
    if(num < 0){
        return null
    }

    return num
}
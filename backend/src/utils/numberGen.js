
function generateAccountNumber() {
    const prefix = "ACC";
    const year = new Date().getFullYear(); 

    const randomNum = Math.floor(10000 + Math.random() * 90000);

    return `${prefix}${year}${randomNum}`;
}


export default generateAccountNumber
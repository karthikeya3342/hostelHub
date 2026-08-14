const bcrypt = require("bcrypt")
exports.hashPassword = async(pw)=>{
    const hashedPw = await bcrypt.hash(pw,12);
    return hashedPw;
}

exports.login = async(pw,hashedPw) => {
    const result = await bcrypt.compare(pw,hashedPw);
    return result;
}
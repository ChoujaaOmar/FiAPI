import crypto from "crypto";

const sha256 = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export default sha256

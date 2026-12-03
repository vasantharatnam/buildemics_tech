import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const deriveKey = promisify(scrypt);
const keyLength = 64;


export async function hashPassword(password: string) {

   const salt = randomBytes(16).toString("hex");
   const hash = (await deriveKey(password, salt, keyLength)) as Buffer;
   return `${salt}:${hash.toString("hex")}`;

}

export async function verifyPassword(password: string , stored: string) {

     const [salt , hashHex] = stored.split(":");

     if (!salt || !hashHex || !/^[0-9a-f]{128}$/i.test(hashHex)) {
        return false;
     }

     const expected = Buffer.from(hashHex, "hex");
     const actual =  (await deriveKey(password, salt, keyLength)) as Buffer;
     return timingSafeEqual(expected, actual);
}

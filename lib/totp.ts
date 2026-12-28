import {createHmac} from 'node:crypto';
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function decodeSecret(s:string){let bits=0,value=0,out:number[]=[];for(const c of s){value=(value<<5)|alphabet.indexOf(c);bits+=5;if(bits>=8){out.push((value>>(bits-8))&255);bits-=8;}}return Buffer.from(out);}
export function verifyTotp(secret:string,input:string){for(const offset of [-1,0,1]){const step=Math.floor(Date.now()/30000)+offset;const b=Buffer.alloc(8);b.writeBigUInt64BE(BigInt(step));const h=createHmac('sha1',decodeSecret(secret)).update(b).digest();const o=h[h.length-1]&15;const value=String((h.readUInt32BE(o)&0x7fffffff)%1000000).padStart(6,'0');if(value===input)return true;}return false;}

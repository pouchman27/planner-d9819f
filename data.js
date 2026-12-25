// Usage: node data.js decrypt|encrypt <plain.json>   (PLANNER_KEY = the part of the private link after #)
const fs=require("fs"),c=require("crypto");
const [mode,file]=process.argv.slice(2),key=Buffer.from(process.env.PLANNER_KEY||"","base64url");
if(mode==="encrypt"){const iv=c.randomBytes(12),e=c.createCipheriv("aes-256-gcm",key,iv);
 const b=Buffer.concat([iv,e.update(fs.readFileSync(file)),e.final(),e.getAuthTag()]);fs.writeFileSync(__dirname+"/data.enc",b.toString("base64")+"\n");}
else{const r=Buffer.from(fs.readFileSync(__dirname+"/data.enc","utf8"),"base64"),x=c.createDecipheriv("aes-256-gcm",key,r.subarray(0,12));
 x.setAuthTag(r.subarray(r.length-16));fs.writeFileSync(file,Buffer.concat([x.update(r.subarray(12,r.length-16)),x.final()]));}

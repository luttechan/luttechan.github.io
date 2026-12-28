import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root=path.dirname(fileURLToPath(import.meta.url));
const source=path.join(root,"calix");
const mode=process.argv[2]??"both";
if(!["aurora","companion","both"].includes(mode))throw Error("aurora, companion, both");
const out=path.resolve(process.argv[3]||path.join(root,"build",mode));
const companion=path.join(root,"calix-companion");
if(out===companion||out.startsWith(companion+path.sep)||companion.startsWith(out+path.sep)||out===root||out.startsWith(source+path.sep)||source.startsWith(out+path.sep)||out===source) throw Error("Invalid output path");
if (fs.existsSync(out) && fs.readdirSync(out).length) throw Error("Use an empty preview directory");
const url=process.env.CALIX_COMPANION_URL;
if(url && !/^(?:https:\/\/[a-z0-9.-]+(?::[0-9]+)?|http:\/\/(?:127\.0\.0\.1|localhost)(?::[0-9]+)?|\/)\/?[A-Za-z0-9_/-]*$/i.test(url))throw Error("CALIX_COMPANION_URL");
if(url && (url.startsWith("//")||url.includes("..")))throw Error("CALIX_COMPANION_URL");
const override=url?.replace(/\/?$/,"/");
const copy=(f)=>{
 const from=path.join(root,f),to=path.join(out,f);
 if(fs.lstatSync(from).isSymbolicLink())throw Error("Symlink");
 if(fs.statSync(from).isDirectory()){
    for(const v of fs.readdirSync(from)) {
     if(v.startsWith(".")||v==="Thumbs.db"||v==="desktop.ini")continue;
     copy(f+"/"+v);
    }
 }else{
    fs.mkdirSync(path.dirname(to),{recursive:true});
    if(f.endsWith(".html")){
     let text=fs.readFileSync(from,"utf8");
     if (override) {
       text=text.replaceAll('href="/calix-companion/', 'href="'+override).replaceAll('url=/calix-companion/', 'url='+override);
       if (override.startsWith("http")) text=text.replaceAll("https://luttechan.github.io/calix-companion/",override);
     }
     fs.writeFileSync(to,text);
    }else fs.copyFileSync(from,to);
 }
};
copy("studio/consent.js");
if(mode!=="companion"){
 for(const file of ["home.js","home.css","wanted.woff2","icon.svg","mark.png"])copy("studio/"+file);
 for(const file of ["policy.css","policy.js"])copy("privacy/"+file);
 for(const v of fs.readdirSync(source)){
  if(v.startsWith(".")||["account"].includes(v))continue;
  copy("calix/"+v);
 }
}
if (mode!=="aurora") copy("calix-companion");
if (mode!=="companion") for (const name of ["PretendardVariable.woff2","Pretendard-LICENSE.txt"]) copy("assets/fonts/"+name);
console.log("Preview",mode,out);

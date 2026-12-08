import {cp,mkdir,writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
const root=new URL("../",import.meta.url);
const output=new URL("pages/dist/",root);
await mkdir(output,{recursive:true});
await cp(fileURLToPath(new URL("public/",root)),fileURLToPath(output),{recursive:true});
await cp(fileURLToPath(new URL("pages/src/_worker.js",root)),fileURLToPath(new URL("_worker.js",output)));
await writeFile(new URL("_routes.json",output),JSON.stringify({version:1,include:["/api/*","/media/*","/vehiculo/*","/robots.txt","/sitemap.xml","/","/vehiculos","/nosotros","/contacto","/vehiculos/","/nosotros/","/contacto/","/financiacion","/financiacion/","/vende-tu-usado","/vende-tu-usado/","/preguntas-frecuentes","/preguntas-frecuentes/"],exclude:[]},null,2));
console.log("Sitio preparado para Cloudflare Pages: pages/dist");

/* Gera os arquivos que o site usa a partir do código legível em src/.
   Uso: npm install (só na primeira vez) e npm run build.
   1. minifica src/css e src/js para assets/css e assets/js;
   2. atualiza o ?v= de cada arquivo nas páginas, para o navegador buscar só o que mudou. */
const fs = require("fs"), path = require("path"), crypto = require("crypto"), esbuild = require("esbuild");
process.chdir(__dirname);
const versao = {};
for (const tipo of ["css", "js"]) for (const arq of fs.readdirSync("src/" + tipo)) {
  const { code } = esbuild.transformSync(fs.readFileSync(`src/${tipo}/${arq}`, "utf8"), { loader: tipo, minify: true, legalComments: "none", charset: "utf8" });
  fs.writeFileSync(`assets/${tipo}/${arq}`, code);
  versao[`${tipo}/${arq}`] = crypto.createHash("md5").update(code).digest("hex").slice(0, 8);
}
function paginas(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(f => f.name === "node_modules" || f.name.startsWith(".") ? [] :
    f.isDirectory() ? paginas(path.join(dir, f.name)) : f.name.endsWith(".html") ? [path.join(dir, f.name)] : []);
}
for (const p of paginas(".")) {
  const antes = fs.readFileSync(p, "utf8");
  const depois = antes.replace(/assets\/((?:css|js)\/[\w.-]+)\?v=[0-9a-f]+/g, (t, a) => versao[a] ? `assets/${a}?v=${versao[a]}` : t);
  if (depois !== antes) fs.writeFileSync(p, depois);
}
console.log(Object.keys(versao).length + " arquivos gerados");

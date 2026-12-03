// Servidor sencillo: entrega las páginas y guarda los datos compartidos.
// Uso:  node server.js   (solo necesita Node.js, sin instalar nada más)
const http=require("http"),fs=require("fs"),path=require("path"),os=require("os");
const DATOS=path.join(__dirname,"data.json"),PUERTO=process.env.PORT||3000;
const TIPOS={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml"};
http.createServer((q,r)=>{
  const url=decodeURIComponent(q.url.split("?")[0]);
  if(url==="/api/db"){
    if(q.method==="GET"){
      r.writeHead(200,{"Content-Type":"application/json","Cache-Control":"no-store"});
      return r.end(fs.existsSync(DATOS)?fs.readFileSync(DATOS):"null");
    }
    if(q.method==="PUT"){
      let b="";q.on("data",c=>{b+=c;if(b.length>5e6)q.destroy();});
      q.on("end",()=>{try{JSON.parse(b);fs.writeFileSync(DATOS,b);r.writeHead(200);r.end("ok");}catch(e){r.writeHead(400);r.end("error");}});
      return;
    }
  }
  const f=path.join(__dirname,path.normalize(url==="/"?"/index.html":url));
  const tipo=TIPOS[path.extname(f)];
  if(!tipo||!f.startsWith(__dirname)||f===path.join(__dirname,"server.js")||!fs.existsSync(f)){r.writeHead(404);return r.end("No encontrado");}
  r.writeHead(200,{"Content-Type":tipo});r.end(fs.readFileSync(f));
}).listen(PUERTO,"0.0.0.0",()=>{
  console.log("Servidor listo. Abre en esta computadora: http://localhost:"+PUERTO);
  for(const l of Object.values(os.networkInterfaces()))for(const i of l)
    if(i.family==="IPv4"&&!i.internal)console.log("Desde otros dispositivos en la misma red: http://"+i.address+":"+PUERTO);
});

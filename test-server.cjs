const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const files = {'/':'index.html','/index.html':'index.html','/style.css':'style.css','/script.js':'script.js','/ticket-utils.mjs':'ticket-utils.mjs'};
const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript'};
http.createServer((req,res)=>{
 const file = files[new URL(req.url,'http://localhost').pathname];
 if (!file) {res.writeHead(404); return res.end();}
 res.setHeader('Content-Type',types[path.extname(file)]);
 fs.createReadStream(path.join(__dirname,file)).pipe(res);
}).listen(4173,'127.0.0.1');

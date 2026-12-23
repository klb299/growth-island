// 可选本地接口，Node.js 24 直接运行，不需要安装依赖。
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {DatabaseSync} = require('node:sqlite');
const Game = require('./game.js');
const port = Number(process.env.PORT || 4173);
const host = `127.0.0.1:${port}`;
const db = new DatabaseSync(path.join(__dirname, 'growth.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS save (
  player INTEGER PRIMARY KEY, revision INTEGER NOT NULL, data TEXT NOT NULL
)`);
db.prepare('INSERT OR IGNORE INTO save VALUES (1,0,?)').run(JSON.stringify(Game.create()));
const read = db.prepare('SELECT revision, data FROM save WHERE player=1');
const update = db.prepare('UPDATE save SET data=?, revision=revision+1 WHERE player=1 AND revision=?');
const files = new Map([
  ['/index.html','text/html; charset=utf-8'],['/style.css','text/css; charset=utf-8'],
  ['/art.js','text/javascript; charset=utf-8'],['/game.js','text/javascript; charset=utf-8'],
  ['/app.js','text/javascript; charset=utf-8'],['/assets/island.png','image/png'],['/assets/logo.svg','image/svg+xml']
]);
function reply(res, code, body) {
  res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(body));
}
async function handle(req,res) {
  if (req.headers.host!==host || (req.headers.origin && req.headers.origin!==`http://${host}`))
    return reply(res,403,{error:'仅限本机访问。'});
  const url = req.url.split('?')[0];
  if (url==='/api/game' && req.method==='GET') {
    const {revision,data} = read.get();
    return reply(res,200,{revision,state:JSON.parse(data)});
  }
  if (url==='/api/game' && req.method==='POST') {
    if (req.headers['content-type']!=='application/json') return reply(res,415,{error:'请使用 JSON。'});
    let body = '';
    req.setEncoding('utf8');
    for await (const chunk of req) {
      body+=chunk;
      if (body.length>4096) return reply(res,413,{error:'请求过长。'});
    }
    const {revision,data} = read.get();
    let action;
    try { action=JSON.parse(body); } catch { return reply(res,400,{error:'无效请求。'}); }
    const conflict=()=>reply(res,409,{error:'进度已发生变化，请刷新页面。'});
    if (action?.revision!==revision) return conflict();
    let state;
    try { state=Game.apply(JSON.parse(data),action); }
    catch(error) { return reply(res,400,{error:error.message}); }
    if (!update.run(JSON.stringify(state),revision).changes) return conflict();
    return reply(res,200,{revision:revision+1,state});
  }
  const route = url==='/' ? '/index.html' : url;
  if (!files.has(route) || req.method!=='GET') return reply(res,404,{error:'页面不存在。'});
  let file=fs.readFileSync(path.join(__dirname,route));
  if (route==='/index.html') file=file.toString().replace('<html lang=', '<html data-store="server" lang=');
  res.writeHead(200,{'Content-Type':files.get(route)});
  res.end(file);
}
http.createServer((req,res)=>handle(req,res).catch(()=>{
  if (!res.headersSent) reply(res,500,{error:'服务异常，请检查本地存档。'});
  else res.end();
})).listen(port,'127.0.0.1',()=>console.log(`成长岛已启动  http://${host}/`));

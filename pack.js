// 修改源文件后，在本目录执行 node pack.js，生成可单独传递的离线版。
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const file = name => path.join(__dirname, name);
const read = name => fs.readFileSync(file(name),'utf8');
const dataURL = (name,mime) => `data:${mime};base64,${fs.readFileSync(file(name)).toString('base64')}`;
const logo = dataURL('assets/logo.svg','image/svg+xml');
const scene = dataURL('assets/island.png','image/png');
const css = read('style.css').replace('url(assets/island.png)', () => `url("${scene}")`);
const scripts = ['art.js','game.js','app.js'].map(name => `<script>\n${read(name)}\n</script>`).join('\n');
const page = read('index.html')
  .replaceAll('assets/logo.svg',logo)
  .replace('<link rel="stylesheet" href="style.css">',()=>`<style>\n${css}</style>`)
  .replace(/ *<script src="[^"]+" defer><\/script>\r?\n/g,'')
  .replace('</body>',()=>`${scripts}\n</body>`);
fs.writeFileSync(file('成长岛-单文件版.html'),page);

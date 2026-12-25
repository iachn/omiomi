const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve('..'),manifest=JSON.parse(fs.readFileSync('character-assets.json','utf8'));
for(const [file,crop] of [[manifest.sleep.file,manifest.sleep.crop],[manifest.pacing.file,manifest.pacing.crop]]){
 const bytes=fs.readFileSync(path.join(root,manifest.assetBase,file));assert.equal(bytes.toString('hex',0,8),'89504e470d0a1a0a');
 const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20);assert(crop[0]+crop[2]<=width&&crop[1]+crop[3]<=height,'裁剪区域必须位于图片内');
}
let draws=[];const canvas={drawImage(...args){draws.push(args)},fillRect(){},strokeRect(){},fillText(){},measureText:()=>({width:40})};
const m=fs.readFileSync('assets/map-layout.js','utf8'),draw=m.split('\n').find(x=>x.startsWith('drawMiou=function'));
const sleep={complete:true,naturalWidth:948},sheet={complete:true,naturalWidth:2150};
const c={drawMiou:null,sleepSprite:sleep,miouSprite:sheet,document:{getElementById:()=>({checked:true})},Date,Math};
vm.createContext(c);vm.runInContext(draw,c);c.drawMiou(canvas,{pose:'sleeping',position:{x:90,y:25},intent:'睡觉'});
assert(draws.some(x=>x[0]===sleep&&JSON.stringify(x.slice(1,5))===JSON.stringify(manifest.sleep.crop)),'睡觉必须使用独立仰面素材');
const html=fs.readFileSync('miou-agent-demo.html','utf8'),exportLine=html.split('\n').find(x=>x.startsWith('function exportJSON()'));
let output;const ctx={data:{schemaVersion:'1.1',agent:{id:'miou-grocery-owner-001'},state:{pose:'sleeping'},inventory:[],relationships:{},memory:[],eventLog:[]},Date,JSON,Blob:class{constructor(parts){output=parts.join('')}},URL:{createObjectURL:()=> 'blob:demo',revokeObjectURL(){}},document:{createElement:()=>({click(){}})},note(){},persist(){}};
vm.createContext(ctx);vm.runInContext(exportLine,ctx);ctx.exportJSON();const pkg=JSON.parse(output);
for(const key of ['manifest','portrait','spriteSheet','sleep','pacingSide'])assert(fs.existsSync(path.join(root,pkg.integration.visualAssets[key])),key+' 路径必须存在');
assert.equal(pkg.integration.visualAssets.sleep,'demo/assets/miou-sleep.png');
console.log('PASS 仰面睡姿渲染使用独立素材，资源清单和导出 JSON 路径均存在');

const fs=require('fs');
let html=fs.readFileSync('miou-agent-demo.html','utf8');
html=html.replace('<h1>米欧的杂货铺 · 可编辑角色代理</h1>','<h1>米欧的杂货铺 · 巡检修复版</h1>');
html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,path)=>'<script>\n'+fs.readFileSync(path,'utf8')+'\n</script>');
html=html.replace("localStorage.getItem('miou-solo-v2')","(localStorage.getItem('miou-inspection-verified-v1')||localStorage.getItem('miou-solo-v2'))");
html=html.replaceAll("localStorage.setItem('miou-solo-v2'","localStorage.setItem('miou-inspection-verified-v1'");
html=html.replace(/\r\n?/g,'\n').replace(/[ \t]+$/gm,'').replace(/\n+$/,'\n');
fs.writeFileSync('miou-inspection-fixed.html',html);

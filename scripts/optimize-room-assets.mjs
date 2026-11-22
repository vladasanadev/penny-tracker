import sharp from 'sharp';
import {mkdir,stat,writeFile} from 'node:fs/promises';
const sources={garden:'materials/refined-garden.webp',stone:'materials/peach-breccia.webp',satin:'materials/refined-satin.webp',pig:'materials/refined-pig.webp',velvet:'materials/rose-velvet.webp',seated:'characters/avatar-seated.webp',reaching:'characters/avatar-reaching.webp'};
const sizes={mobile:{garden:768,stone:512,satin:256,pig:256,velvet:256,seated:384,reaching:384},desktop:{garden:1024,stone:768,satin:512,pig:384,velvet:384,seated:512,reaching:512}};
const report={originalBytes:0,mobile:{},desktop:{}};
for(const source of Object.values(sources))report.originalBytes+=(await stat('public/'+source)).size;
for(const [tier,dimensions] of Object.entries(sizes)){await mkdir(`public/room-assets/v1/${tier}`,{recursive:true});for(const [name,width] of Object.entries(dimensions)){const path=`public/room-assets/v1/${tier}/${name}.webp`;await sharp('public/'+sources[name]).resize({width,withoutEnlargement:true}).webp({quality:name==='seated'||name==='reaching'?86:76,alphaQuality:95,effort:6}).toFile(path);report[tier][name]=(await stat(path)).size;}}
await writeFile('scripts/room-assets-report.json',JSON.stringify(report,null,2)+'\n');console.log(report);

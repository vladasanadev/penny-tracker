import * as T from 'three';
import type {RoomAssets} from './assets';

/** Small deterministic material maps for the woven, ceramic and timber surfaces. */
export function makeMaterialMaps(renderer:T.WebGLRenderer,assets:RoomAssets,mobile:boolean){
 const owned=assets.textures;
 let seed=247;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const map=(paint:(c:CanvasRenderingContext2D)=>void,size=mobile?256:512)=>{const c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d')!;ctx.scale(size/512,size/512);paint(ctx);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());owned.push(t);return t};
 const grain=(c:CanvasRenderingContext2D,n=18000)=>{for(let i=0;i<n*(mobile?.25:1);i++){c.fillStyle=`rgba(${rand()>.5?'255,247,212':'95,62,36'},${rand()*.1})`;c.fillRect(rand()*512,rand()*512,rand()*2+.2,rand()*2+.2)}};
 const weave=map(c=>{c.fillStyle='#efe0bd';c.fillRect(0,0,512,512);for(let i=0;i<512;i+=3){c.fillStyle=i%2?'#decdaaaa':'#fff3d399';c.fillRect(i,0,1,512);c.fillRect(0,i,512,1)}grain(c)});
 const wood=map(c=>{c.fillStyle='#bd8f60';c.fillRect(0,0,512,512);for(let i=0;i<300;i++){const x=rand()*512;c.beginPath();c.moveTo(x,-20);c.bezierCurveTo(x+Math.sin(i)*10,160,x-Math.sin(i)*16,360,x,540);c.strokeStyle=`rgba(${i%3?'91,58,29':'246,203,143'},${.04+rand()*.13})`;c.lineWidth=rand()*2;c.stroke()}grain(c)});wood.repeat.set(2,2);
 const floor=map(c=>{c.fillStyle='#e5c7a1';c.fillRect(0,0,512,512);for(let i=0;i<320;i++){c.strokeStyle=i%2?'#a97f4a0b':'#fff3d91c';const x=rand()*512;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+5,180,x-5,320,x,512);c.stroke()}for(let x=0;x<512;x+=128){c.fillStyle='#a98b6922';c.fillRect(x,0,1,512)}grain(c,6000)});floor.repeat.set(3,3);
 const rug=map(c=>{c.fillStyle='#ebd6ad';c.fillRect(0,0,512,512);for(let y=0;y<512;y+=2){c.fillStyle=y%4?'#fff4dd18':'#816f5911';c.fillRect(0,y,512,1)}grain(c,12000)});
 const ceramic=map(c=>{c.fillStyle='#f2e5c3';c.fillRect(0,0,512,512);for(let i=0;i<1400;i++){c.fillStyle=`rgba(145,98,52,${rand()*.24})`;c.beginPath();c.arc(rand()*512,rand()*512,rand()*.9+.15,0,Math.PI*2);c.fill()}});
 return {weave,wood,floor,rug,ceramic,garden:assets.load('garden'),satin:assets.load('satin'),pig:assets.load('pig'),stone:assets.load('stone'),velvet:assets.load('velvet')};
}

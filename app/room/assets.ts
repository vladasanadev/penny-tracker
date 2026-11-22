import * as T from 'three';
export function createRoomAssets(mobile:boolean){
 const textures:T.Texture[]=[],pending:Promise<void>[]=[];let disposed=false;
 const loader=new T.TextureLoader();
 function load(name:string){
  let finish!:()=>void;pending.push(new Promise<void>(resolve=>{finish=resolve}));
  const texture=loader.load(`/room-assets/v1/${mobile?'mobile':'desktop'}/${name}.webp`,loaded=>{if(disposed)loaded.dispose();finish()},undefined,()=>finish());
  texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=mobile?2:4;textures.push(texture);return texture;
 }
 return {textures,load,ready:()=>Promise.all(pending),dispose(){disposed=true;for(const texture of textures)texture.dispose()}};
}
export type RoomAssets=ReturnType<typeof createRoomAssets>;

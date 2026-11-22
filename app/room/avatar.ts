import * as T from 'three';
import type {RoomAssets} from './assets';

/** Reference-art character: deliberately a billboard, not a substitute 3D likeness. */
export function createAvatar(assets:RoomAssets){
 const root=new T.Group();root.name='Penny — illustrated character';
 const idle=assets.load('seated');let reach:T.Texture|null=null;
 const material=new T.SpriteMaterial({map:idle,transparent:true,alphaTest:.45,depthWrite:true,toneMapped:false});
 const figure=new T.Sprite(material);figure.scale.set(2.08,3.12,1);figure.position.set(0,1.56,.38);root.add(figure);
 let action:'idle'|'turn'|'reach'='idle',start=0;
 return {root,act(kind:'turn'|'reach',time:number){if(kind==='reach'&&!reach)reach=assets.load('reaching');action=kind;start=time},update(time:number,reduced:boolean){
  const elapsed=time-start;let turn=0,lean=0;
  if(action==='turn'){turn=Math.sin(elapsed*1.65)*.15*Math.pow(Math.sin(Math.min(1,elapsed/5.2)*Math.PI),2);if(elapsed>5.2)action='idle'}
  if(action==='reach'){lean=Math.sin(Math.min(1,elapsed/3.4)*Math.PI);if(elapsed>3.4)action='idle'}
  material.map=lean>.18&&reach?.image?reach:idle;
  // No vertical bobbing, stretching or sprite tilt: her silhouette stays intact.
  material.rotation=0;figure.position.x=-lean*.08+(reduced?0:Math.sin(time*.55)*.006);
  figure.position.y=1.56;figure.scale.set(2.08,3.12,1);
  return {turn:reduced?0:turn,working:lean>0};
 }};
}

import * as T from 'three';
import {createRoomAssets} from './assets';
import {batchStaticMeshes} from './batch';
import {createAvatar} from './avatar';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {makeMaterialMaps} from './materials';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export type RoomObject='dashboard'|'invoices'|'followups'|'documents'|'sound';
export type WorldAction='window'|'lamp'|'books'|'journal'|'portrait'|'avatar';
export type Atmosphere={breeze:boolean;golden:boolean;bookOpen:boolean;journalOpen:boolean;portraitStraight:boolean};
export function createRoom(host:HTMLElement,onSelect:(key:RoomObject)=>void,onProject:(points:Record<string,{x:number;y:number;visible:boolean}>)=>void,onFailure:()=>void,onAtmosphere:(state:Atmosphere)=>void=()=>{},onReady:()=>void=()=>{}){
 const started=performance.now(),mobile=window.matchMedia('(max-width:700px), (pointer:coarse)').matches;
 const assets=createRoomAssets(mobile);
 const scene=new T.Scene();scene.background=new T.Color('#eddfbb');scene.fog=new T.Fog('#eddfbb',32,65);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,mobile?1.25:1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.domElement.setAttribute('aria-label','Interactive three-dimensional payment room. Drag gently left or right to look around.');renderer.domElement.setAttribute('role','img');host.appendChild(renderer.domElement);
 const pmrem=new T.PMREMGenerator(renderer),studio=new RoomEnvironment();const reflection=pmrem.fromScene(studio,.04,.1,100,{size:mobile?64:128});scene.environment=reflection.texture;scene.environmentIntensity=.28;studio.dispose();pmrem.dispose();
 const camera=new T.PerspectiveCamera(38,1,.1,65);camera.position.set(7.8,7,10.5);
 const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,1.45,0);
 // A short horizontal arc preserves the illustrated character's perspective.
 const homeOrbit=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
 controls.enableDamping=true;controls.dampingFactor=.045;controls.enablePan=false;controls.enableZoom=false;
 controls.minDistance=controls.maxDistance=homeOrbit.radius;controls.minPolarAngle=controls.maxPolarAngle=homeOrbit.phi;
 controls.minAzimuthAngle=homeOrbit.theta-.12;controls.maxAzimuthAngle=homeOrbit.theta+.12;controls.rotateSpeed=.18;controls.update();
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const cream='#f5e5bf',rose='#bf7581',wood='#b18a58';
 let seed=90210;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const textures=assets.textures;
 const maps=makeMaterialMaps(renderer,assets,mobile);
 const {stone:marbleMap,weave:linenMap}=maps;
 const materialCache=new Map<string,T.MeshStandardMaterial>();
 const mat=(color:T.ColorRepresentation,roughness=.8,extra:T.MeshStandardMaterialParameters={})=>{if(Object.keys(extra).length)return new T.MeshStandardMaterial({color,roughness,...extra});const key=String(color)+':'+roughness;let material=materialCache.get(key);if(!material){material=new T.MeshStandardMaterial({color,roughness});materialCache.set(key,material)}return material};
 const marble=new T.MeshPhysicalMaterial({color:'#fff1e7',map:marbleMap,roughness:.085,metalness:.04,clearcoat:1,clearcoatRoughness:.035,envMapIntensity:1.7}),plaster=mat('#f0bd78',.87,{bumpMap:linenMap,bumpScale:.002}),linen=mat('#f8e9cf',.8,{bumpMap:linenMap,bumpScale:.009}),velvet=new T.MeshPhysicalMaterial({color:rose,roughness:.57,bumpMap:maps.velvet,bumpScale:.015,sheen:.6,sheenColor:new T.Color('#eabcc0'),sheenRoughness:.7}),ivory=mat('#f8ecd5',.27,{bumpMap:maps.ceramic,bumpScale:.003}),brass=mat('#ba8e56',.25,{metalness:.7}),leafMat=mat('#70824a',.8);

 const geometryCache=new Map<string,T.BufferGeometry>();
 function cachedGeometry(key:string,create:()=>T.BufferGeometry){let geometry=geometryCache.get(key);if(!geometry){geometry=create();geometryCache.set(key,geometry)}return geometry}
 function mesh(geo:T.BufferGeometry,material:T.Material,parent:T.Object3D,x=0,y=0,z=0){const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
 function box(w:number,h:number,d:number,material:T.Material,parent:T.Object3D,x=0,y=0,z=0,r=.035){return mesh(cachedGeometry(`box:${w}:${h}:${d}:${r}`,()=>new RoundedBoxGeometry(w,h,d,mobile?1:2,Math.min(r,w/3,h/3,d/3))),material,parent,x,y,z)}
 function sphere(r:number,material:T.Material,parent:T.Object3D,x=0,y=0,z=0){return mesh(cachedGeometry('sphere:'+r,()=>new T.SphereGeometry(r,mobile?(r<.025?8:16):20,mobile?(r<.025?6:10):14)),material,parent,x,y,z)}
 function cyl(top:number,bottom:number,h:number,material:T.Material,parent:T.Object3D,x=0,y=0,z=0){return mesh(cachedGeometry(`cylinder:${top}:${bottom}:${h}`,()=>new T.CylinderGeometry(top,bottom,h,mobile?32:64)),material,parent,x,y,z)}
 function tube(points:T.Vector3[],radius:number,material:T.Material,parent:T.Object3D){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.min(mobile?128:256,Math.max(mobile?16:32,points.length*2)),radius,mobile?6:8,false),material,parent)}
 const hemi=new T.HemisphereLight('#fff6e0','#dfbb8b',1.5);scene.add(hemi);
 const sun=new T.DirectionalLight('#fff2d2',3.1);sun.position.set(-9,7,2);sun.target.position.set(1,0,-1);scene.add(sun.target);sun.castShadow=true;sun.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);sun.shadow.camera.left=-9;sun.shadow.camera.right=9;sun.shadow.camera.top=9;sun.shadow.camera.bottom=-9;sun.shadow.normalBias=.035;sun.shadow.bias=-.0003;sun.shadow.radius=4;scene.add(sun);
 const fill=new T.DirectionalLight('#f4ddc9',.65);fill.position.set(6,5,2);scene.add(fill);
 // A wallpapered conservatory with a genuine opening onto a three-dimensional garden.
 const wallpaper=plaster;
 const timber=mat('#fff0d5',.65,{map:maps.wood,bumpMap:maps.wood,bumpScale:.012});
 maps.floor.repeat.set(10,10);
 box(80,.2,80,mat('#ffffff',.72,{map:maps.floor,bumpMap:maps.floor,bumpScale:.012}),scene,0,-.15,0);
 function paperPanel(w:number,h:number,x:number,y:number,z:number,rotation=0){const geo=new T.PlaneGeometry(w,h);const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/5+(rotation?z:x)/5,uv.getY(i)*h/5+y/5);const m=mesh(geo,wallpaper,scene,x,y,z);m.rotation.y=rotation;return m}
 box(24,7,.2,plaster,scene,5.5,3.4,-4.6);paperPanel(24,5.7,5.5,4.05,-4.489);
 box(24,20,.2,plaster,scene,5.5,16.9,-4.6);paperPanel(24,20,5.5,16.9,-4.489);box(.2,20,36,plaster,scene,-6.3,16.9,12.9);paperPanel(36,20,-6.189,16.9,12.9,Math.PI/2);
 // Four wall sections leave the window genuinely open, rather than painted onto a solid wall.
 for(const [depth,h,z,y]of [[2.65,7,-3.775,3.4],[24,7,13.25,3.4],[3.7,.9,-.6,.35],[3.7,1.6,-.6,6.2]]){
  box(.2,h,depth,plaster,scene,-6.3,y,z);if(y>.9)paperPanel(depth,h,-6.189,y,z,Math.PI/2);
 }
 const panelMat=mat('#edcb99',.85,{bumpMap:linenMap,bumpScale:.003});
 box(24,1.12,.10,panelMat,scene,5.5,.55,-4.43);box(24,.08,.16,ivory,scene,5.5,1.13,-4.38);
 box(.10,.75,36,panelMat,scene,-6.14,.33,12.9);box(.15,.07,36,ivory,scene,-6.11,.74,12.9);
 box(24,.14,.14,ivory,scene,5.5,.07,-4.33);box(.14,.14,36,ivory,scene,-6.10,.07,12.9);
 box(24,.14,.24,ivory,scene,5.5,6.65,-4.35);
 // A high-resolution garden vista sits outside the real opening and never casts shadows indoors.
 const garden=new T.Group();scene.add(garden);maps.garden.wrapS=maps.garden.wrapT=T.ClampToEdgeWrapping;
 const gardenMaterial=new T.MeshBasicMaterial({map:maps.garden,fog:false,toneMapped:false});
 const vista=mesh(new T.PlaneGeometry(19,12.67),gardenMaterial,garden,-10.5,3.9,-1.5);vista.rotation.y=Math.PI/2;vista.castShadow=false;vista.receiveShadow=false;
 // Oak casement windows, brass handles and sheer woven curtains.
 const windowGroup=new T.Group();windowGroup.position.set(-6.15,3.15,-.6);windowGroup.rotation.y=Math.PI/2;scene.add(windowGroup);
 const frame=timber;[-1.88,0,1.88].forEach(x=>box(.11,4.5,.19,frame,windowGroup,x,0,.13));[-2.23,2.23].forEach(y=>box(3.9,.11,.20,frame,windowGroup,0,y,.13));box(4.2,.15,.55,marble,windowGroup,0,-2.28,.18);
 const glassMat=new T.MeshPhysicalMaterial({color:'#e2f2dd',transparent:true,opacity:.10,roughness:.1,metalness:.15,side:T.DoubleSide,depthWrite:false});
 const casement=new T.Group();casement.position.set(1.82,0,.18);windowGroup.add(casement);casement.userData.environment='window';
 box(.06,4.3,.07,frame,casement,-1.76,0,0);[-2.12,-.7,.7,2.12].forEach(y=>box(1.76,.06,.07,frame,casement,-.88,y,0));mesh(new T.PlaneGeometry(1.76,4.24),glassMat,casement,-.88,0,0).castShadow=false;box(.045,.23,.08,brass,casement,-1.62,-.1,.08);
 [-2.12,-.7,.7,2.12].forEach(y=>box(1.76,.06,.07,frame,windowGroup,-.9,y,.18));mesh(new T.PlaneGeometry(1.76,4.24),glassMat,windowGroup,-.9,0,.15).castShadow=false;
 box(5.2,.045,.045,brass,windowGroup,0,2.45,.3,.01);
 const curtains:T.Mesh[]=[];
 const satin=new T.MeshPhysicalMaterial({color:'#f9e9cf',map:maps.satin,bumpMap:maps.satin,bumpScale:.004,roughness:.3,metalness:.02,sheen:1,sheenColor:new T.Color('#fff1d6'),sheenRoughness:.25,anisotropy:.7,side:T.DoubleSide});
 [-1,1].forEach(side=>{const geo=new T.PlaneGeometry(1,1,mobile?32:64,mobile?36:72),pos=geo.attributes.position;for(let i=0;i<pos.count;i++){const u=pos.getX(i),t=.5-pos.getY(i),pinch=Math.exp(-Math.pow((t-.60)/.17,2)),width=1.6-1.03*pinch,center=side*(1.98+.32*pinch);pos.setXYZ(i,center+u*width,2.6-t*5.48,.32+Math.cos(u*Math.PI*12)*(.12-.06*pinch)+.07*Math.sin(t*Math.PI))}geo.computeVertexNormals();const curtain=mesh(geo,satin,windowGroup);curtains.push(curtain);
  const tie=mesh(new T.TorusGeometry(.30,.027,12,48),brass,windowGroup,side*2.3,-.69,.34);tie.rotation.x=Math.PI/2;tie.scale.y=.67;
  tube([new T.Vector3(side*2.35,-.7,.54),new T.Vector3(side*2.25,-.94,.55),new T.Vector3(side*2.30,-1.15,.55)],.018,brass,windowGroup);cyl(.04,.075,.18,satin,windowGroup,side*2.30,-1.21,.55);
 });
 // Arched built-in bookcase.
 const niche=new T.Group();niche.position.set(3.35,0,-4.39);scene.add(niche);
 const arch=new T.Shape();arch.moveTo(-1.2,0);arch.lineTo(1.2,0);arch.lineTo(1.2,3.3);arch.absarc(0,3.3,1.2,0,Math.PI,false);arch.lineTo(-1.2,0);
 mesh(new T.ShapeGeometry(arch),velvet,niche,0,0,0);
 const inner=new T.Shape();inner.moveTo(-1.04,.06);inner.lineTo(1.04,.06);inner.lineTo(1.04,3.3);inner.absarc(0,3.3,1.04,0,Math.PI,false);inner.lineTo(-1.04,.06);mesh(new T.ShapeGeometry(inner),mat('#e8cbaa',.8),niche,0,0,.025);
 [1,2,3].forEach(y=>box(2.13,.09,.55,ivory,niche,0,y,.22));
 const shelfBooks:T.Group[]=[];for(let i=0;i<5;i++){const b=new T.Group();b.position.set(-.78+i*.25,2.34,.22);b.userData.environment='books';niche.add(b);shelfBooks.push(b);const h=.60+(i%2)*.13;box(.20,h,.30,mat([rose,'#e5c889','#eee0c4',rose,'#dba69a'][i]),b,0,0,0,.025);box(.17,h-.07,.29,ivory,b,.018,0,.01,.008);box(.025,h,.31,velvet,b,-.095,0,0,.008);box(.20,h,.025,mat([rose,'#dfc080','#eee0c4',rose,'#dba69a'][i]),b,0,0,.155,.008);for(const y of [-h*.31,h*.31])box(.19,.015,.008,brass,b,0,y,.157,.003)}
 cyl(.25,.18,.42,ivory,niche,.6,3.25,.22);sphere(.18,ivory,niche,.6,3.48,.22);
 box(.7,.43,.38,mat('#cfa49b'),niche,-.45,1.27,.22);box(.45,.48,.38,ivory,niche,.45,1.29,.22);
 box(2,.88,.54,velvet,niche,0,.46,.22);box(.06,.06,.04,brass,niche,-.45,.6,.53);box(.06,.06,.04,brass,niche,.45,.6,.53);
 // Wool rug: a scalloped silhouette with a woven surface.
 const rugShape=new T.Shape();for(let i=0;i<=240;i++){const a=i/240*Math.PI*2,r=3.15+.11*Math.cos(a*12),x=Math.cos(a)*r*1.2,y=Math.sin(a)*r*.82;i?rugShape.lineTo(x,y):rugShape.moveTo(x,y)}
 const rugGeo=new T.ShapeGeometry(rugShape),rugUV=rugGeo.attributes.uv;for(let i=0;i<rugUV.count;i++)rugUV.setXY(i,(rugUV.getX(i)+4)/8,(rugUV.getY(i)+3)/6);const rug=mesh(rugGeo,mat('#ffffff',1,{map:maps.rug,bumpMap:maps.weave,bumpScale:.04}),scene,0,.012,.2);rug.rotation.x=-Math.PI/2;
 const border:T.Vector3[]=[];for(let i=0;i<=240;i++){const a=i/240*Math.PI*2,r=2.94+.10*Math.cos(a*12);border.push(new T.Vector3(Math.cos(a)*r*1.2,.028,Math.sin(a)*r*.82+.2))}tube(border,.036,velvet,scene);
 // Peach marble oval pedestal table.
 const table=new T.Group();scene.add(table);cyl(.72,.88,1.48,marble,table,0,.78,0);const top=cyl(2.2,2.2,.19,marble,table,0,1.61,0);top.scale.x=1.26;
 const rim=cyl(2.19,2.14,.055,marble,table,0,1.72,0);rim.scale.x=1.26;
 const reflectionTarget=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});const reflectionCamera=new T.CubeCamera(.1,50,reflectionTarget);reflectionCamera.position.set(0,1.78,0);scene.add(reflectionCamera);let reflectionAt=Infinity;
 // Upholstered shell chair, piping and slender feet.
 const chair=new T.Group();chair.position.set(2.35,0,-1.45);chair.rotation.y=-.28;chair.userData.environment='avatar';scene.add(chair);
 const seat=sphere(1,velvet,chair,0,.95,.02);seat.scale.set(.84,.21,.77);
 const backShape=new T.Shape();backShape.moveTo(-.86,0);backShape.lineTo(.86,0);backShape.lineTo(.86,1.08);backShape.absarc(0,1.08,.86,0,Math.PI,false);backShape.lineTo(-.86,0);
 const back=mesh(new T.ExtrudeGeometry(backShape,{depth:.19,bevelEnabled:true,bevelSize:.1,bevelThickness:.07,bevelSegments:4,steps:1}),velvet,chair,0,1,-.67);back.rotation.x=-.10;const backVertices=back.geometry.attributes.position;for(let i=0;i<backVertices.count;i++){const x=backVertices.getX(i);backVertices.setZ(i,backVertices.getZ(i)+.20*Math.pow(x/.86,2))}back.geometry.computeVertexNormals();
 for(let i=-3;i<=3;i++){const x=i*.21;const pipe=box(.018,1.25,.022,mat('#d19b9e'),chair,x,1.76,-.44);pipe.rotation.z=-x*.12}
 [-.69,.69].forEach(x=>{const arm=sphere(1,velvet,chair,x,1.28,.05);arm.scale.set(.17,.19,.62);[-.52,.52].forEach(z=>{const leg=cyl(.045,.035,.8,brass,chair,x,.43,z);leg.rotation.z=-x*.1})});
 const avatar=createAvatar(assets);avatar.root.scale.setScalar(1.12);avatar.root.position.y=-.12;chair.add(avatar.root);
 const objects:Record<RoomObject,T.Group>={} as Record<RoomObject,T.Group>;const anchors:Record<string,T.Vector3>={};const selectable:T.Object3D[]=[];
 function interactive(key:RoomObject,x:number,y:number,z:number,anchor:T.Vector3){const g=new T.Group();g.position.set(x,y,z);g.userData.key=key;scene.add(g);objects[key]=g;anchors[key]=anchor;selectable.push(g);return g}
 // Laptop with a proper hinged screen, recessed keyboard and trackpad.
 const laptop=interactive('dashboard',1.3,1.76,-.80,new T.Vector3(1.3,2.35,-.80));laptop.rotation.y=2.25;
 const metal=mat('#d9c3aa',.38,{metalness:.45});box(1.45,.06,.97,metal,laptop,0,.035,0,.045);
 box(1.2,.006,.42,mat('#685e55'),laptop,0,.07,-.16,.02);for(let r=0;r<4;r++)for(let c=0;c<12;c++)box(.078,.009,.07,mat('#c7baa7'),laptop,-.53+c*.096,.078,-.31+r*.095,.008);
 box(.44,.008,.24,mat('#bba996',.45),laptop,0,.071,.28,.02);
 const lid=new T.Group();lid.position.set(0,.065,-.46);lid.rotation.x=-.23;laptop.add(lid);box(1.45,.94,.055,metal,lid,0,.47,0,.04);
 const displayCanvas=document.createElement('canvas');displayCanvas.width=768;displayCanvas.height=464;const dc=displayCanvas.getContext('2d')!;dc.fillStyle='#f5e9ca';dc.fillRect(0,0,768,464);dc.fillStyle='#8d5261';dc.font='28px Georgia';dc.fillText('Payments',45,60);dc.fillStyle='#d6c6a8';dc.fillRect(45,82,678,2);
 for(let i=0;i<3;i++){dc.fillStyle=['#b77c88','#cfb78f','#849173'][i];dc.beginPath();dc.roundRect(45,120+i*90,53,53,13);dc.fill();dc.fillStyle='#b3a58b';dc.fillRect(125,129+i*90,230,8);dc.fillStyle='#d9cbb0';dc.fillRect(125,150+i*90,320,6);dc.fillStyle='#b77c88';dc.fillRect(610,135+i*90,80,9)}
 const display=new T.CanvasTexture(displayCanvas);display.colorSpace=T.SRGBColorSpace;textures.push(display);mesh(new T.PlaneGeometry(1.3,.78),new T.MeshBasicMaterial({map:display}),lid,0,.49,.032);sphere(.012,mat('#363831'),lid,0,.903,.034);
 // Envelopes with folded paper, handwritten lines and wax seals.
 const envelopes=interactive('invoices',-.35,1.78,1.10,new T.Vector3(-.35,2.05,1.28));envelopes.rotation.y=-.2;
 for(let i=0;i<4;i++){const e=new T.Group();e.position.set(i*.017,i*.026,0);e.rotation.y=i*.035;envelopes.add(e);box(1.12,.02,.68,ivory,e,0,0,0,.005);
 const fold=new T.BufferGeometry();fold.setAttribute('position',new T.Float32BufferAttribute([-.55,.013,-.33,.55,.013,-.33,0,.015,.13],3));fold.computeVertexNormals();mesh(fold,mat('#eee0bf',.96,{side:T.DoubleSide}),e);
 const seal=cyl(.085,.09,.025,mat('#a45f69',.5),e,0,.026,.10);const sealInner=mesh(new T.TorusGeometry(.055,.005,6,24),brass,e,0,.041,.10);sealInner.rotation.x=Math.PI/2;
 }
 // Ribbed porcelain vase and a small, individually modelled sunflower bouquet.
 const flowers=interactive('followups',-1.55,1.77,-.35,new T.Vector3(-1.60,3.75,-.35));
 const vasePoints=[new T.Vector2(.18,0),new T.Vector2(.28,.04),new T.Vector2(.34,.23),new T.Vector2(.29,.57),new T.Vector2(.21,.66),new T.Vector2(.20,.69)];mesh(new T.LatheGeometry(vasePoints,64),ivory,flowers);
 for(let i=0;i<32;i++){const a=i/32*Math.PI*2;const pts=vasePoints.map(p=>new T.Vector3(Math.cos(a)*(p.x+.004),p.y,Math.sin(a)*(p.x+.004)));tube(pts,.007,mat('#e8ddc4'),flowers)}
 const blossoms:T.Group[]=[];
 const poses=[[-.28,1.25,.12],[.24,1.47,-.1],[-.15,1.65,-.13],[.34,1.08,.28],[-.43,1.02,-.15]];
 poses.forEach(([x,y,z],index)=>{tube([new T.Vector3(0,.25,0),new T.Vector3(x*.5,y*.65,z*.5),new T.Vector3(x,y,z)],.018,leafMat,flowers);
  const leaf=sphere(.15,leafMat,flowers,x*.45+.12,y*.5,z*.5);leaf.scale.set(.55,1.4,.12);leaf.rotation.z=-.7;
  const blossom=new T.Group();blossom.position.set(x,y,z);blossom.rotation.set(-.22+index*.08,.45+index*.10,index*.14);flowers.add(blossom);blossoms.push(blossom);
  for(let ring=0;ring<2;ring++)for(let j=0;j<15;j++){const a=j/15*Math.PI*2+ring*.2;const petal=sphere(.12,mat(ring?'#e9a51b':'#f6c02e',.8),blossom,Math.sin(a)*.20,Math.cos(a)*.20,-ring*.015);petal.scale.set(.5,1.55,.20);petal.rotation.z=-a;}
  const center=sphere(.126,mat('#60452b'),blossom,0,0,.03);center.scale.z=.40;
  for(let j=0;j<45;j++){const a=j*2.399,r=.016*Math.sqrt(j);const dot=sphere(.008,mat(j%2?'#896137':'#a07b43'),blossom,Math.cos(a)*r,Math.sin(a)*r,.07);dot.scale.z=.5}
 });
 // Tea, scalloped saucer, curved handle, spoon and animated steam.
 const tea=interactive('sound',.70,1.77,1.45,new T.Vector3(.95,2.1,1.65));
 cyl(.36,.30,.035,ivory,tea,0,.025,0);const cupPoints=[new T.Vector2(.11,.05),new T.Vector2(.20,.12),new T.Vector2(.24,.32),new T.Vector2(.235,.34),new T.Vector2(.218,.32),new T.Vector2(.18,.13),new T.Vector2(.10,.075)];mesh(new T.LatheGeometry(cupPoints,48),ivory,tea);
 cyl(.216,.216,.008,mat('#864f26',.22),tea,0,.295,0);const handle=mesh(new T.TorusGeometry(.105,.026,10,28),ivory,tea,.275,.22,0);handle.scale.y=1.15;
 box(.025,.018,.37,brass,tea,.28,.06,.12,.006);const spoon=sphere(.045,brass,tea,.28,.065,.3);spoon.scale.set(.65,.15,1);
 const steam:T.Mesh[]=[];for(let i=0;i<3;i++){const pts=[];for(let j=0;j<12;j++)pts.push(new T.Vector3(Math.sin(j*.7+i)*.035+i*.045-.045,.35+j*.04,Math.cos(j*.6+i)*.02));steam.push(tube(pts,.006,new T.MeshBasicMaterial({color:'#fff6dd',transparent:true,opacity:.28,depthWrite:false}),tea))}
 const notebook=interactive('documents',1.65,1.77,.65,new T.Vector3(3.35,1.75,-4.05));notebook.rotation.y=.25;delete notebook.userData.key;notebook.userData.environment='journal';
 box(.72,.08,.98,velvet,notebook,0,.05,0,.025);box(.65,.06,.90,ivory,notebook,.012,.085,0,.01);
 const coverPivot=new T.Group();coverPivot.position.set(-.36,.13,0);notebook.add(coverPivot);box(.72,.025,.98,velvet,coverPivot,.36,0,0,.012);
 const titleCanvas=document.createElement('canvas');titleCanvas.width=512;titleCanvas.height=640;const tc=titleCanvas.getContext('2d')!;tc.fillStyle=rose;tc.fillRect(0,0,512,640);tc.fillStyle='#f6e7c4';tc.textAlign='center';tc.font='34px Georgia';tc.fillText('My',256,270);tc.font='italic 45px Georgia';tc.fillText('journal',256,325);tc.fillRect(210,365,92,2);const titleMap=new T.CanvasTexture(titleCanvas);titleMap.colorSpace=T.SRGBColorSpace;textures.push(titleMap);const title=mesh(new T.PlaneGeometry(.65,.90),new T.MeshStandardMaterial({map:titleMap,roughness:.66}),coverPivot,.36,.014,0);title.rotation.x=-Math.PI/2;
 const pageCanvas=document.createElement('canvas');pageCanvas.width=512;pageCanvas.height=640;const pc=pageCanvas.getContext('2d')!;pc.fillStyle='#f7edcf';pc.fillRect(0,0,512,640);pc.fillStyle='#985d70';pc.font='italic 35px Georgia';pc.fillText('A little room to think.',40,95);pc.strokeStyle='#cfb997';for(let y=150;y<590;y+=45){pc.beginPath();pc.moveTo(40,y);pc.lineTo(470,y);pc.stroke()}const pageMap=new T.CanvasTexture(pageCanvas);pageMap.colorSpace=T.SRGBColorSpace;textures.push(pageMap);const page=mesh(new T.PlaneGeometry(.63,.89),mat('#ffffff',.88,{map:pageMap}),notebook,.012,.119,0);page.rotation.x=-Math.PI/2;
 const pen=cyl(.018,.018,.64,brass,notebook,.46,.05,0);pen.rotation.x=Math.PI/2;
 // A crooked pig painting straightens when touched; touch again to make it playful.
 const frameGroup=new T.Group();frameGroup.position.set(-2.3,3.1,-4.4);frameGroup.rotation.z=.11;frameGroup.userData.environment='portrait';scene.add(frameGroup);box(1.3,1.65,.09,frame,frameGroup);box(1.16,1.51,.08,ivory,frameGroup,0,0,.02);mesh(new T.PlaneGeometry(1.04,1.34),mat('#ffffff',.9,{map:maps.pig}),frameGroup,0,0,.065);
 // A pleated floor lamp doubles as the golden-hour switch.
 const lamp=new T.Group();lamp.position.set(4.25,0,-.35);lamp.userData.environment='lamp';scene.add(lamp);cyl(.46,.49,.12,marble,lamp,0,.07,0);cyl(.032,.04,2.72,brass,lamp,0,1.45,0);
 const shadeGeo=new T.CylinderGeometry(.40,.82,.67,96,1,true),shadePos=shadeGeo.attributes.position;for(let i=0;i<shadePos.count;i++){const a=Math.atan2(shadePos.getZ(i),shadePos.getX(i)),f=1+.037*Math.cos(a*48);shadePos.setX(i,shadePos.getX(i)*f);shadePos.setZ(i,shadePos.getZ(i)*f)}shadeGeo.computeVertexNormals();
 const shadeMaterial=new T.MeshPhysicalMaterial({color:rose,bumpMap:maps.velvet,bumpScale:.008,roughness:.65,side:T.DoubleSide,emissive:'#e9b64b',emissiveIntensity:.04});mesh(shadeGeo,shadeMaterial,lamp,0,2.85,0);cyl(.40,.40,.025,ivory,lamp,0,3.20,0);const lampLight=new T.PointLight('#ffcd7b',0,8,2);lampLight.position.set(0,2.55,0);lamp.add(lampLight);sphere(.08,ivory,lamp,0,2.7,0);
 selectable.push(casement,lamp,chair,frameGroup,...shelfBooks);
 anchors.avatar=new T.Vector3(3.15,1.65,-1.15);anchors.books=new T.Vector3(3.1,2.7,-4.0);anchors.journal=new T.Vector3(1.95,2.05,.75);anchors.portrait=new T.Vector3(-2.3,2.28,-4.15);
 let breeze=false,golden=false,bookOpen=false,journalOpen=false,portraitStraight=false;
 function notify(){if(!mobile)reflectionAt=performance.now()+2000;onAtmosphere({breeze,golden,bookOpen,journalOpen,portraitStraight})}
 function toggleWindow(){breeze=!breeze;notify()}
 function toggleLight(){golden=!golden;notify()}
 function interact(key:WorldAction){if(key==='window')toggleWindow();else if(key==='lamp')toggleLight();else if(key==='books'){bookOpen=!bookOpen;notify()}else if(key==='journal'){journalOpen=!journalOpen;notify()}else if(key==='portrait'){portraitStraight=!portraitStraight;notify()}else if(key==='avatar')avatar.act('turn',performance.now()*.001)}
 const batching=batchStaticMeshes(scene,new Set<T.Object3D>([...curtains,...steam]));host.dataset.meshesBefore=String(batching.before);host.dataset.meshesAfter=String(batching.after);host.dataset.roomTier=mobile?'mobile':'desktop';
 let assetsReady=false,announced=false,paused=false;void assets.ready().then(()=>{assetsReady=true});
 const pointer=new T.Vector2(),ray=new T.Raycaster();let down={x:0,y:0},hover:RoomObject|WorldAction|null=null,animFrame=0,disposed=false,transition:number|null=null;
 function hit(e:PointerEvent){const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);const hits=ray.intersectObjects(selectable,true);if(!hits.length)return null;let o:T.Object3D|null=hits[0].object;while(o&&!o.userData.key&&!o.userData.environment)o=o.parent;return (o?.userData.key||o?.userData.environment) as RoomObject|WorldAction|null}
 const move=(e:PointerEvent)=>{hover=hit(e);renderer.domElement.style.cursor=hover?'pointer':'grab'};
 const start=(e:PointerEvent)=>{down={x:e.clientX,y:e.clientY};transition=null};
 const end=(e:PointerEvent)=>{if(Math.hypot(e.clientX-down.x,e.clientY-down.y)<6){const key=hit(e);if(key&&['window','lamp','books','journal','portrait','avatar'].includes(key))interact(key as WorldAction);else if(key)onSelect(key as RoomObject)}};
 renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerdown',start);renderer.domElement.addEventListener('pointerup',end);renderer.domElement.addEventListener('webglcontextlost',onFailure);
 function resize(){const {width,height}=host.getBoundingClientRect();camera.aspect=width/Math.max(height,1);// Keep the desk and avatar in frame on portrait screens without moving the camera.
 camera.fov=width<=900?T.MathUtils.clamp(T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(21))/camera.aspect)),38,78):38;camera.updateProjectionMatrix();renderer.setSize(width,height)}
 const observer=new ResizeObserver(resize);observer.observe(host);resize();
 let last=0,lastShadow=0,lastProjection=0;function animate(ms:number){if(disposed)return;animFrame=requestAnimationFrame(animate);if(document.hidden||paused){last=ms;return}const dt=Math.min((ms-last)*.001,1/20);last=ms;const t=ms*.001;
  controls.dampingFactor=reduced.matches?1:1-Math.exp(-3.2*dt);controls.update();
  if(transition!==null){const orbit=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));orbit.theta=T.MathUtils.lerp(orbit.theta,transition,reduced.matches?1:1-Math.exp(-4*dt));orbit.phi=homeOrbit.phi;orbit.radius=homeOrbit.radius;if(Math.abs(orbit.theta-transition)<.0001){orbit.theta=transition;transition=null}camera.position.copy(new T.Vector3().setFromSpherical(orbit).add(controls.target));camera.lookAt(controls.target)}
  const ease=reduced.matches?1:1-Math.exp(-2.3*dt);
  casement.rotation.y=T.MathUtils.lerp(casement.rotation.y,breeze?-1.28:0,ease);
  const sunPosition=new T.Vector3(...(golden?[-9,3.4,1]:[-9,7,2]) as [number,number,number]);sun.position.lerp(sunPosition,ease);sun.intensity=T.MathUtils.lerp(sun.intensity,golden?2.8:3.6,ease);sun.color.lerp(new T.Color(golden?'#ffb862':'#fff1d9'),ease);hemi.intensity=T.MathUtils.lerp(hemi.intensity,golden?.60:1.5,ease);fill.intensity=T.MathUtils.lerp(fill.intensity,golden?.22:.65,ease);scene.environmentIntensity=T.MathUtils.lerp(scene.environmentIntensity,golden?.13:.28,ease);lampLight.intensity=T.MathUtils.lerp(lampLight.intensity,golden?24:0,ease);shadeMaterial.emissiveIntensity=T.MathUtils.lerp(shadeMaterial.emissiveIntensity,golden?.55:.015,ease);gardenMaterial.color.lerp(new T.Color(golden?'#efbc89':'#ffffff'),ease);
  frameGroup.rotation.z=T.MathUtils.lerp(frameGroup.rotation.z,portraitStraight?0:.11,ease);coverPivot.rotation.z=T.MathUtils.lerp(coverPivot.rotation.z,journalOpen?2.65:0,ease);
  shelfBooks.forEach((b,i)=>{b.position.z=T.MathUtils.lerp(b.position.z,bookOpen?.70+(i%2)*.14:.22,ease);b.rotation.y=T.MathUtils.lerp(b.rotation.y,bookOpen?(i-2)*.18:0,ease);b.position.y=2.34+(!reduced.matches&&hover==='books'?Math.sin(t*2+i)*.015:0)});
  const pose=avatar.update(t,reduced.matches);chair.rotation.y=-.28+pose.turn;
  if(!reduced.matches){curtains.forEach((c,i)=>{c.rotation.x=Math.sin(t*.8+i)*(breeze?.022:.001);c.rotation.z=Math.sin(t*.6+i)*(breeze?.008:0)});blossoms.forEach((b,i)=>b.rotation.z=i*.14+Math.sin(t*.65+i)*(breeze?.04:.008));steam.forEach((s,i)=>{s.position.y=Math.sin(t*.7+i)*.04;s.rotation.y=t*.16+i});}
  Object.entries(objects).forEach(([key,g])=>{const goal=hover===key?1.018:1;g.scale.lerp(new T.Vector3(goal,goal,goal),.1)});
  if(!mobile&&ms>reflectionAt&&assetsReady){reflectionAt=Infinity;table.visible=false;reflectionCamera.update(renderer,scene);table.visible=true;marble.envMap=reflectionTarget.texture;marble.envMapIntensity=.8;marble.needsUpdate=true;}
  if(ms-lastShadow>(mobile?100:50)){renderer.shadowMap.needsUpdate=true;lastShadow=ms}
  renderer.render(scene,camera);
  if(assetsReady&&!announced){announced=true;host.dataset.interactiveMs=String(Math.round(performance.now()-started));host.dataset.drawCalls=String(renderer.info.render.calls);host.dataset.triangles=String(renderer.info.render.triangles);if(!mobile)reflectionAt=ms+3500;onReady()}
  if(ms-lastProjection<50)return;lastProjection=ms;const points:Record<string,{x:number;y:number;visible:boolean}>={};for(const [key,v]of Object.entries(anchors)){const p=v.clone().project(camera);points[key]={x:(p.x*.5+.5)*host.clientWidth,y:(-.5*p.y+.5)*host.clientHeight,visible:p.z<1&&Math.abs(p.x)<.98&&Math.abs(p.y)<.93}}onProject(points);
 }animFrame=requestAnimationFrame(animate);
 return {toggleWindow,toggleLight,interact,setPaused(value:boolean){paused=value},avatarAction(kind:'turn'|'reach'){avatar.act(kind,performance.now()*.001)},resetView(){transition=homeOrbit.theta},rotate(direction:number){transition=T.MathUtils.clamp((transition??controls.getAzimuthalAngle())+direction*.045,controls.minAzimuthAngle,controls.maxAzimuthAngle)},dispose(){disposed=true;cancelAnimationFrame(animFrame);observer.disconnect();controls.dispose();renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerdown',start);renderer.domElement.removeEventListener('pointerup',end);renderer.domElement.removeEventListener('webglcontextlost',onFailure);scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.Sprite){if(o instanceof T.Mesh)o.geometry.dispose();const materials=Array.isArray(o.material)?o.material:[o.material];materials.forEach(m=>m.dispose())}});geometryCache.forEach(g=>g.dispose());assets.dispose();reflection.dispose();reflectionTarget.dispose();renderer.dispose();renderer.domElement.remove()}};
}

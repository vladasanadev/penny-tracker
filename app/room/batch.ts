import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/** Combine static siblings only: moving groups, raycast ownership and animated meshes survive. */
export function batchStaticMeshes(root:T.Object3D,animated:ReadonlySet<T.Object3D>){
 const parents:T.Object3D[]=[];let before=0;root.traverse(object=>{parents.push(object);if(object instanceof T.Mesh)before++});
 for(const parent of parents){
  const batches=new Map<string,T.Mesh[]>();
  for(const child of parent.children){if(!(child instanceof T.Mesh)||Array.isArray(child.material)||child.material.transparent||animated.has(child)||child.children.length)continue;
   const key=[child.material.uuid,child.castShadow,child.receiveShadow,!!child.geometry.index,Object.keys(child.geometry.attributes).sort().join(',')].join(':');
   const list=batches.get(key)||[];list.push(child);batches.set(key,list);
  }
  for(const meshes of batches.values()){if(meshes.length<2)continue;
   const copies=meshes.map(mesh=>{mesh.updateMatrix();return mesh.geometry.clone().applyMatrix4(mesh.matrix)});
   const geometry=mergeGeometries(copies,false);copies.forEach(copy=>copy.dispose());if(!geometry)continue;
   geometry.computeBoundingSphere();geometry.computeBoundingBox();const combined=new T.Mesh(geometry,meshes[0].material);combined.castShadow=meshes[0].castShadow;combined.receiveShadow=meshes[0].receiveShadow;parent.add(combined);meshes.forEach(mesh=>parent.remove(mesh));
  }
 }
 let after=0;root.traverse(object=>{if(object instanceof T.Mesh)after++});return {before,after};
}

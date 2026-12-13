import {createHash} from 'node:crypto';
import {readdir,readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const dist=fileURLToPath(new URL('../dist/',import.meta.url));
export async function releaseManifest(root=dist){
  async function list(directory){
    const entries=await readdir(join(root,directory),{withFileTypes:true});
    const files=await Promise.all(entries.map(entry=>{
      const path=directory+entry.name;
      return entry.isDirectory()?list(path+'/'):[path];
    }));
    return files.flat();
  }
  const paths=(await list('')).filter(path=>path!=='release.json').sort();
  const hash=createHash('sha256');
  for(const path of paths){
    const bytes=await readFile(join(root,path));
    hash.update(path+'\0'+bytes.length+'\0').update(bytes);
  }
  return {build:hash.digest('hex').slice(0,16),modules:paths.filter(path=>path.endsWith('.js'))};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const release=await releaseManifest();
  await writeFile(join(dist,'release.json'),JSON.stringify(release,null,2)+'\n');
  console.log('Little Borough build '+release.build);
}

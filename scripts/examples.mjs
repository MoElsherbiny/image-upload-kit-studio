import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import ts from 'typescript';
import { createServer } from 'vite';

const server = await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false},appType:'custom'});
const dir = await mkdtemp(join(process.cwd(),'.examples-'));
try {
  const { buildCodeScenarios } = await server.ssrLoadModule('/src/data/codeScenarios.ts');
  const image = {
    altText:'Sample', width:400, height:256, blurColor:'#58646a', blurDataUrl:'data:image/webp;base64,AA==',
    blurHash:'LEHV6nWB2yk8pyo0adR*.7kCMdnj', format:'webp', size:5800,
  };
  const names = [];
  const add = async (name,source) => {
    const file = join(dir,name);
    names.push(file);
    await writeFile(file,source);
  };
  await add('auth.ts','export const verifyUploadPermission = async () => false;');
  for (const preset of ['cover','avatar']) {
    const samples = buildCodeScenarios(image,{
      framework:'react', preset, duration:400, priority:true, showShimmer:true,
      revealScale:1.02, objectFit:'cover', placeholderMode:'auto', colorPlaceholder:'flat',
      simulateError:preset === 'avatar',
    });
    for (const sample of samples) await add(preset+'-'+sample.id+'.tsx',sample.code);
  }
  const options = {
    strict:true, skipLibCheck:true, noEmit:true, target:ts.ScriptTarget.ES2022,
    module:ts.ModuleKind.ESNext, moduleResolution:ts.ModuleResolutionKind.Bundler,
    jsx:ts.JsxEmit.ReactJSX, types:['node','vite/client'],
  };
  const errors = ts.getPreEmitDiagnostics(ts.createProgram(names, options));
  if (errors.length) throw new Error(ts.formatDiagnostics(errors,{
    getCanonicalFileName:s=>s, getCurrentDirectory:process.cwd, getNewLine:()=> '\n',
  }));
  console.log('React and upload route examples typechecked');
} finally {
  await server.close();
  await rm(dir,{recursive:true,force:true});
}

import {writeFileSync} from 'node:fs';
import {read} from '../src/local-io.mjs';
import {openReceiptDirectory} from '../src/receipt-directory.mjs';
try{
 const [op,profile,folder,value,output,...extra]=process.argv.slice(2);
 if(extra.length||!['add','read'].includes(op)||!folder||!value||(op==='add'&&output)||(op==='read'&&!output))
  throw Error('Expected add PROFILE FOLDER RECEIPT | read PROFILE FOLDER SHA256 OUTPUT');
 const store=openReceiptDirectory(folder,profile);
 try{
  if(op==='add')console.log(await store.add(read(value,2621440).toString('latin1')));
  else{const body=await store.read(value);if(body===null)throw Error('Receipt not found');writeFileSync(output,body,{flag:'wx'});}
 }finally{store.close();}
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}

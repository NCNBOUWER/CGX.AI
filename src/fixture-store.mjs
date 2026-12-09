import { DatabaseSync } from 'node:sqlite';
import { sha256 } from './reference.mjs';
import { replayRaphael } from './raphael-adapter.mjs';
import { verifySlice } from './capacity-slice.mjs';
export function openFixtureStore(path,profile='raphael'){
 const verify=profile==='raphael'?replayRaphael:profile==='stage-slice'?verifySlice:null;
 if(!verify)throw Error('Unknown fixture profile');
 const db=new DatabaseSync(path);
 try {
 db.exec('CREATE TABLE IF NOT EXISTS fixture_receipts (digest TEXT PRIMARY KEY NOT NULL, body TEXT NOT NULL) STRICT');
 const get=db.prepare('SELECT body FROM fixture_receipts WHERE digest=?');
 const put=db.prepare('INSERT OR IGNORE INTO fixture_receipts(digest,body) VALUES(?,?)');
 return {
  async add(body){
   if(!await verify(body))throw Error('Fixture replay failed');
   const digest=sha256(Buffer.from(body));put.run(digest,body);
   if(get.get(digest)?.body!==body)throw Error('Database receipt mismatch');
   return digest;
  },
  async read(digest){
   if(typeof digest!=='string'||!/^[0-9a-f]{64}$/.test(digest))throw Error('Invalid digest');
   const row=get.get(digest);
   if(!row)return null;
   if(sha256(Buffer.from(row.body))!==digest||!await verify(row.body))throw Error('Stored replay failed');
   return row.body;
  },
  close(){db.close()}
 };
 } catch(e){db.close();throw e;}
}

import {DatabaseSync} from 'node:sqlite';
import {FiveTritObject as F,sha256} from './reference.mjs';
import {verifyHandoff} from './offline-handoff.mjs';

export function claimReviewReceipt(path,request){
 const result=verifyHandoff(request),receipt=F.encode({...result,claim:'recorded-locally'});
 const db=new DatabaseSync(path);
 try{
  db.exec('CREATE TABLE IF NOT EXISTS offline_handoff_claims (issuer TEXT NOT NULL, nonce TEXT NOT NULL, receipt_sha256 TEXT NOT NULL, PRIMARY KEY(issuer,nonce)) STRICT');
  const insert=db.prepare('INSERT OR IGNORE INTO offline_handoff_claims(issuer,nonce,receipt_sha256) VALUES(?,?,?)');
  if(insert.run(result.issuer,result.nonce,sha256(Buffer.from(receipt))).changes!==1)throw Error('Challenge already consumed');
  return receipt;
 }finally{db.close();}
}

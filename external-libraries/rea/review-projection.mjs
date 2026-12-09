import {readFileSync} from 'node:fs';
import {FiveTritObject as F,sha256} from '../../src/reference.mjs';
import {verifyShelf} from '../../src/external-library.mjs';

const here=name=>new URL(name,import.meta.url);
const get=name=>readFileSync(here(name),'utf8');
export const readReaCoverage=()=>F.decode(get('coverage.ft5'));
export function runRea(body){
 const q=F.decode(body);
 const available=['provenance','proposal','availability'];
 if(q?.schema!=='cgx.rea.review-request/1'||!Array.isArray(q.sections)||!q.sections.length||
    new Set(q.sections).size!==q.sections.length||!q.sections.every(s=>available.includes(s))||
    F.encode({schema:q.schema,sections:q.sections})!==body)throw Error('Select only provenance, proposal or availability from the pinned REA study');
 const {library,source,receipt,proposal}=verifyShelf().reviewed.get('rea');
 const rows={
  provenance:{finding:'The saved receipt matches the pinned documentation and licence digests.',
    status:'receipt-matches-pins',evidence:['BIBLIOGRAPHY.md','review-receipt.ft5'],
    limits:['This is receipt readback, not an independent re-read of the upstream Git blobs.','The root licence does not clear dependencies.']},
  proposal:{finding:'The study retained an evidence-and-limitations review pattern.',
    status:proposal.profile,evidence:['review-batch.ft5','review-receipt.ft5'],
    limits:['The proposal is not an executable or verified upstream interface.']},
  availability:{finding:'CGX.AI provides this local review view; REA itself is not installed or packaged here.',
    status:'bounded-workflow-only',evidence:['coverage.ft5','../catalog.ft5'],
    limits:['No executable analysis or product parity is claimed.','No CGX.CCC package has been verified.']}
 };
 return F.encode({schema:'cgx.rea.review-projection/1',source:{repository:source.repo,revision:source.revision,receiptSHA256:library.receiptSHA256,reviewDecision:receipt.decision},
  basis:{request:sha256(Buffer.from(body)),coverage:sha256(Buffer.from(get('coverage.ft5')))},
  findings:q.sections.map(id=>({id,...rows[id]})),authority:'none',sourceExecuted:false,parity:false});
}

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FiveTritObject as F,sha256} from '../src/reference.mjs';
import {readDriveResume,chooseDriveFolders,closeDrivePass} from '../src/drive-resume.mjs';
const row=(id,group='uncrawled-project-listing')=>({account:0,id,path:['fixture',id],group,pagePending:false});
const prev=[row('fixture_01'),row('fixture_02'),row('held_sample','archive-held')];
const raw=F.encode({schema:'cgx.drive.resume-part/1',scope:'achilles-drive',rows:prev,authority:'none'});
const manifest=F.encode({schema:'cgx.drive.scoped-delta/1',scope:'achilles-drive',remainingListings:3,pendingArchive:1,
 pendingParts:[{name:'resume-001.ft5',sha256:sha256(Buffer.from(raw))}],authority:'none'});
const read=x=>x==='manifest.ft5'?manifest:raw;
test('manual Drive resume reopens the pinned queue, excludes held, and retains incomplete folders',()=>{
 const p=readDriveResume(read),selected=chooseDriveFolders(p,1);
 assert.equal(selected[0].id,'fixture_01');
 assert.equal(chooseDriveFolders(p,128).some(x=>x.id==='held_sample'),false);
 const next=closeDrivePass(p,{selected:['fixture_01','fixture_02'],complete:['fixture_01'],
  discovered:[row('fixture_03'),row('fixture_01'),row('held_sample')]});
 const checked=readDriveResume(k=>next.out.get(k));
 assert.deepEqual(checked.rows.map(x=>x.id),['fixture_02','fixture_03','held_sample']);
 assert.equal(checked.manifest.pendingArchive,1);
 assert.equal(checked.manifest.observationBasis,'operator-reported-folder-listings');
 assert.equal(checked.manifest.previousManifest,p.previousSHA256);
});
test('invalid hashes and fabricated or held closure fail without losing pending entries',()=>{
 assert.throws(()=>readDriveResume(k=>k==='manifest.ft5'?manifest:raw+'0'),/digest/);
 const p=readDriveResume(read);
 assert.throws(()=>closeDrivePass(p,{selected:['held_sample'],complete:['held_sample'],discovered:[]}),/observations/);
 assert.throws(()=>closeDrivePass(p,{selected:['fixture_01'],complete:['fixture_02'],discovered:[]}),/observations/);
});

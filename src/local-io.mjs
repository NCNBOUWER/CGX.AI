import { openSync, closeSync, fstatSync, readSync } from 'node:fs';
export function read(file, cap) {
  const fd = openSync(file,'r');
  try {
    const st=fstatSync(fd);
    if (!st.isFile() || st.size>cap) throw Error('Expected a bounded regular file');
    const b=Buffer.alloc(st.size+1);
    let offset=0,n;
    while(offset<b.length && (n=readSync(fd,b,offset,b.length-offset,null))>0) offset+=n;
    if(offset!==st.size) throw Error('Input size changed while reading');
    return b.subarray(0,offset);
  } finally { closeSync(fd); }
}

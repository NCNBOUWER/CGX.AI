import { createHash } from 'node:crypto';
import { FiveTritObject } from './reference.mjs';
import {makeFrontier} from './frontier-core.mjs';
export const frontier=makeFrontier(FiveTritObject,data=>createHash('sha256').update(data).digest());

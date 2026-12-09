import { FiveTritObject } from './reference.mjs';
import { facetAddress } from './toolkit.mjs';
const headings={
 "S": [
  {
   "id": "S0",
   "label": "Fundamental software architecture",
   "state": "catalogued"
  },
  {
   "id": "S1",
   "label": "Code, file and carrier structures",
   "state": "catalogued"
  },
  {
   "id": "S2",
   "label": "Hybrid file designation and interfile conversion",
   "state": "catalogued"
  },
  {
   "id": "S3",
   "label": "FileSpace layout and internal geometry",
   "state": "catalogued"
  },
  {
   "id": "S4",
   "label": "Multidirectional computation and interaction",
   "state": "catalogued"
  },
  {
   "id": "S5",
   "label": "LOAD internal library and surface architecture",
   "state": "catalogued"
  },
  {
   "id": "S6",
   "label": "UniSpace and independent surface designation",
   "state": "catalogued"
  },
  {
   "id": "S7",
   "label": "DataSpace and decentralized data architecture",
   "state": "catalogued"
  },
  {
   "id": "S8",
   "label": "Fractalized interoperability and decentralized networks",
   "state": "catalogued"
  },
  {
   "id": "S9",
   "label": "Rolling handshake and connection architecture",
   "state": "catalogued"
  },
  {
   "id": "S10",
   "label": "N-to-N computation, engines and renderers",
   "state": "catalogued"
  },
  {
   "id": "S11",
   "label": "GUIOS and human–machine interaction",
   "state": "catalogued"
  },
  {
   "id": "S12",
   "label": "PrintSpace and physical realization",
   "state": "catalogued"
  },
  {
   "id": "S13",
   "label": "Intelligence embodiment and independent computational surfaces",
   "state": "catalogued"
  },
  {
   "id": "S14",
   "label": "Object lifecycle, Press/Mint and version control",
   "state": "catalogued"
  },
  {
   "id": "S15",
   "label": "Runtime, verification and operational governance",
   "state": "catalogued"
  }
 ],
 "C": [
  {
   "id": "C0",
   "label": "Physical computation and hardware",
   "state": "catalogued"
  },
  {
   "id": "C1",
   "label": "Binary interoperability and Shredder",
   "state": "catalogued"
  },
  {
   "id": "C2",
   "label": "Ternary primitives",
   "state": "catalogued"
  },
  {
   "id": "C3",
   "label": "Ternary instruction language",
   "state": "catalogued"
  },
  {
   "id": "C4",
   "label": "LOAD and CGX shorthand",
   "state": "catalogued"
  },
  {
   "id": "C5",
   "label": "Raphael, mathematical operators and probability",
   "state": "catalogued"
  },
  {
   "id": "C6",
   "label": "T173 geometric and topological language",
   "state": "catalogued"
  },
  {
   "id": "C7",
   "label": "Geofractal composition",
   "state": "catalogued"
  },
  {
   "id": "C8",
   "label": "Semantic language and memory",
   "state": "catalogued"
  },
  {
   "id": "C9",
   "label": "Intelligence and cognition",
   "state": "catalogued"
  },
  {
   "id": "C10",
   "label": "Agency and native execution",
   "state": "catalogued"
  },
  {
   "id": "C11",
   "label": "Collective intelligence and universatile systems",
   "state": "catalogued"
  }
 ],
 "B": [
  {
   "id": "B0",
   "label": "Product foundations and reusable blanks",
   "state": "catalogued"
  },
  {
   "id": "B1",
   "label": "Contract Row components",
   "state": "catalogued"
  },
  {
   "id": "B2",
   "label": "System-level contract library",
   "state": "catalogued"
  },
  {
   "id": "B3",
   "label": "Source, file and conversion components",
   "state": "catalogued"
  },
  {
   "id": "B4",
   "label": "Raphael, T173 and computational primitives",
   "state": "catalogued"
  },
  {
   "id": "B5",
   "label": "Parameterization and reusable mathematical facets",
   "state": "catalogued"
  },
  {
   "id": "B6",
   "label": "Interface components",
   "state": "catalogued"
  },
  {
   "id": "B7",
   "label": "Interaction and tailoring components",
   "state": "catalogued"
  },
  {
   "id": "B8",
   "label": "Physical product constituents",
   "state": "catalogued"
  },
  {
   "id": "B9",
   "label": "PrintSpace realization components",
   "state": "catalogued"
  },
  {
   "id": "B10",
   "label": "Intelligence components",
   "state": "catalogued"
  },
  {
   "id": "B11",
   "label": "Product and business components",
   "state": "catalogued"
  },
  {
   "id": "B12",
   "label": "Financial and impact components",
   "state": "catalogued"
  },
  {
   "id": "B13",
   "label": "Connection and operational components",
   "state": "catalogued"
  },
  {
   "id": "B14",
   "label": "Reusable compositional methods",
   "state": "catalogued"
  },
  {
   "id": "B15",
   "label": "Reconciliation and qualification methods",
   "state": "catalogued"
  }
 ]
};
const bindings={
 'S1':['cgx:toolkit:intake'],'S2':['cgx:toolkit:reassemble'],'S3':['cgx:raphael:environment60'],
 'S7':['cgx:dataspace:fixture-store'],'S10':['cgx:raphael:environment60'],'S15':['cgx:raphael:local-replay'],
 'C1':['cgx:toolkit:intake'],'C2':['cgx:toolkit:atlas'],'C5':['cgx:raphael:normal-reflectance'],
 'C6':['cgx:raphael:environment60'],'C7':['cgx:raphael:environment60'],
 'B3':['cgx:toolkit:intake'],'B4':['cgx:raphael:environment60']
};
export function crosswalk(){
 const families=Object.entries(headings).map(([name,entries],i)=>({
  name,entries:entries.map((item,j)=>({...item,path:facetAddress([i+1,j+1]),bindings:bindings[item.id]??[]}))
 }));
 families.push({name:'DataSpace',entries:[{id:'D-reference-local',label:'Local typed fixture receipts',state:'reference-implemented',path:facetAddress([4,1]),bindings:['cgx:dataspace:fixture-store']}]});
 return {schema:'cgx.crosswalk/1',families,notes:['Bindings are tested slices, not full implementation status for a register heading.','D-reference-local is new, not a recovered canonical D-series designation.']};
}
export const crosswalkFT5=()=>FiveTritObject.encode(crosswalk());

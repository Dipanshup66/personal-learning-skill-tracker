// Task 1 regression test: syncSheet merge must not lose local progress.
// Run: node tests/sync-merge.test.js
const fs=require("fs"),path=require("path"),assert=require("assert");
const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const m=html.match(/\/\/ MERGE_START([\s\S]*?)\/\/ MERGE_END/);
assert(m,"merge block not found in index.html");
const mergeSheetData=new Function(m[1]+";return mergeSheetData;")();

const local={
  skills:[{id:"sk1",name:"Java",cat:"Backend",desc:"old"},{id:"id999",name:"Kubernetes",cat:"DevOps",desc:"mine"}],
  topics:[
    {id:"tp3",skill:"Java",name:"Inheritance",parent:"tp2",status:"completed",knowledge:4,practical:3,confidence:8,theory:4,realProject:2,interview:3,lastStudied:"2026-12-29",nextRevision:"2027-01-05",notes:"my notes",resources:"my link",desc:"local desc"},
    {id:"id1000",skill:"Java",name:"My Custom Topic",parent:"",status:"learning",knowledge:2,practical:1,confidence:5,theory:2,realProject:0,interview:1,lastStudied:"2026-12-30",nextRevision:"",notes:"",resources:"",desc:""},
    {id:"tp4",skill:"Java",name:"Polymorphism",parent:"tp2",status:"learning",knowledge:2,practical:1,confidence:4,theory:2,realProject:0,interview:0,lastStudied:"",nextRevision:"",notes:"",resources:"",desc:""}
  ],
  courses:[{id:"cs1",skill:"Java",title:"Old Title",provider:"Old",kind:"free",level:"Beginner",status:"in_progress",url:"old",why:"old"}],
  logs:[{id:"l1"}],notes:[{id:"n1"}],revisions:[],quizScores:[{score:80}],activity:[],settings:{name:"Dipanshu"},
  deleted:{skills:[],topics:["tp4"],courses:[]}
};
// Fresh sheet: renamed topic/course, zeroed progress, deleted topic still in sheet, new topic tp99
const fresh={
  skills:[{id:"sk1",name:"Java",cat:"Backend",desc:""}],
  topics:[
    {id:"tp3",skill:"Java",name:"Inheritance (renamed)",parent:"",status:"not_started",knowledge:0,practical:0,confidence:0,theory:0,realProject:0,interview:0,lastStudied:"",nextRevision:"",notes:"",resources:"",desc:""},
    {id:"tp4",skill:"Java",name:"Polymorphism",parent:"",status:"not_started",knowledge:0,practical:0,confidence:0,theory:0,realProject:0,interview:0,lastStudied:"",nextRevision:"",notes:"",resources:"",desc:""},
    {id:"tp99",skill:"Java",name:"New Sheet Topic",parent:"",status:"not_started",knowledge:0,practical:0,confidence:0,theory:0,realProject:0,interview:0,lastStudied:"",nextRevision:"",notes:"",resources:"",desc:""}
  ],
  courses:[{id:"cs1",skill:"Java",title:"New Title",provider:"New",kind:"free",level:"Beginner",status:"planned",url:"new",why:"new"}]
};
const out=mergeSheetData(local,fresh);
const inh=out.topics.find(t=>t.id==="tp3");
assert(inh,"tp3 missing");
assert.strictEqual(inh.name,"Inheritance (renamed)","base name should update from sheet");
["status","knowledge","practical","confidence","theory","realProject","interview","lastStudied","nextRevision","notes","resources","parent"]
  .forEach(k=>assert.deepStrictEqual(inh[k],local.topics[0][k],`local field lost: ${k}`));
assert(out.topics.some(t=>t.id==="id1000"&&t.status==="learning"),"user-added topic lost");
assert(!out.topics.some(t=>t.id==="tp4"),"deleted topic resurrected");
assert(out.topics.some(t=>t.id==="tp99"),"new sheet topic not added");
assert(out.skills.some(s=>s.id==="id999"),"user-added skill lost");
const cs=out.courses.find(c=>c.id==="cs1");
assert.strictEqual(cs.title,"New Title");assert.strictEqual(cs.status,"in_progress","course status (progress) lost");
assert.deepStrictEqual(out.logs,local.logs);assert.deepStrictEqual(out.quizScores,local.quizScores);
assert.deepStrictEqual(out.deleted.topics,["tp4"],"tombstones lost");
// Idempotent: merging again changes nothing
assert.deepStrictEqual(mergeSheetData(out,fresh),out,"merge not idempotent");
console.log("PASS sync-merge: progress kept, base updated, user-added kept, deleted stays deleted, idempotent");

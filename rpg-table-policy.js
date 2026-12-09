/* V5 boundary: no rolls, inventories or private journals cross a free-table room. */
export const TABLE='table-free', GUIDED='guided';
export const validMode=mode=>[TABLE,GUIDED].includes(mode);
const clone=x=>JSON.parse(JSON.stringify(x));
const pick=(value,keys)=>Object.fromEntries(keys.filter(k=>value?.[k]!==undefined).map(k=>[k,clone(value[k])]));
export function tacticalState(value){
 const s=pick(value,['characterId','characterName','portrait','stateEpoch','stateRevision','hp','ac','statuses','concentration','updatedAt']);
 s.concentration=!!value.concentration;s.hp=pick(value.hp,['current','max','temp']);// Les trois disponibilités viennent exclusivement de l'état du Companion.
 // The caster publishes the declaration with its own tactical state.
 const blessing=value.blessing;
 if(value.characterId==='zephyr'&&s.concentration&&blessing&&
  typeof blessing.id==='string'&&/^[\w-]{1,64}$/.test(blessing.id)&&
  typeof blessing.room==='string'&&/^[\w-]{6,32}$/.test(blessing.room)&&
  Number.isInteger(blessing.remaining)&&blessing.remaining>=1&&blessing.remaining<=10&&
  Array.isArray(blessing.targets)&&blessing.targets.length>=1&&blessing.targets.length<=5&&
  blessing.targets.every(target=>typeof target==='string'&&target.length>0&&target.length<=120)){
  s.blessing={id:blessing.id,room:blessing.room,remaining:blessing.remaining,targets:[...new Set(blessing.targets)]};
 }
 if(value.characterId==='kobe'&&Array.isArray(value.inspirations)){
  s.inspirations=value.inspirations.slice(-20).filter(e=>e&&typeof e.id==='string'&&/^[\w-]{1,64}$/.test(e.id)&&
   ['rufus','kentaro','wonq'].includes(e.target)&&typeof e.room==='string'&&/^[\w-]{6,32}$/.test(e.room)&&
   Number.isSafeInteger(e.expiresAt)&&e.expiresAt>Date.now()&&e.expiresAt<=Date.now()+610000)
   .map(e=>pick(e,['id','room','target','expiresAt']));
 }
 if(['rufus','kentaro','wonq'].includes(value.characterId)&&typeof value.usedInspiration==='string'&&/^[\w-]{1,64}$/.test(value.usedInspiration)){
  s.usedInspiration=value.usedInspiration;
 }
 s.turn=pick(value.turn,['action','bonus','reaction']);return s;
}
export function tacticalRow(a){
 const enemy=a.kind==='enemy',row=pick(a,['id','name','portrait','role','kind','ownerId','companionId','initiative','activeTurn','conditions']);
 if(!enemy)return {...row,...pick(a,['health','ac','action','bonus','reaction','concentration','lifeStatus','usedInspiration'])};
 // Hostile disclosure is opt-in, including on the wire (not merely hidden by CSS).
 if(a.publicHealth===true&&a.health)row.health=pick(a.health,['current','max','temp']);
 if(a.publicAc===true)row.ac=a.ac;
 return row;
}
export function tacticalPayload(q={}){
 const p=pick(q,['version','combatId','syncEpoch','syncRevision','groupRevision','healthActorId','round','activeParticipantId','session','machine','text','requestId']);
 if(q.session)p.session=pick(q.session,['phase','markerOnly','activeCharacterId','activeName','activeKind','round','turnIndex','activeParticipantId','turnStartRevision','summonActor','combatId','syncEpoch','sessionRevision','text','resetCombat','ready']);
 if(Array.isArray(q.conditionActors))p.conditionActors=q.conditionActors.map(tacticalRow);
 if(Array.isArray(q.targets))p.targets=q.targets.map(t=>pick(t,['id','name','portrait','creatureType','boss','conditions']));
 return p;
}
export const tableEvents=new Set(['initiative:rolled','turn:end-request']);
export // Table libre : seules les publications du Companion font autorité pour ses PV et états.
const tableCommands=new Set(['state:sync','targets:set','target:clear','message:gm','initiative:request','initiative:retry','turn:grant','turn:close','defense:turn-ended']);
export function tableCommand(event){
 if(!tableCommands.has(event.type))return null;
 return {...event,payload:tacticalPayload(event.payload)};
}

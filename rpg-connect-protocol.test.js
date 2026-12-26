import {test} from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
process.env.RPG_CONNECT_GM_KEY='test-key-abcdefghijklmnopqrstuvwxyz';process.env.PORT='0';
const {server,wss}=await import('./rpg-connect-server.js');
await new Promise(resolve=>server.listening?resolve():server.once('listening',resolve));
const url=`ws://127.0.0.1:${server.address().port}`;
const open=()=>new Promise((resolve,reject)=>{let ws=new WebSocket(url);ws.once('open',()=>resolve(ws));ws.once('error',reject)});
const send=(ws,message)=>ws.send(JSON.stringify({v:1,protocolVersion:1,clientCapabilities:['hybrid-resolution-v4','event-receipts','initiative-ack','attack-id-ledger','authoritative-save-v1','state-revisions','condition-revisions'],...message}));
const wait=(ws,type)=>new Promise((resolve,reject)=>{let timer=setTimeout(()=>{ws.off('message',receive);reject(Error('timeout '+type))},1500);function receive(raw){const value=JSON.parse(String(raw));if(value.type!==type)return;clearTimeout(timer);ws.off('message',receive);resolve(value)}ws.on('message',receive)});

test('un joueur sans jeton ne peut pas rejoindre une salle avant émission de son invitation',async()=>{
 const gm=await open();const welcome=wait(gm,'welcome');
 send(gm,{type:'hello',role:'gm',sessionMode:'guided',key:process.env.RPG_CONNECT_GM_KEY});
 const room=(await welcome).room;
 try {
   for(const characterId of ['kobe','samoth']){
     const player=await open();const denied=wait(player,'error');
     send(player,{type:'hello',role:'player',room,characterId,token:''});
     assert.match((await denied).message,/Invitation invalide/);player.close();
   }
 }finally{gm.close();}
});

test('salle, invitation, événement, déduplication, commande MJ et ack',async()=>{
 const gm=await open();let welcome=wait(gm,'welcome');send(gm,{type:'hello',role:'gm',sessionMode:'guided',key:process.env.RPG_CONNECT_GM_KEY});const room=(await welcome).room;assert.ok(room);
 let invite=wait(gm,'invite');send(gm,{type:'invite',characterId:'samoth'});const token=(await invite).payload.token;assert.ok(token.length>24);
 invite=wait(gm,'invite');send(gm,{type:'invite',characterId:'samoth'});assert.equal((await invite).payload.token,token);
 const player=await open();let joined=wait(player,'welcome');send(player,{type:'hello',role:'player',room,characterId:'samoth',token});assert.equal((await joined).characterId,'samoth');
 let initiativeCommand=wait(player,'command');send(gm,{type:'command',characterId:'samoth',event:{id:'gm-init-1',type:'initiative:request',characterId:'samoth',payload:{requestId:'fight-1'}}});const initiativeMessage=await initiativeCommand;assert.equal(initiativeMessage.event.type,'initiative:request');assert.equal(initiativeMessage.event.payload.requestId,'fight-1'); let targetCommand=wait(player,'command');send(gm,{type:'command',characterId:'samoth',event:{id:'gm-targets-1',type:'targets:set',characterId:'samoth',payload:{targets:[{id:'enemy-1',name:'Othrion',creatureType:'dragon',boss:true}],selectedTargetId:null}}});const targetMessage=await targetCommand;assert.equal(targetMessage.event.type,'targets:set');assert.equal(targetMessage.event.payload.targets[0].id,'enemy-1'); let targetAck=wait(gm,'command-ack');send(player,{type:'command-ack',id:'gm-targets-1',result:'applied'});assert.equal((await targetAck).id,'gm-targets-1');
 let initiativeAck=wait(gm,'command-ack');send(player,{type:'command-ack',id:'gm-init-1',result:'applied'});assert.equal((await initiativeAck).id,'gm-init-1');
 const event={id:'samoth-attack-1',type:'attack:rolled',characterId:'samoth',timestamp:new Date().toISOString(),payload:{attackId:'samoth-attack-1',roll:23}};
 let sent=wait(gm,'event'),receipt=wait(player,'ack');send(player,{type:'event',event});assert.equal((await sent).event.id,event.id);assert.equal((await receipt).id,event.id);let duplicate=wait(player,'ack');send(player,{type:'event',event});assert.equal((await duplicate).id,event.id);
 let command=wait(player,'command');send(gm,{type:'command',characterId:'samoth',event:{id:'gm-command-1',type:'hp:damage',characterId:'samoth',payload:{amount:7}}});assert.equal((await command).event.payload.amount,7);
 let ack=wait(gm,'command-ack');send(player,{type:'command-ack',id:'gm-command-1',result:'applied'});assert.equal((await ack).id,'gm-command-1');
 player.close();await new Promise(r=>player.once('close',r));
 let queued=wait(gm,'queued');send(gm,{type:'command',characterId:'samoth',event:{id:'gm-offline-1',type:'tempHp:set',characterId:'samoth',payload:{value:12}}});assert.equal((await queued).online,false);
 const again=await open(),rejoined=wait(again,'welcome'),replayed=wait(again,'command');send(again,{type:'hello',role:'player',room,characterId:'samoth',token});await rejoined;assert.equal((await replayed).event.id,'gm-offline-1');
 let confirmed=wait(gm,'command-ack');send(again,{type:'command-ack',id:'gm-offline-1',result:'applied'});assert.equal((await confirmed).id,'gm-offline-1');
 const fake=await open();let error=wait(fake,'error');send(fake,{type:'hello',role:'gm',sessionMode:'guided',key:'incorrect'});assert.match((await error).message,/Clé MJ/);
 gm.close();again.close();fake.close();
});


test('Kobe joins Table Libre with a personal invitation; unknown identities remain rejected',async()=>{
 const gm=await open();let welcomed=wait(gm,'welcome');send(gm,{type:'hello',role:'gm',key:process.env.RPG_CONNECT_GM_KEY,clientCapabilities:['table-free-v5',...['hybrid-resolution-v4','event-receipts','initiative-ack','attack-id-ledger','authoritative-save-v1','state-revisions','condition-revisions']]});const room=(await welcomed).room;
 const invitation=wait(gm,'invite');send(gm,{type:'invite',characterId:'kobe'});const token=(await invitation).payload.token;
 const player=await open();const joined=wait(player,'welcome');send(player,{type:'hello',role:'player',room,characterId:'kobe',token,clientCapabilities:['table-free-v5','hybrid-resolution-v4','event-receipts','initiative-ack','attack-id-ledger','authoritative-save-v1','state-revisions','condition-revisions']});assert.equal((await joined).characterId,'kobe');
 const rejected=wait(gm,'error');send(gm,{type:'invite',characterId:'unknown'});assert.match((await rejected).message,/inconnu/);player.close();gm.close();
});

test('contrat MJ étendu : toutes les commandes Encounter autorisées traversent le serveur',async()=>{
 const gm=await open();let welcome=wait(gm,'welcome');send(gm,{type:'hello',role:'gm',sessionMode:'guided',key:process.env.RPG_CONNECT_GM_KEY});const room=(await welcome).room;
 let invite=wait(gm,'invite');send(gm,{type:'invite',characterId:'kentaro'});const token=(await invite).payload.token;
 const player=await open();let joined=wait(player,'welcome');send(player,{type:'hello',role:'player',room,characterId:'kentaro',token});await joined;
 const commandTypes=['state:sync','conditions:set','turn:end-rejected','turn:close','defense:turn-ended','enemy:attack-result','save:result','initiative:retry'];
 for(let i=0;i<commandTypes.length;i++){
   const type=commandTypes[i],id='gm-extended-'+i;
   const command=wait(player,'command');
   send(gm,{type:'command',characterId:'kentaro',event:{id,type,characterId:'kentaro',payload:{version:1,text:'test'}}});
   const received=await command;assert.equal(received.event.type,type);
   const ack=wait(gm,'command-ack');send(player,{type:'command-ack',id,result:'applied'});assert.equal((await ack).id,id);
 }
 player.close();gm.close();
});


test('Igor conserve une seule identité après reconnexion en Table Libre', async () => {
 const clientCapabilities=['table-free-v5','hybrid-resolution-v4','event-receipts','initiative-ack','attack-id-ledger','authoritative-save-v1','state-revisions','condition-revisions'];
 const gm=await open();
 const player=await open();
 const replacement=await open();
 try {
  const welcome=wait(gm,'welcome');
  send(gm,{type:'hello',role:'gm',key:process.env.RPG_CONNECT_GM_KEY,clientCapabilities});
  const {room}=await welcome;
  const invitation=wait(gm,'invite');
  send(gm,{type:'invite',characterId:'igor'});
  const {characterId,payload:{token}}=await invitation;
  assert.equal(characterId,'igor');
  const hello={type:'hello',role:'player',room,characterId,token,clientCapabilities};
  const joined=wait(player,'welcome');
  send(player,hello);
  assert.equal((await joined).payload.sessionMode,'table-free');

  const projected=wait(gm,'state');
  send(player,{type:'state',state:{
   characterId,characterName:'Igor Dragan',stateEpoch:'igor-test',stateRevision:1,
   hp:{current:60,max:76,temp:5},ac:19,statuses:['À terre'],
   turn:{action:true,bonus:false,reaction:true},resources:{superiorityDice:3}
  }});
  const {state}=await projected;
  assert.deepEqual(state.hp,{current:60,max:76,temp:5});
  assert.equal(state.ac,19);
  assert.deepEqual(state.statuses,['À terre']);
  assert.deepEqual(state.turn,{action:true,bonus:false,reaction:true});
  assert.equal(state.resources,undefined);

  const replaced=new Promise(resolve=>player.once('close',resolve));
  const rejoined=wait(replacement,'welcome');
  const roster=wait(gm,'roster');
  send(replacement,hello);
  assert.equal((await rejoined).characterId,'igor');
  assert.equal(await replaced,4001);
  const rows=(await roster).payload.players.filter(row=>row.characterId==='igor');
  assert.equal(rows.length,1);
  assert.equal(rows[0].online,true);
  assert.deepEqual(rows[0].state,state);

  const rejectedCorrection=wait(gm,'queued');
  send(gm,{type:'command',characterId,event:{id:'igor-hp-test',type:'hp:set',characterId,payload:{value:1}}});
  assert.equal((await rejectedCorrection).result,'local-only');
 } finally {
  gm.terminate();
  player.terminate();
  replacement.terminate();
 }
});

test.after(async()=>{for(const client of wss.clients)client.terminate();await new Promise(resolve=>server.close(resolve))});

test('protocole et capacités incompatibles : refus explicite',async()=>{
 for(const extra of [{protocolVersion:2},{protocolVersion:1,requiredCapabilities:['unknown-capability']}]){
  const client=await open(),failure=wait(client,'error');send(client,{type:'hello',role:'gm',sessionMode:'guided',key:process.env.RPG_CONNECT_GM_KEY,...extra});const error=await failure;assert.equal(error.code,'PROTOCOL_INCOMPATIBLE');assert.match(error.message,/incompatible/);client.terminate();
 }
 const response=await fetch(url.replace('ws:','http:')+'/health'),health=await response.json();assert.equal(health.protocolVersion,1);assert.ok(health.capabilities.includes('authoritative-save-v1'));
});

test('événement joueur retenu tant que le MJ est déconnecté et acquittement final',async()=>{
 let gm=await open();let welcome=wait(gm,'welcome');send(gm,{type:'hello',role:'gm',sessionMode:'guided',key:process.env.RPG_CONNECT_GM_KEY});const room=(await welcome).room;let invitation=wait(gm,'invite');send(gm,{type:'invite',characterId:'kentaro'});const token=(await invitation).payload.token;const player=await open();welcome=wait(player,'welcome');send(player,{type:'hello',role:'player',room,characterId:'kentaro',token});await welcome;gm.close();await new Promise(r=>gm.once('close',r));const ack=wait(player,'ack');send(player,{type:'event',event:{id:'offline-mj-event',type:'journal:event',characterId:'kentaro',payload:{text:'offline'}}});await ack;
 gm=await open();const replay=wait(gm,'event');send(gm,{type:'hello',role:'gm',room,key:process.env.RPG_CONNECT_GM_KEY});assert.equal((await replay).event.id,'offline-mj-event');send(gm,{type:'event-ack',id:'offline-mj-event'});await new Promise(r=>setTimeout(r,20));const {rooms}=await import('./rpg-connect-server.js');assert.equal(rooms.get(room).pendingEvents.size,0);gm.terminate();player.terminate();
});

test('activité collective : publication MJ, réception joueur et rejeu après reconnexion',async()=>{
 const gm=await open(),welcome=wait(gm,'welcome');send(gm,{type:'hello',role:'gm',sessionMode:'guided',key:process.env.RPG_CONNECT_GM_KEY});const room=(await welcome).room;
 const invitation=wait(gm,'invite');send(gm,{type:'invite',characterId:'rufus'});const token=(await invitation).payload.token;
 const player=await open(),joined=wait(player,'welcome');send(player,{type:'hello',role:'player',room,characterId:'rufus',token});await joined;
 const received=wait(player,'activity'),ack=wait(gm,'activity-ack');send(gm,{type:'activity-publish',payload:{id:'migration-activity',text:'Rufus attaque',damage:7}});
 const entry=(await received).payload;assert.equal(entry.text,'Rufus attaque');assert.equal((await ack).id,'migration-activity');
 const duplicate=wait(gm,'activity-ack');send(gm,{type:'activity-publish',payload:{id:'migration-activity',text:'doublon'}});await duplicate;
 const {rooms}=await import('./rpg-connect-server.js');assert.equal(rooms.get(room).activity.length,1);
 const denied=wait(player,'error');send(player,{type:'activity-publish',payload:{id:'forged',text:'interdit'}});assert.match((await denied).message,/refusée/);
 player.terminate();await new Promise(r=>player.once('close',r));
 const again=await open(),sync=wait(again,'activity-sync');send(again,{type:'hello',role:'player',room,characterId:'rufus',token});const entries=(await sync).payload.entries;assert.equal(entries.length,1);assert.equal(entries[0].id,'migration-activity');
 gm.terminate();again.terminate();
});

test('Une déclaration Table Libre est filtrée et remise une seule fois au MJ compatible',async()=>{
 const caps=['table-free-v5','hybrid-resolution-v4','event-receipts','initiative-ack','attack-id-ledger','authoritative-save-v1','state-revisions','condition-revisions'];
 const gm=await open(), player=await open();
 try{
  const welcome=wait(gm,'welcome');
  send(gm,{type:'hello',key:process.env.RPG_CONNECT_GM_KEY,role:'gm',clientCapabilities:[...caps,'spell-intent-preview-v1']});
  const {room}=await welcome;
  const invitation=wait(gm,'invite');
  send(gm,{type:'invite',characterId:'foof-houn'});
  const {payload:{token}}=await invitation;
  const joined=wait(player,'welcome'),presence=wait(player,'table-presence');
  send(player,{type:'hello',role:'player',room,characterId:'foof-houn',token,clientCapabilities:caps});
  await joined;
  assert.equal((await presence).payload.spellIntents,true);
  const event={id:crypto.randomUUID(),type:'spell:intent',characterId:'foof-houn',payload:{version:1,combatId:'fight-1',level:3,spell:'Boule de feu',notes:'Zone',kind:'save',ability:'DEX',dc:16,failure:29,success:14,damageType:'feu',slots:[1]}};
  let count=0;
  gm.on('message',raw=>{if(JSON.parse(String(raw)).type==='event')count++;});
  const delivered=wait(gm,'event'),ack=wait(player,'ack');
  send(player,{type:'event',event});
  assert.equal((await ack).id,event.id);
  const received=(await delivered).event;
  assert.equal(received.payload.success,14);
  assert.equal(received.payload.slots,undefined);
  const replay=wait(player,'ack');
  send(player,{type:'event',event});
  await replay;
  assert.equal(count,1);
 }finally{gm.close();player.close();}
});

test('Les attaques distinctes et les effets automatiques ont un schéma borné', async () => {
 const {normalizeSpellIntent}=await import('./rpg-spell-intent.js');
 const base={version:1,combatId:'fight-1',level:2,spell:'Sort',notes:'Potentiels'};
 const attack={id:'ray-1',natural:20,total:27,critical:true,damage:16,damageType:'feu',slots:[1]};
 const result=normalizeSpellIntent({...base,kind:'attack',attacks:[attack,{...attack,id:'ray-2'}]});
 assert.deepEqual(result.attacks.map(entry=>entry.id),['ray-1','ray-2']);
 assert.equal(result.attacks[0].slots,undefined);
 assert.throws(()=>normalizeSpellIntent({...base,kind:'attack',attacks:[attack,attack]}));
 assert.throws(()=>normalizeSpellIntent({...base,kind:'attack',attacks:[{...attack,natural:21}]}));
 assert.deepEqual(normalizeSpellIntent({...base,kind:'automatic',effect:'heal',amount:12,slots:[1]}),
  {...base,kind:'automatic',effect:'heal',amount:12});
 assert.throws(()=>normalizeSpellIntent({...base,kind:'automatic',effect:'damage',amount:12}));
});

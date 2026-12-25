'use strict';
// Only this production entry point binds public network. Auth origin cannot be overridden by env.
const {createVerifier}=require('./introspect');
const {createCityService}=require('./city-service');
const app=createCityService({verify:createVerifier()});
app.listen(Number(process.env.PORT)||8080,'0.0.0.0').then(()=>console.log('Dungeon Lava city presence ready')).catch(()=>{console.error('City service startup failed');process.exitCode=1});
for(const s of ['SIGTERM','SIGINT'])process.once(s,()=>app.close().then(()=>process.exit(0)));

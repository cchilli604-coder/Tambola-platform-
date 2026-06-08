
const express=require('express');
const http=require('http');
const {Server}=require('socket.io');
const {v4:uuid}=require('uuid');

const app=express();
const server=http.createServer(app);
const io=new Server(server);

app.use(express.static('public'));
app.use(express.json());

const games={};

app.post('/api/create-game',(req,res)=>{
 const id=uuid().slice(0,8).toUpperCase();
 games[id]={
   players:{},
   tickets:[],
   called:[],
   remaining:[...Array(90)].map((_,i)=>i+1)
 };
 res.json({gameId:id,link:`/game.html?game=${id}`});
});

function ticket(){
 return Array.from({length:15},()=>Math.floor(Math.random()*90)+1);
}

app.post('/api/book-ticket',(req,res)=>{
 const {gameId,name}=req.body;
 if(!games[gameId]) return res.status(404).end();
 const playerId=uuid().slice(0,8);
 const t=ticket();
 games[gameId].players[playerId]={name,ticket:t};
 res.json({playerId,ticket:t});
});

io.on('connection',socket=>{
 socket.on('joinGame',gameId=>socket.join(gameId));

 socket.on('callNumber',gameId=>{
  const g=games[gameId];
  if(!g || !g.remaining.length) return;
  const idx=Math.floor(Math.random()*g.remaining.length);
  const num=g.remaining.splice(idx,1)[0];
  g.called.push(num);
  io.to(gameId).emit('numberCalled',num);
 });
});

server.listen(process.env.PORT||3000);

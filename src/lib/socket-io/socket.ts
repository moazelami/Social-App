import {Server} from 'socket.io';
import {Server as HttpServer} from 'http';
import {env} from "../config/env.js";
import jwt from "jsonwebtoken";
export function initSocket(httpServer: HttpServer) {
    const io = new Server(httpServer,
        {cors: {origin: '*'}});

    io.use((socket,next)=>{
        try{
            const token = socket.handshake.auth.token;
            if(!token) return next(new Error('UNAUTHORIZED'));
            const payload = jwt.verify(token,env.jwt.secret);
            socket.data.user = payload;
        }catch(error){
            next(error as Error);
        }
    });

    io.on('connection',(socket)=> {
        console.log('new user connected');
        console.log(socket.id);

        socket.on('disconnect',()=>{
            console.log('user disconnected');
        })
    })
}
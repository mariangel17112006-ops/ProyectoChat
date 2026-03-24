const http = require ("http")

const path = require('path');
const express = require ("express");

const socketio = require('socket.io');

const mongoose = require('mongoose');

const app = express();
//pasamos todo a http con la siguiente linea

//ajustes de puerto de acuerdo a su entorno
app.set('port', process.env.PORT || 3000)


const server = http.createServer(app);
//escuchamos lo que tiene el servidor enviamos y recibimos
const io = socketio(server);


mongoose.connect('mongodb://127.0.0.1/chat-database')
    .then(db => console.log ('base de datos conectada'))
    .catch(err => console.log('Error en DB:', err));

require('./sockets')(io);


app.use(express.static(path.join(__dirname, 'public')));

server.listen(app.get('port'), () =>{
    console.log("Servidor en el puerto", app.get('port'));
    });
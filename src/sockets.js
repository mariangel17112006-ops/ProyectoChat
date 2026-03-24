const Chat = require('./Models/chat');

// sockets.js
module.exports = function(io) {
    let users = {}; // Diccionario de sockets por nickname

    io.on('connection', async socket => {
        console.log("Nuevo usuario conectado");

        let messages = await Chat.find({}). limit(5);
        socket.emit('Cargando viejos mensajes', messages);
        // Registrar nuevo usuario
        socket.on('Nuevo usuario', (nickname, cb) => {
            if (!nickname) return cb(false);

            if (nickname in users) {
                cb(false); // Nombre ya existe
            } else {
                cb(true);
                socket.nickname = nickname;
                users[nickname] = socket;
                updateNicknames();
            }
        });

        // Enviar mensajes (normales o privados)
        socket.on('Enviar mensaje', async (data, cb) => {
            const msg = data.trim();
            if (!msg) return;

            // Mensaje privado: /w NombreMensaje
            if (msg.substr(0, 2).toLowerCase() === '/w') {
                const content = msg.substr(2).trim(); // Quitamos "/w"
                const index = content.indexOf(' ');

                if (index !== -1) {
                    const name = content.substring(0, index).trim();
                    const privateMsg = content.substring(index + 1).trim();

                    if (name in users) {
                        // Enviar al usuario destino
                        users[name].emit('Whisper', {
                            msg: privateMsg,
                            nick: socket.nickname
                        });
                        // Enviar al remitente
                        socket.emit('Whisper', {
                            msg: privateMsg,
                            nick: socket.nickname
                        });
                    } else {
                        if (cb) cb('Error: usuario no encontrado');
                    }
                } else {
                    if (cb) cb('Error: debes escribir un mensaje después del nombre');
                }

            } else {
                var newMsg = new Chat({
                    msg,
                    nick: socket.nickname
                });
                await newMsg.save();
                // Mensaje normal para todos
                io.sockets.emit('Nuevo mensaje', {
                    msg: msg,
                    nick: socket.nickname
                });
            }
        });

        // Usuario desconectado
        socket.on('disconnect', () => {
            if (!socket.nickname) return;
            delete users[socket.nickname];
            updateNicknames();
        });

        // Función para actualizar la lista de usuarios conectados
        function updateNicknames() {
            io.sockets.emit('usernames', Object.keys(users));
        }
    });
};
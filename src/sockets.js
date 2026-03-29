const Chat = require('./Models/chat');

module.exports = function(io) {
    let users = {}; 

    io.on('connection', async socket => {
        console.log("Nuevo usuario conectado");

        // Cargar mensajes viejos
        try {
            let messages = await Chat.find({}).limit(10).sort({created_at: -1});
            socket.emit('Cargando viejos mensajes', messages.reverse());
        } catch (err) {
            console.log(err);
        }

        // Registrar nuevo usuario
        socket.on('Nuevo usuario', (nickname, cb) => {
            if (!nickname) return cb(false);

            if (nickname in users) {
                cb(false); 
            } else {
                cb(true);
                socket.nickname = nickname;
                // CORRECCIÓN AQUÍ: Era socket, no sockets
                users[socket.nickname] = socket; 
                updateNicknames();
            }
        });

        // Enviar mensajes
        socket.on('Enviar mensaje', async (data, cb) => {
            const msg = data.trim();
            if (!msg || !socket.nickname) return; // Evita que explote si no hay nombre

            if (msg.substr(0, 2).toLowerCase() === '/w') {
                const content = msg.substr(2).trim();
                const index = content.indexOf(' ');

                if (index !== -1) {
                    const name = content.substring(0, index).trim();
                    const privateMsg = content.substring(index + 1).trim();

                    if (name in users) {
                        // Enviamos con los nombres que espera tu frontend
                        const whisperData = {
                            mensaje: privateMsg,
                            nombreUsuario: socket.nickname
                        };
                        users[name].emit('whisper', whisperData);
                        socket.emit('whisper', whisperData);
                    } else {
                        if (cb) cb('Error: usuario no encontrado');
                    }
                } else {
                    if (cb) cb('Error: escribe un mensaje');
                }

            } else {
                // Guardar en la base de datos
                var newMsg = new Chat({
                    mensaje: msg,
                    nombreUsuario: socket.nickname
                });
                
                await newMsg.save();

                io.sockets.emit('Nuevo mensaje', {
                    mensaje: msg,
                    nombreUsuario: socket.nickname
                });
            }
        });

        socket.on('disconnect', () => {
            if (!socket.nickname) return;
            delete users[socket.nickname];
            updateNicknames();
        });

        function updateNicknames() {
            io.sockets.emit('usernames', Object.keys(users));
        }
    });
};
$(function () {
  const socket = io();

  const $messageForm = $("#message-form");
  const $messageBox = $("#message");
  const $chat = $("#chat");

  const $nickForm = $("#nickForm");
  const $nickError = $("#nickError");
  const $nickname = $("#nickname");
  const $users = $("#usernames");

  let myNickname = "";

  // Registrar usuario
  $nickForm.submit(e => {
    e.preventDefault();
    const nombreUsuario = $nickname.val().trim();

    if (nombreUsuario === "") {
      $nickError.html(`
        <div class="alert alert-danger">
          <i class="fas fa-exclamation-triangle"></i> 
          El nombre de usuario no puede estar vacío.
        </div>
      `);
      return;
    }

    socket.emit("Nuevo usuario", nombreUsuario, data => {
      if (data) {
        myNickname = nombreUsuario;
        $('#nickWrap').hide();
        $('#contentWrap').show();
      } else {
        $nickError.html(`
          <div class="alert alert-danger">
            El nombre de usuario ya existe.
          </div>
        `);
      }
      $nickname.val("");
    });
  });

  // Enviar mensaje
  $messageForm.submit(e => {
    e.preventDefault();
    const msg = $messageBox.val().trim();
    if (msg.length === 0) return;

    socket.emit('Enviar mensaje', msg, data => {
      // Solo mostrar errores del servidor (ej. usuario no encontrado)
      if (data) $chat.append(`<p class="text-danger">${data}</p>`);
    });

    $messageBox.val('');
  });

  // Escuchar mensajes normales
  socket.on('Nuevo mensaje', data => {
    $chat.append(`<b>${data.nick}</b>: ${data.msg}<br>`);
    $chat.scrollTop($chat[0].scrollHeight); // Auto-scroll
  });

  // Escuchar mensajes privados (whispers)
  socket.on('Whisper', data => {
    $chat.append(`<p class="text-success"><b>${data.nick} (privado):</b> ${data.msg}</p>`);
    $chat.scrollTop($chat[0].scrollHeight); // Auto-scroll
  });

  // Escuchar lista de usuarios
  socket.on('usernames', data => {
    let html = '';
    for (let i = 0; i < data.length; i++) {
      html += `<p><i class="fas fa-user"></i> ${data[i]}</p>`;
    }
    $users.html(html);
  });
});
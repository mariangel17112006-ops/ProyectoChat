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

    //obtenemos el valor y quitamos espacios blancos a los lados
    const nombreUsuario = $nickname.val().trim();

    //Validacion: si esta vacio, mostramos el error y no enviamos nada al socket 
    if (nombreUsuario === "") {
      $nickError.html(`
        <div class="alert alert-danger">
          <i class="fas fa-exclamation-triangle"></i> 
          El nombre de usuario no puede estar vacío.
        </div>
      `);
      return;
    }

    //si paso la validacion anterior, entonces si enviamos el servidor 
    socket.emit("Nuevo usuario", $nickname.val(), data => {
      if (data) {
        $('#nickWrap').hide();
        $('#contentWrap').show();
      } else {
        $nickError.html(`
          <div class="alert alert-danger">
            El nombre de usuario ya existe.
          </div>
          `);
          return;
  }
      $nickname.val("");
    });
  })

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
    $chat.append(`<b>${data.nombreUsuario}</b>: ${data.mensaje}<br>`);
    $chat.scrollTop($chat[0].scrollHeight); // Auto-scroll
  });

  // Escuchar mensajes privados (whispers)
  socket.on('whisper', data => {
    $chat.append(`<p class="text-success"><b>${data.nombreUsuario} (privado):</b> ${data.mensaje}</p>`);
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

  socket.on('Cargando viejos mensajes', msgs =>{
    for (let i = 0; i < msgs.length; i++){
      displayMsg(msgs[i]);
    }
});
function displayMsg(data){
  $chat.append(`<p class="whisper"><b>${data.nombreUsuario}:</b> ${data.mensaje}</p>`);
}
});

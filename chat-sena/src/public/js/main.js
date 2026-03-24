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

  $nickForm.submit((e) => {
    e.preventDefault();

    // Limpieza: no permitir nombres vacíos o solo espacios
    const nick = $nickname.val().trim();
    if (nick === "") {
      $nickError.html(
        '<div class="alert alert-warning">Debe ser un nombre.</div>',
      );
      return;
    }

    socket.emit("nuevo usuario", nick, (data) => {
      if (data) {
        myNickname = nick;
        $("#nickWrap").hide();
        $("#contentWrap").show();
      } else {
        $nickError.html(
          '<div class="alert alert-danger">El nombre de usuario ya existe.</div>',
        );
      }
      $nickname.val("");
    });
  });

  $messageForm.submit((e) => {
    e.preventDefault();

    // Limpieza: no enviar mensajes vacíos o solo espacios
    const msg = $messageBox.val().trim();
    if (msg === "") return;

    socket.emit("Enviar mensaje", msg);
    $messageBox.val("");
  });

  // Formato de mensajes: propios vs ajenos con estilos distintos
  socket.on("Nuevo mensaje", function (data) {
    const isMe = data.nick === myNickname;
    const msgHtml = `
  <div class="msg ${isMe ? "msg-me" : "msg-other"}">
    <strong>${data.nick}:</strong> ${data.msg}
  </div>
`;
    $chat.append(msgHtml);
    // Auto-scroll al último mensaje
    $chat.scrollTop($chat[0].scrollHeight);
  });

  // Notificación de conexión de nuevo usuario
  socket.on("usuario conectado", function (nick) {
    $chat.append(
      `<div class="msg-system"> <em>${nick} se ha unido al chat</em></div>`,
    );
    $chat.scrollTop($chat[0].scrollHeight);
  });

  // Notificación de desconexión
  socket.on("usuario desconectado", function (nick) {
    $chat.append(
      `<div class="msg-system"> <em>${nick} ha salido del chat</em></div>`,
    );
    $chat.scrollTop($chat[0].scrollHeight);
  });

  socket.on("usernames", (data) => {
    let html = "";
    for (let i = 0; i < data.length; i++) {
      html += `<p><i class="fas fa-user"></i> ${data[i]}</p>`;
    }
    $users.html(html);
  });
});

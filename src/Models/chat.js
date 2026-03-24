const mongoose = require("mongoose");
const { Schema } = mongoose;  // ✅ extraemos Schema de mongoose

const ChatSchema = new Schema({
  nombreUsuario: String,
  mensaje: String,
  created_at: {               // recomendable cambiar a created_at
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Chat", ChatSchema);
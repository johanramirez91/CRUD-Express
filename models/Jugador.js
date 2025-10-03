// models/Jugador.js
const mongoose = require('mongoose');

// Definir el esquema del jugador
const jugadorSchema = new mongoose.Schema({
    nickname: {
        type: String,
        required: [true, 'El nickname es obligatorio'],
        unique: true,
        trim: true,
        minlength: [3, 'El nickname debe tener al menos 3 caracteres'],
        maxlength: [20, 'El nickname no puede tener más de 20 caracteres']
    },
    juego: {
        type: String,
        required: [true, 'El juego es obligatorio'],
        enum: {
            values: ['League of Legends', 'CS:GO', 'Valorant', 'Fortnite', 'Dota 2', 'Overwatch', 'Apex Legends'],
            message: 'Juego no válido'
        }
    },
    nivel: {
        type: String,
        required: [true, 'El nivel es obligatorio'],
        enum: {
            values: ['Amateur', 'Semi-Pro', 'Pro'],
            message: 'Nivel debe ser Amateur, Semi-Pro o Pro'
        }
    },
    pais: {
        type: String,
        required: [true, 'El país es obligatorio'],
        trim: true
    }
});

module.exports = mongoose.model('Jugador', jugadorSchema);
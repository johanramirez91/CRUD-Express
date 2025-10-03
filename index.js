const express = require('express');
const mongoose = require('mongoose');

const app = express();
const MONGODB_URI = 'mongodb+srv://jacobogarcesoquendo:aFJzVMGN3o7fA38A@cluster0.mqwbn.mongodb.net/johanramirez';

// Conectar a MongoDB
const conectarDB = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('🍃 MongoDB conectado exitosamente');
    } catch (error) {
        console.error('❌ Error conectando MongoDB:', error.message);
        process.exit(1);
    }
};

// Llamar función de conexión
conectarDB();

// Importar modelo
const Jugador = require('./models/Jugador');
const PORT = 3000;

// Middleware para errores de MongoDB
app.use((error, req, res, next) => {
    if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map(err => err.message);
        return res.status(400).json({ error: errors });
    }
    if (error.code === 11000) {
        return res.status(409).json({ error: 'Ese nickname ya está registrado' });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
});

app.use(express.json());

let players = [{ id: 1, nickname: "DragonSlayer", juego: "League of Legends", nivel: "Pro", pais: "Colombia" },
{ id: 2, nickname: "ShadowNinja", juego: "CS:GO", nivel: "Semi-Pro", pais: "México" },
{ id: 3, nickname: "FireMage", juego: "Valorant", nivel: "Amateur", pais: "Argentina" }];

app.listen(PORT, () => {
    console.log(`🏆 API Torneo Gaming funcionando en puerto ${PORT}`);
});

app.get('/jugador/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Validar que el ID sea válido de MongoDB
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ error: 'ID no válido' });
        }
        
        const jugador = await Jugador.findById(id);
        
        if (!jugador) {
            return res.status(404).json({ error: 'Jugador no encontrado' });
        }
        
        res.json(jugador);
        
    } catch (error) {
        console.error('Error obteniendo jugador:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

app.get('/jugadores', async (req, res) => {
    const { limite, juego, nivel, pais, buscar } = req.query;

    // Construir filtro dinámico
    let filtro = {};

    if (juego) {
        filtro.juego = juego;
    }

    if (nivel) {
        filtro.nivel = nivel;
    }

    if (pais) {
        filtro.pais = pais;
    }

    if (buscar) {
        filtro.nickname = new RegExp(buscar, 'i');
    }

    // Ejecutar consulta
    let query = Jugador.find(filtro);

    if (limite) {
        query = query.limit(parseInt(limite));
    }

    const jugadores = await query.exec();
    const total = await Jugador.countDocuments(filtro);

    res.json({
        total,
        resultados: jugadores.length,
        jugadores
    });
});

// POST - Registrar nuevo jugador
app.post('/jugadores', async (req, res) => {
    try {
        const { nickname, juego, nivel, pais } = req.body;
        
        // Crear nueva instancia del modelo
        const nuevoJugador = new Jugador({
            nickname,
            juego,
            nivel,
            pais
        });
        
        // Guardar en la base de datos
        const jugadorGuardado = await nuevoJugador.save();
        
        res.status(201).json({
            mensaje: '¡Jugador registrado exitosamente en el torneo!',
            jugador: jugadorGuardado
        });
        
    } catch (error) {
        console.error('Error registrando jugador:', error);
        
        // Mongoose ya maneja las validaciones automáticamente
        // El middleware de errores se encarga de formatear la respuesta
        next(error);
    }
});

// PUT - Actualizar jugador completo
app.put('/jugador/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nickname, juego, nivel, pais } = req.body;
        
        // Validar ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ error: 'ID no válido' });
        }
        
        // Buscar y actualizar
        const jugadorActualizado = await Jugador.findByIdAndUpdate(
            id,
            { 
                nickname, 
                juego, 
                nivel, 
                pais 
            },
            { 
                new: true,          // Retorna el documento actualizado
                runValidators: true // Ejecuta las validaciones del schema
            }
        );
        
        if (!jugadorActualizado) {
            return res.status(404).json({ error: 'Jugador no encontrado' });
        }
        
        res.json({
            mensaje: 'Información del jugador actualizada exitosamente',
            jugador: jugadorActualizado
        });
        
    } catch (error) {
        console.error('Error actualizando jugador:', error);
        next(error);
    }
});

// DELETE - Eliminar jugador permanentemente
app.delete('/jugador/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Validar ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ error: 'ID no válido' });
        }
        
        // Eliminar permanentemente el jugador
        const jugadorEliminado = await Jugador.findByIdAndDelete(id);
        
        if (!jugadorEliminado) {
            return res.status(404).json({ error: 'Jugador no encontrado' });
        }
        
        // Contar participantes restantes
        const participantesRestantes = await Jugador.countDocuments();
        
        res.json({
            mensaje: 'Jugador eliminado permanentemente del torneo',
            jugador: {
                id: jugadorEliminado._id,
                nickname: jugadorEliminado.nickname,
                fechaEliminacion: new Date()
            },
            participantesRestantes: participantesRestantes
        });
        
    } catch (error) {
        console.error('Error eliminando jugador:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

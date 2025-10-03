const express = require('express');
const app = express();

app.use(express.json());

let players = [{ id: 1, nickname: "DragonSlayer", juego: "League of Legends", nivel: "Pro", pais: "Colombia" },
    { id: 2, nickname: "ShadowNinja", juego: "CS:GO", nivel: "Semi-Pro", pais: "México" },
    { id: 3, nickname: "FireMage", juego: "Valorant", nivel: "Amateur", pais: "Argentina" }];

app.listen(3000, () => {
    console.log('Servidor escuchando en el puerto 3000');
});

app.get('/players/:id', (req, res) => {
    const player = players.find(p => p.id === parseInt(req.params.id));
    if (!player) {
        return res.status(404).json({ error: 'Jugador no encontrado' });
    }
    res.json(player);
});

app.get('/players', (req, res) => {
    const juego = req.query.juego;
    const nivel  = req.query.nivel;
    const pais = req.query.pais;

    let response = players;

    if (juego) {
        response = response.filter(p => p.juego.toLowerCase() === juego.toLowerCase());
    }

    if (nivel) {
        response = response.filter(p => p.nivel.toLowerCase() === nivel.toLowerCase());
    }

    if (pais) {
        response = response.filter(p => p.pais.toLowerCase() === pais.toLowerCase());
    }

    if (response.length === 0) {
        return res.status(404).json({ error: 'No se encontraron jugadores que coincidan con los criterios' });
    }

    res.json({
        total: response.length,
        players: response
    });
});

// crear un nuevo jugador
app.post('/players', (req, res) => {
    const { nickname, juego, nivel, pais } = req.body;

    if (!nickname || !juego || !nivel || !pais) {
        return res.status(400).json({ error: 'Faltan datos obligatorios' });
    }

    const newPlayer = {
        id: players.length + 1,
        nickname,
        juego,
        nivel,
        pais
    };

    //verificar si el nickname ya existe
    if (players.some(p => p.nickname === nickname)) {
        return res.status(409).json({ error: 'El nickname ya existe' });
    }

    players.push(newPlayer);
    res.status(201).json({
        message: 'Jugador creado exitosamente',
        player: newPlayer
    });
});

//actualizar un jugador
app.put('/players/:id', (req, res) => {
    const player = players.find(p => p.id === parseInt(req.params.id));
    if (!player) {
        return res.status(404).json({ error: 'Jugador no encontrado' });
    }

    const { nickname, juego, nivel, pais } = req.body;
    if (nickname) player.nickname = nickname;
    if (juego) player.juego = juego;
    if (nivel) player.nivel = nivel;
    if (pais) player.pais = pais;

    res.json({
        message: 'Jugador actualizado exitosamente',
        player
    });
});

//eliminar un jugador
app.delete('/players/:id', (req, res) => {
    const playerIndex = players.findIndex(p => p.id === parseInt(req.params.id));
    if (playerIndex === -1) {
        return res.status(404).json({ error: 'Jugador no encontrado' });
    }
    players.splice(playerIndex, 1);
    res.json({
        message: 'Jugador eliminado exitosamente',
        participantesRestantes: players.length
    });
});


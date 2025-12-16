const express = require('express');
const router = express.Router();

let gameState = {
    score: 0,
    highScore: 0,
    currentLevel: 1,
    lives: 3,
    gameStatus: 'waiting' // waiting, playing, paused, gameover, win
};

router.get('/state', (req, res) => {
    res.json(gameState);
});

router.post('/state', (req, res) => {
    const { score, level, lives, status } = req.body;

    if (score !== undefined) gameState.score = score;
    if (level !== undefined) gameState.currentLevel = level;
    if (lives !== undefined) gameState.lives = lives;
    if (status !== undefined) gameState.gameStatus = status;

    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
    }

    res.json(gameState);
});

router.post('/reset', (req, res) => {
    gameState.score = 0;
    gameState.currentLevel = 1;
    gameState.lives = 3;
    gameState.gameStatus = 'waiting';
    res.json(gameState);
});

router.get('/highscore', (req, res) => {
    res.json({ highScore: gameState.highScore });
});

module.exports = router;
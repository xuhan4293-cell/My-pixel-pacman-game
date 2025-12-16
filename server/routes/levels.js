const express = require('express');
const router = express.Router();
const levelsData = require('../data/levels.json');

router.get('/', (req, res) => {
    res.json(levelsData.levels.map(level => ({
        id: level.id,
        name: level.name
    })));
});

router.get('/:id', (req, res) => {
    const levelId = parseInt(req.params.id);
    const level = levelsData.levels.find(l => l.id === levelId);

    if (!level) {
        return res.status(404).json({ error: '关卡不存在' });
    }

    res.json(level);
});

router.get('/:id/map', (req, res) => {
    const levelId = parseInt(req.params.id);
    const level = levelsData.levels.find(l => l.id === levelId);

    if (!level) {
        return res.status(404).json({ error: '关卡不存在' });
    }

    res.json({
        width: level.width,
        height: level.height,
        map: level.map,
        pacmanStart: level.pacmanStart,
        ghosts: level.ghosts
    });
});

module.exports = router;
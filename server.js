const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Prosta tablica przechowująca piosenki w pamięci serwera
let requests = [];
let nextId = 1;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// API: Dodanie nowej piosenki przez klienta
app.post('/api/request', (req, res) => {
    const { song, dedication } = req.body;
    if (!song) {
        return res.status(400).json({ error: 'Tytuł piosenki jest wymagany!' });
    }

    const newRequest = {
        id: nextId++,
        song: song.trim(),
        dedication: dedication ? dedication.trim() : '',
        status: 'pending',
        created_at: new Date().toISOString()
    };

    requests.unshift(newRequest); // Dodaj na początek listy
    res.json({ success: true, id: newRequest.id });
});

// API: Pobranie listy piosenek dla administratora
app.get('/api/admin/requests', (req, res) => {
    res.json(requests);
});

// API: Zmiana statusu piosenki (odtwarzanie / usuwanie)
app.post('/api/admin/update/:id', (req, res) => {
    const { status } = req.body;
    const id = parseInt(req.params.id);
    
    const index = requests.findIndex(r => r.id === id);
    if (index === -1) {
        return res.status(404).json({ error: 'Nie znaleziono piosenki' });
    }

    if (status === 'deleted') {
        requests.splice(index, 1); // Usuń z tablicy
    } else {
        requests[index].status = status; // Zmień status (np. 'played')
    }

    res.json({ success: true });
});

app.listen(PORT, () => {
    console.log(`Serwer działa na porcie ${PORT}`);
});
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'surveys.json');

// Middlewares
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Aumenta o limite do payload

// Rota para salvar os dados da pesquisa
app.post('/surveys', (req, res) => {
    const newSurveyData = req.body;

    // Adiciona um timestamp para cada nova pesquisa
    newSurveyData.receivedAt = new Date().toISOString();

    fs.readFile(DB_PATH, 'utf8', (err, data) => {
        let surveys = [];
        if (!err && data) {
            try {
                surveys = JSON.parse(data);
            } catch (e) {
                console.error("Erro ao fazer parse do JSON existente:", e);
                return res.status(500).json({ message: "Erro interno no servidor ao processar o banco de dados." });
            }
        }

        surveys.push(newSurveyData);

        fs.writeFile(DB_PATH, JSON.stringify(surveys, null, 2), 'utf8', (writeErr) => {
            if (writeErr) {
                console.error("Erro ao salvar o arquivo JSON:", writeErr);
                return res.status(500).json({ message: "Erro interno no servidor ao salvar os dados." });
            }
            console.log('Pesquisa recebida e salva com sucesso.');
            res.status(201).json({ message: "Pesquisa salva com sucesso!" });
        });
    });
});

// Rota para obter todos os dados (útil para verificação)
app.get('/surveys', (req, res) => {
    fs.readFile(DB_PATH, 'utf8', (err, data) => {
        if (err) {
            if (err.code === 'ENOENT') { // File not found
                return res.status(200).json([]);
            }
            console.error("Erro ao ler o arquivo JSON:", err);
            return res.status(500).json({ message: "Erro interno no servidor." });
        }
        try {
            res.status(200).json(JSON.parse(data));
        } catch (e) {
            console.error("Erro ao fazer parse do JSON para leitura:", e);
            res.status(500).json({ message: "Erro ao processar os dados." });
        }
    });
});


app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`Aguardando dados do formulário em http://localhost:${PORT}/surveys`);
});

const express = require ('express');
const cors = require('cors');
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('./src/config/db');
const reportsRoutes = require('./src/routes/reports.routes');
const authRoutes = require('./src/routes/auth.routes');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const allowedOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

// Middlewares
app.use(cors(allowedOrigins.length
    ? {
        origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error('Origin not allowed'));
        }
    }
    : undefined));
app.use(express.json({ limit: '1mb' }));
app.use('/api/reports', reportsRoutes);
app.use('/api/auth', authRoutes);

// Criar a tabela usando o arquivo schema.sql
const schemaPath = path.join(__dirname, 'sql', 'schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf8');

db.exec(schema);

// Rota inicial para verificar se a API esta funcionando
app.get('/',(req, res) => {
    res.json({
        message: 'API do CarameloFinder funcionando!'
    });
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString()
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const cors = require('cors');
const swaggerSpec = require('./swagger.json');

const app = express();
const PORT = process.env.PORT || 3006;

// ── Middleware ──────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── KomikIndo API Config ───────────────────────────────
const API_BASE = 'https://komikindo.ch/wp-json/apk/v2';

async function proxyGet(apiUrl) {
    const res = await fetch(apiUrl, {
        headers: {
            'User-Agent': 'KomikIndo-API/1.0',
            'Accept': 'application/json',
        },
    });
    if (!res.ok) {
        throw new Error(`Upstream error: ${res.status} ${res.statusText}`);
    }
    return res.json();
}

// ═══════════════════════════════════════════════════════
// KOMIK ENDPOINTS
// ═══════════════════════════════════════════════════════

app.get('/komik/latest', async (req, res) => {
    try {
        const { page = 1 } = req.query;
        const data = await proxyGet(`${API_BASE}/latest/${page}`);
        res.json({
            success: true,
            page: parseInt(page),
            data,
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.get('/komik/popular', async (req, res) => {
    try {
        const { page = 1 } = req.query;
        const data = await proxyGet(`${API_BASE}/terpopuler/${page}`);
        res.json({
            success: true,
            page: parseInt(page),
            data,
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.get('/komik/search', async (req, res) => {
    try {
        const { q = '' } = req.query;
        if (!q.trim()) {
            return res.status(400).json({ success: false, error: 'Query parameter "q" is required' });
        }
        const data = await proxyGet(`${API_BASE}/search?s=${encodeURIComponent(q)}`);
        res.json({
            success: true,
            query: q,
            results: data.length,
            data,
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.get('/komik/detail/:id', async (req, res) => {
    try {
        const data = await proxyGet(`${API_BASE}/manga/${req.params.id}`);
        // API returns array with single element, extract it
        const manga = Array.isArray(data) && data.length > 0 ? data[0] : data;
        res.json({
            success: true,
            data: manga,
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ═══════════════════════════════════════════════════════
// CHAPTER ENDPOINTS
// ═══════════════════════════════════════════════════════

app.get('/chapter/:id', async (req, res) => {
    try {
        const data = await proxyGet(`${API_BASE}/chapter/${req.params.id}`);
        res.json({
            success: true,
            data,
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ═══════════════════════════════════════════════════════
// SWAGGER UI
// ═══════════════════════════════════════════════════════

const swaggerOptions = {
    customCss: `
        .swagger-ui .topbar { background-color: #1a1a2e; }
        .swagger-ui .topbar .download-url-wrapper .select-label select { border-color: #6F39EE; }
        body { background: #0f0f1a; }
        .swagger-ui { background: #0f0f1a; }
        .swagger-ui .info .title { color: #fff; }
        .swagger-ui .info p, .swagger-ui .info li { color: #ccc; }
        .swagger-ui .info a { color: #61affe; }
        .swagger-ui .info .base-url { color: #7ec699; }
        .swagger-ui .scheme-container { background: #1a1a2e; border-bottom: 1px solid #333; }
        .swagger-ui .opblock-tag { color: #fff !important; border-bottom-color: #333; }
        .swagger-ui .opblock-tag small { color: #aaa !important; }
        .swagger-ui .opblock .opblock-summary-description { color: #ccc; }
        .swagger-ui .opblock.opblock-get { background: rgba(97,175,254,.1); border-color: #61affe; }
        .swagger-ui .opblock.opblock-get .opblock-summary { border-color: #61affe; }
        .swagger-ui .opblock .opblock-summary-method { font-weight: bold; }
        .swagger-ui .btn { border-color: #61affe; color: #61affe; }
        .swagger-ui .btn:hover { background: rgba(97,175,254,.1); }
        .swagger-ui select { background: #1a1a2e; color: #fff; border-color: #555; }
        .swagger-ui input[type=text] { background: #1a1a2e; color: #fff; border-color: #555; }
        .swagger-ui textarea { background: #1a1a2e; color: #fff; border-color: #555; }
        .swagger-ui .opblock-body pre.microlight { background: #0d0d17 !important; color: #c3e88d !important; }
        .swagger-ui .opblock .opblock-section-header { background: rgba(26,26,46,.8); }
        .swagger-ui .opblock .opblock-section-header h4 { color: #fff; }
        .swagger-ui .opblock .opblock-section-header label { color: #ccc; }
        .swagger-ui .response-col_status { color: #fff; }
        .swagger-ui .response-col_description { color: #ccc; }
        .swagger-ui table thead tr td, .swagger-ui table thead tr th { color: #ccc; border-bottom-color: #333; }
        .swagger-ui .parameter__name { color: #fff; }
        .swagger-ui .parameter__type { color: #7ec699; }
        .swagger-ui .parameter__in { color: #999; }
        .swagger-ui .model-title { color: #fff; }
        .swagger-ui section.models { display: none; }
        .swagger-ui .servers > label { color: #ccc; }
        .swagger-ui .servers > label select { background: #1a1a2e; color: #fff; }
        .swagger-ui .copy-to-clipboard { bottom: 5px; }
        .swagger-ui .copy-to-clipboard button { background: #333; }
    `,
    customSiteTitle: 'KomikIndo API',
};

app.use('/', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerOptions));

// ── Start Server ───────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n🔥 KomikIndo API Server running at:`);
    console.log(`   Local:   http://localhost:${PORT}`);
    console.log(`   Swagger: http://localhost:${PORT}\n`);
});

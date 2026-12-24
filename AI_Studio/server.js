
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

const PROJECT_DIR = path.resolve(__dirname, "..");

app.use(express.json());

// Comprobar conexión
app.get("/status", (req, res) => {
    res.json({
        estado: "Conectado",
        proyecto: "MergeRush",
        directorio: PROJECT_DIR
    });
});

// Explorar estructura del proyecto
app.get("/files", (req, res) => {
    function explorar(carpeta) {
        return fs.readdirSync(carpeta, { withFileTypes: true })
            .filter(item =>
                !["node_modules", ".git"].includes(item.name)
            )
            .map(item => {
                const ruta = path.join(carpeta, item.name);

                if (item.isDirectory()) {
                    return {
                        nombre: item.name,
                        tipo: "carpeta",
                        contenido: explorar(ruta)
                    };
                }

                return {
                    nombre: item.name,
                    tipo: "archivo"
                };
            });
    }

    res.json(explorar(PROJECT_DIR));
});

// Leer archivos del juego
app.get("/read", (req, res) => {
    const archivos = [
        "index.html",
        "css/style.css",
        "js/game.js"
    ];

    const resultado = {};

    try {
        for (const archivo of archivos) {
            const ruta = path.resolve(PROJECT_DIR, archivo);

            if (!ruta.startsWith(PROJECT_DIR + path.sep)) {
                return res.status(403).json({
                    error: "Ruta no permitida"
                });
            }

            resultado[archivo] = fs.readFileSync(ruta, "utf8");
        }

        res.json({
            estado: "Lectura completada",
            archivos: resultado
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

app.listen(PORT, "127.0.0.1", () => {
    console.log("--------------------------------");
    console.log(" MERGERUSH AI STUDIO");
    console.log("--------------------------------");
    console.log(`Servidor: http://localhost:${PORT}`);
    console.log("Estado: preparado");
});

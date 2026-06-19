import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { connectDB } from './config/database';
import { setupRoutes } from './routes';

//conect to AS400
const app = express();
const cors = require("cors");
const connection = connectDB();

// Base path para despliegue en https://portal.lovable.com.hn/lovableAdmin

// Middleware
app.use(express.json());

app.use(cors({
  origin: [
    "localhost:4200",
    "localhost:4000",
    "http://172.16.15.20:4200",
    "http://172.16.15.20:4000",
    "https://portal.lovable.com.hn",
    "https://programalealtad.lovable.com.hn",
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
}));


app.use(express.urlencoded({ extended: true }));


// Archivos estáticos y rutas bajo BASE_PATH
const publicPath = path.join(__dirname, '..', 'src', 'public');
app.use(express.static(publicPath));

// Redirecciones y documentación
app.get("/", (req: Request, res: Response) => {
  res.redirect('/lovableAdmin/api-docs.html');
});
// Middleware de headers solo para API
app.use((req, res, next) => {
  const isApiDocs = req.path.includes('api-docs');
  if (!req.path.includes('.') && !isApiDocs) {
    res.setHeader('Content-Type', 'application/json');
  }
  next();
});

// Rutas API bajo BASE_PATH
setupRoutes(app);

// Health check
app.get(`/health`, (req: Request, res: Response) => {
  res.status(200).json({
    connection: connection,
    success: true,
    message: 'API is runninggg',
    timestamp: new Date().toISOString(),
  });
});

// Manejo de errores 404
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
    path: req.originalUrl,
  });
});

// Middleware de manejo de errores centralizado
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);

  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Error desconocido',
  });
});


export default app;


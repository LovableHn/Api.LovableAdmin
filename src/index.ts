import server from "./server";
import dotenv from "dotenv";

dotenv.config();
const port = Number(process.env.PORT);


server.listen({
  port: 3000,
  host: '0.0.0.0'
}, () => {
  console.log(`Servidor ejecutándose en el puerto ${port}`);
});

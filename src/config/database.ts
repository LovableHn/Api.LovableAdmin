import odbc, { Connection } from 'odbc';
import dotenv from 'dotenv';
dotenv.config();

export let connection: Connection | null = null;

type DatabaseConfig = {
  connectionString: string;
};

const dbConfig: DatabaseConfig = {
  connectionString: `DSN=${process.env.DB_DNS};UID=${process.env.DB_UID};PWD=${process.env.DB_PWD};CCSID=1208;`,
};

let connectionPool: odbc.Pool | null = null;

export const connectDB = async () => {
  try {
    const stringConection = `DSN=${process.env.DB_DNS};UID=${process.env.DB_UID};PWD=${process.env.DB_PWD};CCSID=1208;TRACE=1;TRACEFILE=c:/tmp/odbc_trace.log`
    connection = await odbc.connect(stringConection);
    return connection;
  } catch (error) {
    console.error(error)
    return null;
  }
};


export async function getPool(): Promise<odbc.Pool> {
  if (!dbConfig.connectionString) {
    throw new Error('AS400_CONNECTION_STRING no está configurado en las variables de entorno');
  }

  if (!connectionPool) {
    connectionPool = await odbc.pool(dbConfig.connectionString);
  }

  return connectionPool;
}

export async function closePool(): Promise<void> {
  if (connectionPool) {
    return new Promise((resolve, reject) => {
      connectionPool?.close((error) => {
        if (error) {
          reject(error);
        } else {
          connectionPool = null;
          resolve();
        }
      });
    });
  }
}


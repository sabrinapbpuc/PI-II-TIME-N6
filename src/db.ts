import oracledb from "oracledb";
import "dotenv/config";

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

export async function initPool(): Promise<void> {
  const {
    ORACLE_HOST,
    ORACLE_PORT,
    ORACLE_SERVICE,
    ORACLE_USER,
    ORACLE_PASSWORD,
  } = process.env;

  if (!ORACLE_USER || !ORACLE_PASSWORD) {
    throw new Error(
      "Variáveis ORACLE_USER e ORACLE_PASSWORD não encontradas. Verifique o arquivo .env na raiz do projeto."
    );
  }
/**
 * STRING DE CONEXÃO (HOST:PORTA/SERVIÇO)
 * -----------------------------------------
 * O Oracle identifica cada banco pelo SERVICE_NAME (ou SID).
 * Exemplo: localhost:1521/XEPDB1
 * 
 * Essa string é usada pelo driver para estabelecer a conexão.
 */
const connectString = `(DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST=${ORACLE_HOST})(PORT=${ORACLE_PORT}))(CONNECT_DATA=(SID=${ORACLE_SERVICE})))`;

  const host = ORACLE_HOST ?? "localhost";
  const port = ORACLE_PORT ?? "1521";
  const service = ORACLE_SERVICE ?? "XEPDB1";
  const connectString = `${host}:${port}/${service}`;

  await oracledb.createPool({
    user: ORACLE_USER,
    password: ORACLE_PASSWORD,
    connectString,
    poolMin: 1,
    poolMax: 10,
    poolIncrement: 1,
  });
}

export async function getConn(): Promise<oracledb.Connection> {
  return oracledb.getPool().getConnection();
}

export async function closePool(): Promise<void> {
  try {
    await oracledb.getPool().close(10);
  } catch {
    // pool pode não ter sido criado
  }
}
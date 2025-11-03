import os
from dotenv import load_dotenv

# Load env from backend/.env
BASE_DIR = os.path.dirname(__file__)
load_dotenv(os.path.join(BASE_DIR, '.env'))

DB_NAME = os.getenv('MYSQL_DATABASE', 'crowdsource')
DB_USER = os.getenv('MYSQL_USER', 'root')
DB_PASS = os.getenv('MYSQL_PASSWORD', '')
DB_HOST = os.getenv('MYSQL_HOST', '127.0.0.1')
DB_PORT = int(os.getenv('MYSQL_PORT', '3306'))

print(f"Creating database '{DB_NAME}' on {DB_HOST}:{DB_PORT} as {DB_USER}...")

try:
    import MySQLdb
except Exception as e:
    print('MySQLdb module not available:', e)
    raise

conn = None
try:
    conn = MySQLdb.connect(host=DB_HOST, port=DB_PORT, user=DB_USER, passwd=DB_PASS)
    conn.autocommit(True)
    cur = conn.cursor()
    cur.execute(f"CREATE DATABASE IF NOT EXISTS `{DB_NAME}` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;")
    print(f"Database '{DB_NAME}' ensured/created.")
    cur.close()
except MySQLdb.Error as exc:
    print('Error creating database:', exc)
    raise
finally:
    if conn:
        conn.close()

import os, json, urllib.request
from dotenv import load_dotenv
load_dotenv('.env')
BASE='http://127.0.0.1:8000/api'
username='e2e_test_user'
password='E2ePass123!'

def post_json(path, data, token=None):
    url = BASE+path
    headers={'Content-Type':'application/json'}
    if token: headers['Authorization']='Bearer '+token
    req=urllib.request.Request(url, data=json.dumps(data).encode('utf-8'), headers=headers, method='POST')
    with urllib.request.urlopen(req, timeout=10) as r:
        return r.read().decode('utf-8'), r.getcode()


def put_json(path, data, token):
    url = BASE+path
    headers={'Content-Type':'application/json', 'Authorization':'Bearer '+token}
    req=urllib.request.Request(url, data=json.dumps(data).encode('utf-8'), headers=headers, method='PUT')
    with urllib.request.urlopen(req, timeout=10) as r:
        return r.read().decode('utf-8'), r.getcode()

# Login
login_body={'username':username,'password':password}
login_resp, login_code = post_json('/token/', login_body)
if login_code!=200:
    print('Login failed', login_code, login_resp)
    raise SystemExit
login_json=json.loads(login_resp)
access=login_json.get('access')
print('Got token, updating profile name...')
# Update profile using single name field
put_body={'name':'Alice Wonderland'}
resp, code = put_json('/profile/', put_body, access)
print('Status:', code)
print('Resp:', resp)

# Verify via SQL
import MySQLdb
DB_HOST=os.getenv('MYSQL_HOST','127.0.0.1')
DB_PORT=int(os.getenv('MYSQL_PORT','3306'))
DB_USER=os.getenv('MYSQL_USER')
DB_PASS=os.getenv('MYSQL_PASSWORD')
DB_NAME=os.getenv('MYSQL_DATABASE')
conn=MySQLdb.connect(host=DB_HOST, port=DB_PORT, user=DB_USER, passwd=DB_PASS, db=DB_NAME)
cur=conn.cursor()
cur.execute("SELECT id, username, first_name, last_name, email FROM auth_user WHERE username=%s", (username,))
print(cur.fetchone())
cur.close()
conn.close()

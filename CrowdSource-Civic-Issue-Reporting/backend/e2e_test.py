import os, json, urllib.request, urllib.error
from dotenv import load_dotenv
load_dotenv('.env')
BASE='http://127.0.0.1:8000/api'
username='e2e_test_user'
email='e2e@example.com'
password='E2ePass123!'

def post_json(path, data, token=None):
    url = BASE+path
    headers={'Content-Type':'application/json'}
    if token: headers['Authorization']='Bearer '+token
    req=urllib.request.Request(url, data=json.dumps(data).encode('utf-8'), headers=headers, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.read().decode('utf-8'), r.getcode()
    except urllib.error.HTTPError as e:
        return e.read().decode('utf-8'), e.code
    except Exception as e:
        print('POST error', e)
        raise

def get(path, token=None):
    url = BASE+path
    headers={}
    if token: headers['Authorization']='Bearer '+token
    req=urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.read().decode('utf-8'), r.getcode()
    except urllib.error.HTTPError as e:
        return e.read().decode('utf-8'), e.code
    except Exception as e:
        print('GET error', e)
        raise

if __name__ == '__main__':
    # 1) Register (ignore if exists)
    print('1) Registering user...')
    reg_body={'username':username,'email':email,'password':password}
    reg_resp, reg_code = post_json('/register/', reg_body)
    print('Status:', reg_code)
    print('Response:', reg_resp)

    # 2) Login to get tokens
    print('\n2) Logging in to obtain tokens...')
    login_body={'username':username,'password':password}
    login_resp, login_code = post_json('/token/', login_body)
    print('Status:', login_code)
    print('Response:', login_resp)
    if login_code!=200:
        print('Login failed, exiting')
        raise SystemExit
    login_json=json.loads(login_resp)
    access=login_json.get('access')
    refresh=login_json.get('refresh')
    print('Access token length:', len(access))

    # 3) Get profile
    print('\n3) Fetching profile...')
    profile_resp, profile_code = get('/profile/', token=access)
    print('Status:', profile_code)
    print('Response:', profile_resp)

    # 4) Create an issue (JSON, no image)
    print('\n4) Creating an issue...')
    issue_body={'title':'E2E Test Issue','description':'Created by automated E2E test','category':'Road','latitude':12.34,'longitude':56.78}
    issue_resp, issue_code = post_json('/issues/', issue_body, token=access)
    print('Status:', issue_code)
    print('Response:', issue_resp)

    # 5) Query DB to verify
    print('\n5) Querying MySQL to verify latest issue stored...')
    import MySQLdb
    DB_HOST=os.getenv('MYSQL_HOST','127.0.0.1')
    DB_PORT=int(os.getenv('MYSQL_PORT','3306'))
    DB_USER=os.getenv('MYSQL_USER')
    DB_PASS=os.getenv('MYSQL_PASSWORD')
    DB_NAME=os.getenv('MYSQL_DATABASE')
    conn=None
    try:
        conn=MySQLdb.connect(host=DB_HOST, port=DB_PORT, user=DB_USER, passwd=DB_PASS, db=DB_NAME)
        cur=conn.cursor()
        cur.execute("SELECT id, title, description, category, latitude, longitude, status, image, created_at FROM issues_issue ORDER BY id DESC LIMIT 1")
        row=cur.fetchone()
        if row:
            print('Latest issue row:')
            cols=['id','title','description','category','latitude','longitude','status','image','created_at']
            for k,v in zip(cols,row):
                print(f" - {k}: {v}")
        else:
            print('No issue rows found')
        cur.close()
    except Exception as e:
        print('DB error:', e)
    finally:
        if conn: conn.close()

    print('\nE2E test completed')

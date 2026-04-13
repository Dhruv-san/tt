import psycopg2
url = 'postgresql://neondb_owner:npg_pkaiHOCR5d4f@ep-dawn-grass-ai6d7ev1-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require'
try:
    conn = psycopg2.connect(url)
    cur = conn.cursor()
    cur.execute('SELECT 1')
    print('PSYCOPG2_OK:', cur.fetchone())
    cur.close()
    conn.close()
except Exception as e:
    print('PSYCOPG2_FAIL:', e)

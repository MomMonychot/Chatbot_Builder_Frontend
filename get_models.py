import psycopg
import json

db_url = 'postgresql://mony_chot:npg_FEpqnx8u4tCZ@ep-bitter-recipe-a1dz9jlc-pooler.ap-southeast-1.aws.neon.tech:5432/fsa_chatbot?sslmode=require'

try:
    conn = psycopg.connect(db_url)
    cur = conn.cursor()
    cur.execute("SELECT id, model_type, num_classes, num_samples_pre, metrics FROM models ORDER BY id DESC LIMIT 5;")
    rows = cur.fetchall()
    for row in rows:
        print(f"ID: {row[0]}, Type: {row[1]}, Classes: {row[2]}, Samples: {row[3]}")
        print(f"Metrics: {json.dumps(row[4], indent=2)}")
        print("-" * 50)
except Exception as e:
    print(f"Error querying database: {e}")

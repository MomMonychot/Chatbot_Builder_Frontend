import sys
sys.path.insert(0, '/Users/monychotmom/fsa-chatbot/.venv/lib/python3.9/site-packages')
sys.path.insert(0, '/Users/monychotmom/fsa-chatbot/src') # Add fsa-chatbot src as well just in case

import psycopg
import json

db_url = 'postgresql://mony_chot:npg_FEpqnx8u4tCZ@ep-bitter-recipe-a1dz9jlc-pooler.ap-southeast-1.aws.neon.tech:5432/fsa_chatbot?sslmode=require'

def main():
    try:
        conn = psycopg.connect(db_url)
        cur = conn.cursor()
        
        # 1. Query all datasets
        print("=" * 60)
        print("DATASETS IN DATABASE:")
        print("=" * 60)
        cur.execute("SELECT id, name, description, created_at FROM datasets ORDER BY id DESC;")
        datasets = cur.fetchall()
        for ds in datasets:
            print(f"ID: {ds[0]} | Name: {ds[1]} | Description: {ds[2]} | Created: {ds[3]}")
        print("\n")
        
        # 2. Query models and metrics
        print("=" * 60)
        print("TRAINED MODELS AND PERFORMANCE METRICS:")
        print("=" * 60)
        cur.execute("""
            SELECT id, dataset_id, model_type, num_classes, num_samples_pre, metrics, is_active, created_at 
            FROM models 
            ORDER BY dataset_id DESC, id DESC;
        """)
        models = cur.fetchall()
        for m in models:
            metrics_data = m[5]
            # Try to get accuracy/f1 metrics
            accuracy = "N/A"
            macro_f1 = "N/A"
            if isinstance(metrics_data, dict):
                # accuracy is usually a top-level key or in macro avg
                accuracy = metrics_data.get("accuracy", "N/A")
                macro_avg = metrics_data.get("macro avg", {})
                if isinstance(macro_avg, dict):
                    macro_f1 = macro_avg.get("f1-score", "N/A")
            
            print(f"Model ID: {m[0]} | Dataset ID: {m[1]} | Type: {m[2]} | Active: {m[6]}")
            print(f"  Samples: {m[4]} | Classes: {m[3]}")
            print(f"  Accuracy: {accuracy} | Macro F1-score: {macro_f1}")
            print(f"  Created: {m[7]}")
            print("-" * 50)
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == '__main__':
    main()

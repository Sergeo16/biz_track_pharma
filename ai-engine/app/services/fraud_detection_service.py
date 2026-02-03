import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from sqlalchemy import create_engine, text
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv

load_dotenv()

class FraudDetectionService:
    def __init__(self):
        self.db_url = os.getenv("DATABASE_URL", "postgresql://biztrack:password123@localhost:5432/biztrack_db")
        self.engine = create_engine(self.db_url)

    async def detect(self, company_id: str, start_date: datetime = None, end_date: datetime = None):
        if not start_date:
            start_date = datetime.now() - timedelta(days=30)
        if not end_date:
            end_date = datetime.now()

        # Fetch sales data
        query = """
            SELECT 
                s.id,
                s.sale_number,
                s.final_amount,
                s.created_at,
                s.cashier_id,
                u.first_name || ' ' || u.last_name as cashier_name,
                COUNT(si.id) as item_count,
                SUM(si.quantity) as total_quantity
            FROM sales s
            LEFT JOIN sale_items si ON s.id = si.sale_id
            LEFT JOIN users u ON s.cashier_id = u.id
            WHERE s.company_id = :company_id
            AND s.created_at BETWEEN :start_date AND :end_date
            GROUP BY s.id, s.sale_number, s.final_amount, s.created_at, s.cashier_id, u.first_name, u.last_name
        """

        df = pd.read_sql(text(query), self.engine, params={
            "company_id": company_id,
            "start_date": start_date,
            "end_date": end_date
        })

        if df.empty:
            return {
                "anomalies": [],
                "suspicious_transactions": [],
                "cashier_anomalies": []
            }

        # Feature engineering
        df['hour'] = pd.to_datetime(df['created_at']).dt.hour
        df['day_of_week'] = pd.to_datetime(df['created_at']).dt.dayofweek
        df['amount_per_item'] = df['final_amount'] / df['item_count']
        df['amount_per_quantity'] = df['final_amount'] / df['total_quantity']

        # Isolation Forest for anomaly detection
        features = ['final_amount', 'item_count', 'total_quantity', 'hour', 'amount_per_item', 'amount_per_quantity']
        X = df[features].fillna(0)

        iso_forest = IsolationForest(contamination=0.1, random_state=42)
        df['anomaly_score'] = iso_forest.fit_predict(X)
        df['anomaly_score_abs'] = abs(iso_forest.score_samples(X))

        # Z-score detection
        df['z_score'] = np.abs((df['final_amount'] - df['final_amount'].mean()) / df['final_amount'].std())

        anomalies = df[df['anomaly_score'] == -1].to_dict('records')
        suspicious = df[df['z_score'] > 3].to_dict('records')

        # Cashier behavior analysis
        cashier_stats = df.groupby('cashier_id').agg({
            'final_amount': ['mean', 'std', 'count'],
            'anomaly_score_abs': 'mean'
        }).reset_index()

        cashier_stats.columns = ['cashier_id', 'avg_amount', 'std_amount', 'transaction_count', 'avg_anomaly_score']
        cashier_anomalies = cashier_stats[
            (cashier_stats['avg_anomaly_score'] > cashier_stats['avg_anomaly_score'].quantile(0.9)) |
            (cashier_stats['std_amount'] > cashier_stats['std_amount'].quantile(0.9))
        ].to_dict('records')

        return {
            "anomalies": [{
                "sale_id": str(a['id']),
                "sale_number": a['sale_number'],
                "amount": float(a['final_amount']),
                "anomaly_score": float(a['anomaly_score_abs']),
                "timestamp": a['created_at'].isoformat() if isinstance(a['created_at'], datetime) else str(a['created_at']),
                "cashier_id": str(a['cashier_id']) if a['cashier_id'] else None,
                "cashier_name": a['cashier_name']
            } for a in anomalies],
            "suspicious_transactions": [{
                "sale_id": str(s['id']),
                "sale_number": s['sale_number'],
                "amount": float(s['final_amount']),
                "z_score": float(s['z_score']),
                "timestamp": s['created_at'].isoformat() if isinstance(s['created_at'], datetime) else str(s['created_at']),
                "cashier_id": str(s['cashier_id']) if s['cashier_id'] else None
            } for s in suspicious],
            "cashier_anomalies": [{
                "cashier_id": str(c['cashier_id']),
                "avg_amount": float(c['avg_amount']),
                "transaction_count": int(c['transaction_count']),
                "anomaly_score": float(c['avg_anomaly_score'])
            } for c in cashier_anomalies]
        }

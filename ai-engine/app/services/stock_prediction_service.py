import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from sqlalchemy import create_engine, text
import os
from dotenv import load_dotenv

load_dotenv()

class StockPredictionService:
    def __init__(self):
        self.db_url = os.getenv("DATABASE_URL", "postgresql://biztrack:password123@localhost:5432/biztrack_db")
        self.engine = create_engine(self.db_url)

    async def predict_rupture(self, company_id: str, product_id: str = None):
        # Fetch sales and stock history
        query = """
            SELECT 
                sh.created_at,
                sh.quantity,
                sh.type,
                p.id as product_id,
                p.name as product_name,
                p.current_stock,
                p.min_stock
            FROM stock_history sh
            JOIN products p ON sh.product_id = p.id
            WHERE p.company_id = :company_id
        """
        
        if product_id:
            query += " AND p.id = :product_id"
        
        query += " ORDER BY sh.created_at DESC LIMIT 1000"

        params = {"company_id": company_id}
        if product_id:
            params["product_id"] = product_id

        df = pd.read_sql(text(query), self.engine, params=params)

        if df.empty:
            return {
                "predictions": [],
                "recommendations": {}
            }

        predictions = []
        recommendations = {}

        # Group by product
        for product_id, product_data in df.groupby('product_id'):
            product_name = product_data['product_name'].iloc[0]
            current_stock = product_data['current_stock'].iloc[0]
            min_stock = product_data['min_stock'].iloc[0]

            # Calculate daily consumption rate
            sales_data = product_data[product_data['type'].isin(['sale', 'out'])]
            if len(sales_data) > 0:
                sales_data = sales_data.sort_values('created_at')
                total_sold = sales_data['quantity'].sum()
                days_span = (sales_data['created_at'].max() - sales_data['created_at'].min()).days or 1
                daily_consumption = total_sold / days_span if days_span > 0 else 0

                # Predict rupture date
                if daily_consumption > 0:
                    days_until_rupture = current_stock / daily_consumption
                    rupture_date = datetime.now() + timedelta(days=int(days_until_rupture))
                    
                    # Calculate reorder quantity (30 days of stock)
                    reorder_quantity = max(int(daily_consumption * 30), min_stock * 2)

                    predictions.append({
                        "product_id": str(product_id),
                        "product_name": product_name,
                        "current_stock": int(current_stock),
                        "daily_consumption_rate": round(daily_consumption, 2),
                        "predicted_rupture_date": rupture_date.isoformat(),
                        "days_until_rupture": int(days_until_rupture),
                        "recommended_reorder_quantity": reorder_quantity,
                        "urgency": "critical" if days_until_rupture < 7 else "high" if days_until_rupture < 14 else "medium"
                    })

                    recommendations[str(product_id)] = {
                        "reorder_quantity": reorder_quantity,
                        "reorder_date": (datetime.now() + timedelta(days=int(days_until_rupture) - 7)).isoformat(),
                        "priority": "critical" if days_until_rupture < 7 else "high" if days_until_rupture < 14 else "medium"
                    }

        return {
            "predictions": predictions,
            "recommendations": recommendations
        }

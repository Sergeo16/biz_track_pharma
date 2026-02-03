import pandas as pd
import numpy as np
from sqlalchemy import create_engine, text
import os
from dotenv import load_dotenv

load_dotenv()

class InventoryOptimizationService:
    def __init__(self):
        self.db_url = os.getenv("DATABASE_URL", "postgresql://biztrack:password123@localhost:5432/biztrack_db")
        self.engine = create_engine(self.db_url)

    async def optimize(self, company_id: str):
        # Fetch products and sales data
        query = """
            SELECT 
                p.id,
                p.name,
                p.current_stock,
                p.purchase_price,
                p.selling_price,
                p.min_stock,
                p.max_stock,
                COUNT(si.id) as sale_count,
                COALESCE(SUM(si.quantity), 0) as total_sold,
                COALESCE(SUM(si.total_price), 0) as total_revenue
            FROM products p
            LEFT JOIN sale_items si ON p.id = si.product_id
            LEFT JOIN sales s ON si.sale_id = s.id
            WHERE p.company_id = :company_id
            GROUP BY p.id, p.name, p.current_stock, p.purchase_price, p.selling_price, p.min_stock, p.max_stock
        """

        df = pd.read_sql(text(query), self.engine, params={"company_id": company_id})

        if df.empty:
            return {
                "slow_moving": [],
                "overstock": [],
                "dead_stock": [],
                "recommendations": []
            }

        # Calculate metrics
        df['capital_locked'] = df['current_stock'] * df['purchase_price']
        df['turnover_rate'] = df['total_sold'] / df['current_stock'] if df['current_stock'].sum() > 0 else 0
        df['profit_margin'] = (df['selling_price'] - df['purchase_price']) / df['selling_price'] * 100

        # Identify slow moving products (sold less than 10% of stock in last period)
        slow_moving = df[df['turnover_rate'] < 0.1].to_dict('records')

        # Identify overstock (stock > 3x min_stock and low turnover)
        overstock = df[(df['current_stock'] > df['min_stock'] * 3) & (df['turnover_rate'] < 0.2)].to_dict('records')

        # Identify dead stock (no sales and high stock)
        dead_stock = df[(df['sale_count'] == 0) & (df['current_stock'] > 0)].to_dict('records')

        # Generate recommendations
        recommendations = []

        for _, product in df.iterrows():
            if product['current_stock'] > product['min_stock'] * 3:
                reduction_suggestion = int(product['current_stock'] - product['min_stock'] * 2)
                capital_freed = reduction_suggestion * product['purchase_price']
                recommendations.append({
                    "product_id": str(product['id']),
                    "product_name": product['name'],
                    "action": "reduce_stock",
                    "current_stock": int(product['current_stock']),
                    "suggested_stock": int(product['min_stock'] * 2),
                    "reduction_quantity": reduction_suggestion,
                    "capital_freed": round(capital_freed, 2),
                    "priority": "high" if capital_freed > 100000 else "medium"
                })

        # Priority reorder list (low stock, high turnover)
        priority_reorder = df[
            (df['current_stock'] <= df['min_stock']) & 
            (df['turnover_rate'] > 0.3)
        ].sort_values('turnover_rate', ascending=False).head(10).to_dict('records')

        return {
            "slow_moving": [{
                "product_id": str(p['id']),
                "product_name": p['name'],
                "current_stock": int(p['current_stock']),
                "turnover_rate": round(p['turnover_rate'], 3),
                "capital_locked": round(p['capital_locked'], 2)
            } for p in slow_moving],
            "overstock": [{
                "product_id": str(p['id']),
                "product_name": p['name'],
                "current_stock": int(p['current_stock']),
                "min_stock": int(p['min_stock']),
                "capital_locked": round(p['capital_locked'], 2)
            } for p in overstock],
            "dead_stock": [{
                "product_id": str(p['id']),
                "product_name": p['name'],
                "current_stock": int(p['current_stock']),
                "capital_locked": round(p['capital_locked'], 2)
            } for p in dead_stock],
            "recommendations": recommendations,
            "priority_reorder": [{
                "product_id": str(p['id']),
                "product_name": p['name'],
                "current_stock": int(p['current_stock']),
                "min_stock": int(p['min_stock']),
                "suggested_quantity": int(p['min_stock'] * 2),
                "turnover_rate": round(p['turnover_rate'], 3)
            } for p in priority_reorder],
            "total_capital_locked": round(df['capital_locked'].sum(), 2),
            "optimization_potential": round(sum(r['capital_freed'] for r in recommendations), 2)
        }

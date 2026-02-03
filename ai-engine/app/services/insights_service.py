import pandas as pd
from sqlalchemy import create_engine, text
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv

load_dotenv()

class InsightsService:
    def __init__(self):
        self.db_url = os.getenv("DATABASE_URL", "postgresql://biztrack:password123@localhost:5432/biztrack_db")
        self.engine = create_engine(self.db_url)
    
    async def generate(self, company_id: str, period: str = "month"):
        days = 30 if period == "month" else 7
        
        # Sales data
        sales_query = """
            SELECT 
                DATE(created_at) as date,
                COUNT(*) as sales_count,
                SUM(final_amount) as revenue
            FROM sales
            WHERE company_id = :company_id
            AND created_at >= NOW() - INTERVAL ':days days'
            GROUP BY DATE(created_at)
            ORDER BY date
        """
        
        sales_df = pd.read_sql(text(sales_query.replace(':days', str(days))), self.engine, params={"company_id": company_id})
        
        # Product performance
        products_query = """
            SELECT 
                p.name,
                SUM(si.quantity) as quantity_sold,
                SUM(si.total_price) as revenue,
                COUNT(DISTINCT s.id) as sale_count
            FROM products p
            JOIN sale_items si ON p.id = si.product_id
            JOIN sales s ON si.sale_id = s.id
            WHERE p.company_id = :company_id
            AND s.created_at >= NOW() - INTERVAL ':days days'
            GROUP BY p.id, p.name
            ORDER BY revenue DESC
            LIMIT 10
        """
        
        products_df = pd.read_sql(text(products_query.replace(':days', str(days))), self.engine, params={"company_id": company_id})
        
        # Stock alerts
        stock_query = """
            SELECT 
                name,
                current_stock,
                min_stock
            FROM products
            WHERE company_id = :company_id
            AND current_stock <= min_stock
            ORDER BY current_stock ASC
            LIMIT 10
        """
        
        stock_df = pd.read_sql(text(stock_query), self.engine, params={"company_id": company_id})
        
        # Generate insights
        total_revenue = sales_df['revenue'].sum() if not sales_df.empty else 0
        avg_daily_revenue = sales_df['revenue'].mean() if not sales_df.empty else 0
        trend = "stable"
        
        if len(sales_df) > 1:
            recent_avg = sales_df.tail(3)['revenue'].mean()
            earlier_avg = sales_df.head(3)['revenue'].mean()
            if recent_avg > earlier_avg * 1.1:
                trend = "increasing"
            elif recent_avg < earlier_avg * 0.9:
                trend = "decreasing"
        
        recommendations = []
        
        if not stock_df.empty:
            recommendations.append({
                "type": "stock_alert",
                "priority": "high",
                "message": f"{len(stock_df)} produits sont en rupture de stock ou proches de la rupture.",
                "action": "Commander ces produits en urgence"
            })
        
        if not products_df.empty:
            top_product = products_df.iloc[0]
            recommendations.append({
                "type": "product_performance",
                "priority": "medium",
                "message": f"Le produit '{top_product['name']}' génère le plus de revenus.",
                "action": "Maintenir un stock suffisant pour ce produit"
            })
        
        return {
            "period": period,
            "summary": {
                "total_revenue": float(total_revenue),
                "average_daily_revenue": float(avg_daily_revenue),
                "total_sales": int(sales_df['sales_count'].sum()) if not sales_df.empty else 0,
                "trend": trend
            },
            "top_products": products_df.to_dict('records') if not products_df.empty else [],
            "stock_alerts": stock_df.to_dict('records') if not stock_df.empty else [],
            "recommendations": recommendations,
            "generated_at": datetime.now().isoformat()
        }

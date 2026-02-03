import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
import pandas as pd
from datetime import datetime, timedelta

load_dotenv()

class ChatService:
    def __init__(self):
        self.db_url = os.getenv("DATABASE_URL", "postgresql://biztrack:password123@localhost:5432/biztrack_db")
        self.engine = create_engine(self.db_url)
        self.llm_provider = os.getenv("LLM_PROVIDER", "openai")
        
    async def process_query(self, company_id: str, query: str):
        query_lower = query.lower()
        
        # Expiring products
        if "périm" in query_lower or "expir" in query_lower or "expire" in query_lower:
            return await self._get_expiring_products(company_id)
        
        # Low stock
        if "rupture" in query_lower or "stock" in query_lower or "commander" in query_lower:
            return await self._get_low_stock(company_id)
        
        # Top products
        if "rentable" in query_lower or "profit" in query_lower or "meilleur" in query_lower:
            return await self._get_top_products(company_id)
        
        # Sales summary
        if "vente" in query_lower or "revenu" in query_lower or "chiffre" in query_lower:
            return await self._get_sales_summary(company_id)
        
        # Default response
        return {
            "answer": "Je peux vous aider avec:\n- Les produits qui vont bientôt périmer\n- Les produits en rupture de stock\n- Les produits les plus rentables\n- Le résumé des ventes\n\nPosez-moi une question en français!",
            "suggestions": [
                "Quels produits vont bientôt périmer ?",
                "Que dois-je commander cette semaine ?",
                "Quels sont mes produits les plus rentables ?",
                "Quel est mon chiffre d'affaires aujourd'hui ?"
            ]
        }
    
    async def _get_expiring_products(self, company_id: str):
        query = """
            SELECT name, expiry_date, current_stock
            FROM products
            WHERE company_id = :company_id
            AND expiry_date IS NOT NULL
            AND expiry_date BETWEEN NOW() AND NOW() + INTERVAL '30 days'
            ORDER BY expiry_date ASC
            LIMIT 10
        """
        df = pd.read_sql(text(query), self.engine, params={"company_id": company_id})
        
        if df.empty:
            return {
                "answer": "Aucun produit n'expire dans les 30 prochains jours.",
                "data": []
            }
        
        products = df.to_dict('records')
        answer = f"Voici les produits qui expirent bientôt:\n\n"
        for p in products:
            days = (p['expiry_date'] - datetime.now()).days
            answer += f"- {p['name']}: expire dans {days} jour(s) (Stock: {p['current_stock']})\n"
        
        return {
            "answer": answer,
            "data": products
        }
    
    async def _get_low_stock(self, company_id: str):
        query = """
            SELECT name, current_stock, min_stock
            FROM products
            WHERE company_id = :company_id
            AND current_stock <= min_stock
            ORDER BY current_stock ASC
            LIMIT 10
        """
        df = pd.read_sql(text(query), self.engine, params={"company_id": company_id})
        
        if df.empty:
            return {
                "answer": "Tous vos produits ont un stock suffisant.",
                "data": []
            }
        
        products = df.to_dict('records')
        answer = "Produits à commander en urgence:\n\n"
        for p in products:
            answer += f"- {p['name']}: Stock actuel {p['current_stock']}, minimum {p['min_stock']}\n"
        
        return {
            "answer": answer,
            "data": products
        }
    
    async def _get_top_products(self, company_id: str):
        query = """
            SELECT 
                p.name,
                SUM(si.quantity) as total_sold,
                SUM(si.total_price) as total_revenue,
                (p.selling_price - p.purchase_price) * SUM(si.quantity) as profit
            FROM products p
            JOIN sale_items si ON p.id = si.product_id
            JOIN sales s ON si.sale_id = s.id
            WHERE p.company_id = :company_id
            AND s.created_at >= NOW() - INTERVAL '30 days'
            GROUP BY p.id, p.name, p.selling_price, p.purchase_price
            ORDER BY profit DESC
            LIMIT 10
        """
        df = pd.read_sql(text(query), self.engine, params={"company_id": company_id})
        
        if df.empty:
            return {
                "answer": "Aucune donnée de vente disponible.",
                "data": []
            }
        
        products = df.to_dict('records')
        answer = "Produits les plus rentables (30 derniers jours):\n\n"
        for i, p in enumerate(products, 1):
            answer += f"{i}. {p['name']}: Profit {p['profit']:.0f} FCFA\n"
        
        return {
            "answer": answer,
            "data": products
        }
    
    async def _get_sales_summary(self, company_id: str):
        query = """
            SELECT 
                DATE(created_at) as date,
                COUNT(*) as sales_count,
                SUM(final_amount) as revenue
            FROM sales
            WHERE company_id = :company_id
            AND created_at >= NOW() - INTERVAL '7 days'
            GROUP BY DATE(created_at)
            ORDER BY date DESC
        """
        df = pd.read_sql(text(query), self.engine, params={"company_id": company_id})
        
        if df.empty:
            return {
                "answer": "Aucune vente enregistrée cette semaine.",
                "data": []
            }
        
        total_revenue = df['revenue'].sum()
        total_sales = df['sales_count'].sum()
        
        answer = f"Résumé des ventes (7 derniers jours):\n\n"
        answer += f"Total ventes: {total_sales}\n"
        answer += f"Chiffre d'affaires: {total_revenue:.0f} FCFA\n"
        answer += f"Moyenne par vente: {total_revenue/total_sales:.0f} FCFA\n"
        
        return {
            "answer": answer,
            "data": df.to_dict('records')
        }

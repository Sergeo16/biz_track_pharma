from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from urllib.parse import urlparse, urlunparse, parse_qs, urlencode
from dotenv import load_dotenv

load_dotenv()

def clean_database_url(url: str) -> str:
    """
    Remove unsupported parameters (like 'schema') from PostgreSQL connection string.
    Prisma uses 'schema' parameter, but psycopg2 doesn't support it.
    """
    parsed = urlparse(url)
    query_params = parse_qs(parsed.query)
    
    # Remove 'schema' parameter if present
    if 'schema' in query_params:
        del query_params['schema']
    
    # Rebuild query string
    new_query = urlencode(query_params, doseq=True)
    
    # Reconstruct URL without schema parameter
    cleaned_url = urlunparse((
        parsed.scheme,
        parsed.netloc,
        parsed.path,
        parsed.params,
        new_query,
        parsed.fragment
    ))
    
    return cleaned_url

DATABASE_URL_RAW = os.getenv("DATABASE_URL", "postgresql://biztrack:password123@localhost:5432/biztrack_db")
DATABASE_URL = clean_database_url(DATABASE_URL_RAW)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

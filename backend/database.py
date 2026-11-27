import os
import ssl

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL est introuvable (fichier .env ou variable Render)")

url = make_url(DATABASE_URL)

# mysql:// -> mysql+pymysql://
if url.drivername == "mysql":
    url = url.set(drivername="mysql+pymysql")

# PyMySQL ne comprend pas "ssl-mode" : on le retire de l'URL
# et on active SSL via connect_args
query = dict(url.query)
ssl_mode = query.pop("ssl-mode", None)
ssl_mode = query.pop("ssl_mode", ssl_mode)
url = url.set(query=query)

connect_args = {}
if ssl_mode and str(ssl_mode).upper() != "DISABLED":
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    connect_args["ssl"] = ctx

engine = create_engine(
    url,
    connect_args=connect_args,
    pool_pre_ping=True,
    pool_recycle=280,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
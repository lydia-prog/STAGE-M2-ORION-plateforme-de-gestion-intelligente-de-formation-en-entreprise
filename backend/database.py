import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "mysql+pymysql://root:@localhost:3306/orion_db"
)

# Railway donne mysql:// : on le convertit pour PyMySQL
if DATABASE_URL.startswith("mysql://"):
    DATABASE_URL = DATABASE_URL.replace("mysql://", "mysql+pymysql://", 1)

# Retirer ssl-mode, non reconnu par PyMySQL
parts = urlsplit(DATABASE_URL)
query = [
    (key, value)
    for key, value in parse_qsl(parts.query)
    if key.lower() != "ssl-mode"
]

clean_url = urlunsplit((
    parts.scheme,
    parts.netloc,
    parts.path,
    urlencode(query),
    parts.fragment
))

is_remote = parts.hostname not in ("localhost", "127.0.0.1")

engine = create_engine(
    clean_url,
    pool_pre_ping=True,
    connect_args={"ssl": {}} if is_remote else {}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
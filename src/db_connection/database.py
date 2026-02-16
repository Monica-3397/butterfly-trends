import os
import json
import logging

import boto3
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Configure logger
logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)

# SQLAlchemy declarative base — imported by all ORM models
Base = declarative_base()

# Module-level engine cache so the connection pool is reused across
# warm Lambda invocations instead of being recreated on every call.
_engine = None


def _get_engine():
    """
    Build (or return the cached) SQLAlchemy engine.

    Database credentials are fetched from AWS Secrets Manager using the
    secret ID stored in the DB_SECRET_ID environment variable.  The host
    and database name are also available as environment variables
    (DB_HOST / DB_NAME) set by the SAM template.
    """
    global _engine
    if _engine is not None:
        return _engine

    secret_id = os.environ.get("DB_SECRET_ID", "rds!db-3c4a401b-4a00-41d2-a58e-87629a0872e3")
    db_host = os.environ.get("DB_HOST")
    db_name = os.environ.get("DB_NAME")

    # Retrieve the full secret (contains host, dbname, username, password, port, engine)
    try:
        client = boto3.client("secretsmanager")
        response = client.get_secret_value(SecretId=secret_id)
        secret = json.loads(response["SecretString"])
        
        # DEBUG: Let's see what keys are actually in the secret if host is missing
        if "host" not in secret and not db_host:
            logger.warning(f"Secret keys found: {list(secret.keys())}")
            
        logger.info("Successfully retrieved database credentials from Secrets Manager")
    except Exception as e:
        logger.error("Failed to retrieve database credentials: %s", str(e))
        raise

    username = secret.get("username")
    password = secret.get("password")
    
    # Try multiple common keys for the host
    host = db_host or secret.get("host") or secret.get("address") or secret.get("dbname")
    port = secret.get("port", 3306)
    database = db_name or secret.get("dbname") or secret.get("dbInstanceIdentifier")
    # Build the MySQL connection URL (pymysql driver)
    connection_url = (
        f"mysql+pymysql://{username}:{password}@{host}:{port}/{database}"
    )

    _engine = create_engine(
        connection_url,
        pool_size=5,
        max_overflow=10,
        pool_timeout=30,
        pool_recycle=1800,
        pool_pre_ping=True,
    )
    logger.info("Database engine created successfully for host: %s", host)
    return _engine


def get_db():
    """
    Open and return a new SQLAlchemy session.
    """
    engine = _get_engine()
    Session = sessionmaker(bind=engine)
    session = Session()
    logger.info("New database session opened")
    return session


def close_db(session):
    """
    Safely close the given SQLAlchemy session.
    """
    if session is not None:
        try:
            session.close()
            logger.info("Database session closed successfully")
        except Exception as e:
            logger.error("Error closing database session: %s", str(e))

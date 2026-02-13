import os
import logging
from sqlalchemy import text
# Assuming your folder structure is:
# /root
#   apply_migrations.py
#   db_connection/database.py
from db_connection.database import _get_engine

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def execute_sql_file(engine, filepath):
    """
    Reads a .sql file and executes it.
    """
    logger.info(f"Applying migration: {filepath}")
    
    with open(filepath, 'r') as f:
        # Use text() to make the raw SQL compatible with SQLAlchemy
        sql_content = f.read()

    # We use a connection and a transaction block
    with engine.connect() as connection:
        transaction = connection.begin()
        try:
            # Note: For some MySQL versions/drivers, you might need to split 
            # by ';' if the driver doesn't support multi-statements.
            # However, standard DDL usually works fine here.
            for statement in sql_content.split(';'):
                if statement.strip():
                    connection.execute(text(statement))
            
            transaction.commit()
            logger.info(f"Successfully applied: {filepath}")
        except Exception as e:
            transaction.rollback()
            logger.error(f"Error applying {filepath}: {str(e)}")
            raise

def run_migrations():
    # Reuse your existing engine logic
    # This will automatically call Secrets Manager via your database.py code
    engine = _get_engine()
    
    folders = ['db/DDL', 'db/DML']
    
    for folder in folders:
        if not os.path.exists(folder):
            logger.warning(f"Folder {folder} not found, skipping...")
            continue
        
        # Get .sql files in alphabetical order
        files = sorted([f for f in os.listdir(folder) if f.endswith('.sql')])
        
        for filename in files:
            execute_sql_file(engine, os.path.join(folder, filename))

if __name__ == "__main__":
    run_migrations()
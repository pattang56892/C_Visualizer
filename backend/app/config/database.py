"""
PostgreSQL Database Configuration
"""

import os
import psycopg2
from psycopg2 import pool
from dotenv import load_dotenv

load_dotenv()

# Database connection pool
connection_pool = None

def init_pool():
    """Initialize database connection pool"""
    global connection_pool
    try:
        connection_pool = psycopg2.pool.SimpleConnectionPool(
            1,  # minconn
            20,  # maxconn
            os.getenv('DATABASE_URL')
        )
        if connection_pool:
            print('✓ PostgreSQL connection pool created successfully')
            return True
    except Exception as error:
        print(f'✗ Error creating connection pool: {error}')
        return False

def get_connection():
    """Get a connection from the pool"""
    global connection_pool
    if connection_pool:
        return connection_pool.getconn()
    return None

def return_connection(conn):
    """Return a connection to the pool"""
    global connection_pool
    if connection_pool:
        connection_pool.putconn(conn)

def close_pool():
    """Close all connections in the pool"""
    global connection_pool
    if connection_pool:
        connection_pool.closeall()
        print('✓ PostgreSQL connection pool closed')

def test_connection():
    """Test database connection"""
    try:
        conn = get_connection()
        if conn:
            cursor = conn.cursor()
            cursor.execute('SELECT NOW()')
            result = cursor.fetchone()
            cursor.close()
            return_connection(conn)
            print(f'✓ Database connection test successful: {result[0]}')
            return True
        return False
    except Exception as error:
        print(f'✗ Database connection test failed: {error}')
        return False

def execute_query(query_text, params=None):
    """Execute a query and return results"""
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()

        if params:
            cursor.execute(query_text, params)
        else:
            cursor.execute(query_text)

        # Check if query returns data
        if cursor.description:
            columns = [desc[0] for desc in cursor.description]
            results = cursor.fetchall()
            rows = [dict(zip(columns, row)) for row in results]
        else:
            rows = []

        conn.commit()
        cursor.close()
        return rows
    except Exception as error:
        if conn:
            conn.rollback()
        print(f'Query error: {error}')
        raise error
    finally:
        if conn:
            return_connection(conn)

def execute_insert(query_text, params):
    """Execute an insert query and return the new row"""
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(query_text, params)

        # Get the inserted row
        if cursor.description:
            columns = [desc[0] for desc in cursor.description]
            result = cursor.fetchone()
            row = dict(zip(columns, result)) if result else None
        else:
            row = None

        conn.commit()
        cursor.close()
        return row
    except Exception as error:
        if conn:
            conn.rollback()
        print(f'Insert error: {error}')
        raise error
    finally:
        if conn:
            return_connection(conn)

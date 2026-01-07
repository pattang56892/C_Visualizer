"""
C++ Visualizer Backend API
Flask server providing C++ code execution and analysis endpoints
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from .executors.cling_executor import ClingExecutor
from .executors.gdb_executor import GDBExecutor
from .config.database import init_pool, test_connection, close_pool
from .routes.tabs import tabs_bp
import traceback
import atexit
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

# Enable CORS for frontend communication
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:5177", "http://localhost:3000"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type"]
    }
})

# Register blueprints
app.register_blueprint(tabs_bp, url_prefix='/api/tabs')


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'C++ Visualizer API is running'
    })


@app.route('/api/execute', methods=['POST'])
def execute_code():
    """
    Execute C++ code using specified execution mode

    Request body:
    {
        "code": "...",
        "mode": "cling" | "gdb"  (default: "cling")
    }
    """
    try:
        data = request.get_json()
        code = data.get('code', '')
        mode = data.get('mode', 'cling')

        if not code:
            return jsonify({
                'success': False,
                'error': 'No code provided'
            }), 400

        # Choose executor based on mode
        if mode == 'gdb':
            executor = GDBExecutor(code)
        else:
            executor = ClingExecutor(code)

        result = executor.execute()

        return jsonify(result)

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'error_type': type(e).__name__,
            'traceback': traceback.format_exc()
        }), 500


@app.route('/api/compilation-info', methods=['POST'])
def get_compilation_info():
    """
    Get compilation information

    Request body:
    {
        "mode": "cling" | "gdb"
    }
    """
    try:
        data = request.get_json()
        mode = data.get('mode', 'cling')

        if mode == 'gdb':
            executor = GDBExecutor('')
        else:
            executor = ClingExecutor('')

        info = executor.get_compilation_info()

        return jsonify({
            'success': True,
            'compilation_info': info
        })

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'error': 'Endpoint not found'
    }), 404


@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500


if __name__ == '__main__':
    # Initialize database connection pool
    print("=" * 50)
    print("C++ Visualizer Backend API")
    print("=" * 50)
    print("Initializing database connection...")

    db_connected = init_pool()
    if not db_connected:
        print("✗ Failed to initialize database connection pool")
        print("Continuing without database (execution-only mode)")
    else:
        db_connected = test_connection()
        if db_connected:
            print("✓ Database: Connected")
        else:
            print("✗ Database: Connection test failed")

    print(f"Server starting on http://localhost:53577")
    print(f"Environment: {os.getenv('FLASK_ENV', 'development')}")
    print(f"Execution engines: Cling + GDB")
    print(f"Health check: http://localhost:53577/api/health")
    print("=" * 50)

    # Register cleanup handler
    atexit.register(close_pool)

    app.run(
        host='0.0.0.0',
        port=53577,
        debug=True
    )

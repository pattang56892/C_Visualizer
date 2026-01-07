"""
Tab Controller - Handles all tab-related operations
"""

from flask import jsonify, request
from ..config.database import execute_query, execute_insert
import json

def get_all_tabs():
    """Get all tabs"""
    try:
        rows = execute_query(
            'SELECT * FROM tabs ORDER BY updated_at DESC'
        )
        return jsonify({
            'success': True,
            'tabs': rows
        })
    except Exception as error:
        print(f'Error fetching tabs: {error}')
        return jsonify({
            'success': False,
            'error': 'Failed to fetch tabs'
        }), 500

def get_tab_by_id(tab_id):
    """Get a single tab by ID"""
    try:
        rows = execute_query(
            'SELECT * FROM tabs WHERE id = %s',
            [tab_id]
        )

        if not rows:
            return jsonify({
                'success': False,
                'error': 'Tab not found'
            }), 404

        return jsonify({
            'success': True,
            'tab': rows[0]
        })
    except Exception as error:
        print(f'Error fetching tab: {error}')
        return jsonify({
            'success': False,
            'error': 'Failed to fetch tab'
        }), 500

def create_tab():
    """Create a new tab"""
    try:
        data = request.get_json()
        name = data.get('name')
        code = data.get('code')

        if not name or code is None:
            return jsonify({
                'success': False,
                'error': 'Name and code are required'
            }), 400

        row = execute_insert(
            'INSERT INTO tabs (name, code) VALUES (%s, %s) RETURNING *',
            [name, code]
        )

        return jsonify({
            'success': True,
            'tab': row
        }), 201
    except Exception as error:
        print(f'Error creating tab: {error}')
        return jsonify({
            'success': False,
            'error': 'Failed to create tab'
        }), 500

def update_tab(tab_id):
    """Update an existing tab"""
    try:
        data = request.get_json()
        name = data.get('name')
        code = data.get('code')

        if not name or code is None:
            return jsonify({
                'success': False,
                'error': 'Name and code are required'
            }), 400

        row = execute_insert(
            'UPDATE tabs SET name = %s, code = %s WHERE id = %s RETURNING *',
            [name, code, tab_id]
        )

        if not row:
            return jsonify({
                'success': False,
                'error': 'Tab not found'
            }), 404

        return jsonify({
            'success': True,
            'tab': row
        })
    except Exception as error:
        print(f'Error updating tab: {error}')
        return jsonify({
            'success': False,
            'error': 'Failed to update tab'
        }), 500

def delete_tab(tab_id):
    """Delete a tab"""
    try:
        rows = execute_query(
            'DELETE FROM tabs WHERE id = %s RETURNING id',
            [tab_id]
        )

        if not rows:
            return jsonify({
                'success': False,
                'error': 'Tab not found'
            }), 404

        return jsonify({
            'success': True,
            'message': 'Tab deleted successfully'
        })
    except Exception as error:
        print(f'Error deleting tab: {error}')
        return jsonify({
            'success': False,
            'error': 'Failed to delete tab'
        }), 500

def sync_tabs():
    """Sync tabs from frontend to backend"""
    try:
        data = request.get_json()
        tabs = data.get('tabs', [])

        if not isinstance(tabs, list):
            return jsonify({
                'success': False,
                'error': 'Tabs must be an array'
            }), 400

        # Clear existing tabs
        execute_query('DELETE FROM tabs')

        # Insert new tabs
        created_tabs = []
        for tab in tabs:
            name = tab.get('name')
            code = tab.get('code', '')

            if name:
                row = execute_insert(
                    'INSERT INTO tabs (name, code) VALUES (%s, %s) RETURNING *',
                    [name, code]
                )
                created_tabs.append(row)

        return jsonify({
            'success': True,
            'tabs': created_tabs,
            'message': f'Synced {len(created_tabs)} tabs'
        })
    except Exception as error:
        print(f'Error syncing tabs: {error}')
        return jsonify({
            'success': False,
            'error': 'Failed to sync tabs'
        }), 500

def save_execution_state():
    """Save execution state for a tab"""
    try:
        data = request.get_json()
        tab_id = data.get('tab_id')
        steps = data.get('steps', [])
        console_output = data.get('console_output', [])
        is_complete = data.get('is_complete', False)
        total_steps = data.get('total_steps', 0)

        if not tab_id:
            return jsonify({
                'success': False,
                'error': 'tab_id is required'
            }), 400

        row = execute_insert(
            '''INSERT INTO execution_states
               (tab_id, steps, console_output, is_complete, total_steps)
               VALUES (%s, %s, %s, %s, %s) RETURNING *''',
            [tab_id, json.dumps(steps), json.dumps(console_output), is_complete, total_steps]
        )

        return jsonify({
            'success': True,
            'execution_state': row
        }), 201
    except Exception as error:
        print(f'Error saving execution state: {error}')
        return jsonify({
            'success': False,
            'error': 'Failed to save execution state'
        }), 500

def get_execution_state(tab_id):
    """Get execution state for a tab"""
    try:
        rows = execute_query(
            '''SELECT * FROM execution_states
               WHERE tab_id = %s
               ORDER BY completed_at DESC
               LIMIT 1''',
            [tab_id]
        )

        if not rows:
            return jsonify({
                'success': False,
                'error': 'No execution state found for this tab'
            }), 404

        return jsonify({
            'success': True,
            'execution_state': rows[0]
        })
    except Exception as error:
        print(f'Error fetching execution state: {error}')
        return jsonify({
            'success': False,
            'error': 'Failed to fetch execution state'
        }), 500

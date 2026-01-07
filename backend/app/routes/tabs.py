"""
Tab Routes
"""

from flask import Blueprint
from ..controllers.tab_controller import (
    get_all_tabs,
    get_tab_by_id,
    create_tab,
    update_tab,
    delete_tab,
    sync_tabs,
    save_execution_state,
    get_execution_state
)

tabs_bp = Blueprint('tabs', __name__)

# Tab routes
tabs_bp.route('/', methods=['GET'])(get_all_tabs)
tabs_bp.route('/<int:tab_id>', methods=['GET'])(lambda tab_id: get_tab_by_id(tab_id))
tabs_bp.route('/', methods=['POST'])(create_tab)
tabs_bp.route('/<int:tab_id>', methods=['PUT'])(lambda tab_id: update_tab(tab_id))
tabs_bp.route('/<int:tab_id>', methods=['DELETE'])(lambda tab_id: delete_tab(tab_id))

# Sync route
tabs_bp.route('/sync', methods=['POST'])(sync_tabs)

# Execution state routes
tabs_bp.route('/execution-state', methods=['POST'])(save_execution_state)
tabs_bp.route('/execution-state/<int:tab_id>', methods=['GET'])(lambda tab_id: get_execution_state(tab_id))

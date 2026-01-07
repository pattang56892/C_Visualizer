/**
 * API Client for communicating with PostgreSQL backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:53577/api';

export class APIClient {
  /**
   * Test if backend is reachable
   */
  static async testConnection() {
    try {
      const response = await fetch(`${API_BASE_URL.replace('/api', '')}/api/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return response.ok;
    } catch (error) {
      console.error('Backend connection failed:', error);
      return false;
    }
  }

  /**
   * Get all tabs from database
   */
  static async getAllTabs() {
    try {
      const response = await fetch(`${API_BASE_URL}/tabs`);
      const data = await response.json();
      return data.success ? data.tabs : [];
    } catch (error) {
      console.error('Failed to fetch tabs:', error);
      throw error;
    }
  }

  /**
   * Get a single tab by ID
   */
  static async getTab(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/tabs/${id}`);
      const data = await response.json();
      return data.success ? data.tab : null;
    } catch (error) {
      console.error(`Failed to fetch tab ${id}:`, error);
      throw error;
    }
  }

  /**
   * Create a new tab
   */
  static async createTab(tabData) {
    try {
      const response = await fetch(`${API_BASE_URL}/tabs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: tabData.name,
          code: tabData.code
        })
      });
      const data = await response.json();
      return data.success ? data.tab : null;
    } catch (error) {
      console.error('Failed to create tab:', error);
      throw error;
    }
  }

  /**
   * Update an existing tab
   */
  static async updateTab(id, tabData) {
    try {
      const response = await fetch(`${API_BASE_URL}/tabs/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: tabData.name,
          code: tabData.code
        })
      });
      const data = await response.json();
      return data.success ? data.tab : null;
    } catch (error) {
      console.error(`Failed to update tab ${id}:`, error);
      throw error;
    }
  }

  /**
   * Delete a tab
   */
  static async deleteTab(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/tabs/${id}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      return data.success;
    } catch (error) {
      console.error(`Failed to delete tab ${id}:`, error);
      throw error;
    }
  }

  /**
   * Sync multiple tabs (bulk upsert)
   */
  static async syncTabs(tabs) {
    try {
      const response = await fetch(`${API_BASE_URL}/tabs/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ tabs })
      });

      // Check if response is OK before parsing JSON
      if (!response.ok) {
        let errorMessage = `Server error: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.details || errorData.error || errorMessage;
        } catch {
          errorMessage = await response.text() || errorMessage;
        }
        console.error('Sync failed:', response.status, errorMessage);
        throw new Error(errorMessage);
      }

      const data = await response.json();
      return data.success ? data.tabs : [];
    } catch (error) {
      console.error('Failed to sync tabs:', error);
      throw error;
    }
  }

  /**
   * Save execution state for a tab
   */
  static async saveExecutionState(tabId, executionState) {
    try {
      const response = await fetch(`${API_BASE_URL}/tabs/execution-state`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tab_id: tabId,
          steps: executionState.steps,
          console_output: executionState.consoleOutput,
          is_complete: executionState.isComplete,
          total_steps: executionState.totalSteps
        })
      });
      const data = await response.json();
      return data.success;
    } catch (error) {
      console.error('Failed to save execution state:', error);
      throw error;
    }
  }

  /**
   * Get execution state for a tab
   */
  static async getExecutionState(tabId) {
    try {
      const response = await fetch(`${API_BASE_URL}/tabs/execution-state/${tabId}`);
      const data = await response.json();
      return data.success ? data.execution_state : null;
    } catch (error) {
      console.error('Failed to get execution state:', error);
      return null;
    }
  }
}

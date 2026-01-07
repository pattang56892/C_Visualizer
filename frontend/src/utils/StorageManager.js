/**
 * StorageManager - Handles LocalStorage persistence for tabs and execution states
 * Provides auto-save and restore functionality
 */

const STORAGE_KEY = 'cpp_visual_execution_data';
const STORAGE_VERSION = '1.0';

export class StorageManager {
  /**
   * Save all tabs to LocalStorage
   * @param {Array} tabs - Array of tab objects
   */
  static saveTabs(tabs) {
    try {
      const data = {
        version: STORAGE_VERSION,
        lastSaved: Date.now(),
        tabs: tabs.map(tab => ({
          id: tab.id,
          name: tab.name,
          code: tab.code,
          executionSteps: tab.executionSteps || [],
          createdAt: tab.createdAt,
          updatedAt: Date.now(),
          lastExecution: tab.lastExecution || null
        }))
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Failed to save to LocalStorage:', error);
      return false;
    }
  }

  /**
   * Load all tabs from LocalStorage
   * @returns {Array|null} - Array of tabs or null if not found
   */
  static loadTabs() {
    try {
      const rawData = localStorage.getItem(STORAGE_KEY);
      if (!rawData) {
        return null;
      }

      const data = JSON.parse(rawData);

      // Version check
      if (data.version !== STORAGE_VERSION) {
        console.warn('Storage version mismatch, migrating...');
        // Future: Add migration logic here
      }

      return data.tabs || null;
    } catch (error) {
      console.error('Failed to load from LocalStorage:', error);
      return null;
    }
  }

  /**
   * Save execution state for a specific tab
   * @param {number} tabId - Tab ID
   * @param {Object} executionState - Execution state object
   */
  static saveExecutionState(tabId, executionState) {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');

      if (!data.tabs) {
        return false;
      }

      const tabIndex = data.tabs.findIndex(t => t.id === tabId);
      if (tabIndex === -1) {
        return false;
      }

      data.tabs[tabIndex].lastExecution = {
        steps: executionState.steps || [],
        consoleOutput: executionState.consoleOutput || [],
        finalState: {
          variables: executionState.variables || {},
          globals: executionState.globals || {},
          callStack: executionState.callStack || [],
          currentLine: executionState.currentLine || 0
        },
        totalSteps: executionState.totalSteps || 0,
        isComplete: executionState.isComplete || false,
        completedAt: Date.now()
      };

      data.lastSaved = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Failed to save execution state:', error);
      return false;
    }
  }

  /**
   * Get execution state for a specific tab
   * @param {number} tabId - Tab ID
   * @returns {Object|null} - Execution state or null
   */
  static getExecutionState(tabId) {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');

      if (!data.tabs) {
        return null;
      }

      const tab = data.tabs.find(t => t.id === tabId);
      return tab?.lastExecution || null;
    } catch (error) {
      console.error('Failed to get execution state:', error);
      return null;
    }
  }

  /**
   * Clear all data from LocalStorage
   */
  static clearAll() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (error) {
      console.error('Failed to clear LocalStorage:', error);
      return false;
    }
  }

  /**
   * Export data as JSON (for backup)
   * @returns {string} - JSON string
   */
  static exportData() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data || '{}';
    } catch (error) {
      console.error('Failed to export data:', error);
      return '{}';
    }
  }

  /**
   * Import data from JSON (for restore)
   * @param {string} jsonData - JSON string
   */
  static importData(jsonData) {
    try {
      const data = JSON.parse(jsonData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }

  /**
   * Get storage info (size, last saved, etc.)
   * @returns {Object} - Storage metadata
   */
  static getStorageInfo() {
    try {
      const rawData = localStorage.getItem(STORAGE_KEY);
      if (!rawData) {
        return {
          exists: false,
          size: 0,
          tabCount: 0,
          lastSaved: null
        };
      }

      const data = JSON.parse(rawData);
      return {
        exists: true,
        size: new Blob([rawData]).size, // Size in bytes
        tabCount: data.tabs?.length || 0,
        lastSaved: data.lastSaved || null,
        version: data.version || 'unknown'
      };
    } catch (error) {
      console.error('Failed to get storage info:', error);
      return {
        exists: false,
        size: 0,
        tabCount: 0,
        lastSaved: null,
        error: error.message
      };
    }
  }
}

/**
 * C++ Executor API Client
 * Communicates with C++ backend to execute code
 */

const API_BASE_URL = 'http://localhost:53577/api';

export class CppExecutor {
  constructor(code, mode = 'cling') {
    this.code = code;
    this.mode = mode; // 'cling' or 'gdb'
    this.steps = [];
    this.currentStep = 0;
  }

  /**
   * Execute C++ code and get all steps
   */
  async execute() {
    try {
      const response = await fetch(`${API_BASE_URL}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: this.code,
          mode: this.mode
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Execution failed');
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Execution failed');
      }

      this.steps = data.steps || [];
      this.consoleOutput = data.console_output || [];
      this.compilationOutput = data.compilation_output || '';
      this.assemblyCode = data.assembly_code || '';
      this.memoryLayout = data.memory_layout || {};
      this.isComplete = data.is_complete;

      return data;

    } catch (error) {
      console.error('Execution error:', error);
      throw error;
    }
  }

  /**
   * Get compilation information
   */
  async getCompilationInfo() {
    try {
      const response = await fetch(`${API_BASE_URL}/compilation-info`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mode: this.mode }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to get compilation info');
      }

      return data.compilation_info;

    } catch (error) {
      console.error('Compilation info error:', error);
      throw error;
    }
  }

  /**
   * Get step at index
   */
  getStep(index) {
    if (index >= 0 && index < this.steps.length) {
      return this.steps[index];
    }
    return null;
  }

  /**
   * Get current execution state
   */
  getState() {
    const currentStep = this.getStep(this.currentStep);

    if (!currentStep) {
      return {
        currentLine: 0,
        variables: {},
        callStack: [],
        isComplete: false,
        explanation: '',
        consoleOutput: this.consoleOutput || [],
        compilationOutput: this.compilationOutput || '',
      };
    }

    return {
      currentLine: currentStep.line_number,
      variables: currentStep.variables || {},
      callStack: currentStep.call_stack || [],
      isComplete: this.isComplete,
      explanation: currentStep.code_line || '',
      consoleOutput: this.consoleOutput || [],
      compilationOutput: this.compilationOutput || '',
      assemblyCode: this.assemblyCode || '',
      memoryLayout: this.memoryLayout || {},
      stepNumber: currentStep.step_number,
    };
  }

  /**
   * Reset executor
   */
  reset() {
    this.steps = [];
    this.currentStep = 0;
    this.isComplete = false;
    this.consoleOutput = [];
    this.compilationOutput = '';
    this.assemblyCode = '';
    this.memoryLayout = {};
  }
}

/**
 * Health check - verify backend is running
 */
export async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    const data = await response.json();
    return data.status === 'healthy';
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
}

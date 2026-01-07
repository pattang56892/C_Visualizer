/**
 * Python Executor API Client
 * Communicates with Python backend to execute code
 */

const API_BASE_URL = 'http://localhost:53576/api';

export class PyExecutor {
  constructor(code) {
    this.code = code;
    this.steps = [];
    this.currentStep = 0;
  }

  /**
   * Execute Python code and get all steps
   */
  async execute() {
    try {
      const response = await fetch(`${API_BASE_URL}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: this.code }),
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
      this.isComplete = data.is_complete;

      return data;

    } catch (error) {
      console.error('Execution error:', error);
      throw error;
    }
  }

  /**
   * Get bytecode disassembly
   */
  async getBytecode() {
    try {
      const response = await fetch(`${API_BASE_URL}/bytecode`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: this.code }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Bytecode generation failed');
      }

      return data.bytecode;

    } catch (error) {
      console.error('Bytecode error:', error);
      throw error;
    }
  }

  /**
   * Get Abstract Syntax Tree
   */
  async getAST() {
    try {
      const response = await fetch(`${API_BASE_URL}/ast`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: this.code }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'AST parsing failed');
      }

      return data.ast;

    } catch (error) {
      console.error('AST error:', error);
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
      };
    }

    return {
      currentLine: currentStep.line_number,
      variables: currentStep.locals || {},
      globals: currentStep.globals || {},
      callStack: currentStep.call_stack || [],
      isComplete: this.isComplete,
      explanation: currentStep.code_line || '',
      consoleOutput: this.consoleOutput || [],
      stepNumber: currentStep.step_number,
      functionName: currentStep.function_name,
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

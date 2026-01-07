import { useState, useEffect } from 'react';
import { CppExecutor, checkBackendHealth } from './utils/cppExecutor';
import { codeExamples, getExampleList } from './examples/codeSnippets';
import CodeEditor from './components/CodeEditor';
import VariableViewer from './components/VariableViewer';
import Controls from './components/Controls';
import './App.css';

function App() {
  const [code, setCode] = useState(codeExamples.hello_world.code);
  const [executor, setExecutor] = useState(null);
  const [executionState, setExecutionState] = useState({
    currentLine: 0,
    variables: {},
    callStack: [],
    isComplete: false,
    explanation: '',
    consoleOutput: [],
    compilationOutput: '',
  });
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [totalSteps, setTotalSteps] = useState(0);
  const [backendConnected, setBackendConnected] = useState(false);
  const [selectedExample, setSelectedExample] = useState('hello_world');
  const [executionMode, setExecutionMode] = useState('cling'); // 'cling' or 'gdb'
  const [error, setError] = useState(null);

  const examples = getExampleList();

  // Check backend health on mount
  useEffect(() => {
    const checkHealth = async () => {
      const healthy = await checkBackendHealth();
      setBackendConnected(healthy);
      if (!healthy) {
        setError('Backend not connected. Make sure Flask server is running on port 53577.');
      }
    };
    checkHealth();
  }, []);

  // Execute code and get all steps
  const handleExecute = async () => {
    try {
      setError(null);
      const newExecutor = new CppExecutor(code, executionMode);
      const result = await newExecutor.execute();

      setExecutor(newExecutor);
      setTotalSteps(result.total_steps);
      setCurrentStepIndex(-1);
      setExecutionState({
        currentLine: 0,
        variables: {},
        callStack: [],
        isComplete: false,
        explanation: '',
        consoleOutput: result.console_output,
        compilationOutput: result.compilation_output || '',
      });

    } catch (err) {
      setError(err.message);
      console.error('Execution error:', err);
    }
  };

  // Step forward
  const handleNext = () => {
    if (!executor || currentStepIndex >= totalSteps - 1) return;

    const newIndex = currentStepIndex + 1;
    executor.currentStep = newIndex;
    setCurrentStepIndex(newIndex);
    setExecutionState(executor.getState());
  };

  // Step backward
  const handlePrevious = () => {
    if (!executor || currentStepIndex < 0) return;

    const newIndex = currentStepIndex - 1;
    executor.currentStep = newIndex;
    setCurrentStepIndex(newIndex);

    if (newIndex < 0) {
      setExecutionState({
        currentLine: 0,
        variables: {},
        callStack: [],
        isComplete: false,
        explanation: '',
        consoleOutput: executor.consoleOutput,
        compilationOutput: executor.compilationOutput,
      });
    } else {
      setExecutionState(executor.getState());
    }
  };

  // Reset execution
  const handleReset = () => {
    if (executor) {
      executor.reset();
    }
    setCurrentStepIndex(-1);
    setTotalSteps(0);
    setExecutionState({
      currentLine: 0,
      variables: {},
      callStack: [],
      isComplete: false,
      explanation: '',
      consoleOutput: [],
      compilationOutput: '',
    });
  };

  // Load example
  const handleExampleChange = (exampleKey) => {
    setSelectedExample(exampleKey);
    setCode(codeExamples[exampleKey].code);
    handleReset();
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>⚙️ C++ Visualizer</h1>
        <div className="header-status">
          <span className={`status-indicator ${backendConnected ? 'connected' : 'disconnected'}`}>
            {backendConnected ? '● Connected' : '○ Disconnected'}
          </span>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="main-container">
        <div className="left-panel">
          <div className="example-selector">
            <label>Examples: </label>
            <select value={selectedExample} onChange={(e) => handleExampleChange(e.target.value)}>
              {examples.map((ex) => (
                <option key={ex.key} value={ex.key}>
                  {ex.name}
                </option>
              ))}
            </select>

            <label style={{ marginLeft: '16px' }}>Mode: </label>
            <select value={executionMode} onChange={(e) => setExecutionMode(e.target.value)}>
              <option value="cling">Cling (Interpreter)</option>
              <option value="gdb">GDB (Debugger)</option>
            </select>
          </div>

          <CodeEditor
            code={code}
            onChange={setCode}
            currentLine={executionState.currentLine}
          />

          <Controls
            onExecute={handleExecute}
            onNext={handleNext}
            onPrevious={handlePrevious}
            onReset={handleReset}
            currentStep={currentStepIndex + 1}
            totalSteps={totalSteps}
            canStepForward={currentStepIndex < totalSteps - 1}
            canStepBackward={currentStepIndex >= 0}
          />
        </div>

        <div className="right-panel">
          <VariableViewer
            variables={executionState.variables}
            globals={{}}
            callStack={executionState.callStack}
          />

          {executionState.compilationOutput && (
            <div className="console-output">
              <h3>Compilation Output</h3>
              <pre>{executionState.compilationOutput}</pre>
            </div>
          )}

          {executionState.consoleOutput.length > 0 && (
            <div className="console-output">
              <h3>Console Output</h3>
              <pre>
                {executionState.consoleOutput.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </pre>
            </div>
          )}

          {executionState.explanation && (
            <div className="explanation">
              <h3>Current Line</h3>
              <code>{executionState.explanation}</code>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;

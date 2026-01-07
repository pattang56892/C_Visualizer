import './Controls.css';

function Controls({
  onExecute,
  onNext,
  onPrevious,
  onReset,
  currentStep,
  totalSteps,
  canStepForward,
  canStepBackward,
}) {
  return (
    <div className="controls">
      <button className="btn btn-primary" onClick={onExecute}>
        ▶️ Execute
      </button>

      <div className="step-controls">
        <button
          className="btn btn-secondary"
          onClick={onPrevious}
          disabled={!canStepBackward}
        >
          ⏮️ Previous
        </button>

        <div className="step-indicator">
          <span className="step-current">{currentStep}</span>
          <span className="step-separator">/</span>
          <span className="step-total">{totalSteps}</span>
        </div>

        <button
          className="btn btn-secondary"
          onClick={onNext}
          disabled={!canStepForward}
        >
          Next ⏭️
        </button>
      </div>

      <button className="btn btn-warning" onClick={onReset}>
        🔄 Reset
      </button>
    </div>
  );
}

export default Controls;

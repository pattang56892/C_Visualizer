import './VariableViewer.css';

function VariableViewer({ variables, globals, callStack }) {
  const renderValue = (value) => {
    if (value === null) return 'None';
    if (value === undefined) return 'undefined';
    if (typeof value === 'string') return `"${value}"`;
    if (typeof value === 'object') {
      try {
        return JSON.stringify(value, null, 2);
      } catch {
        return String(value);
      }
    }
    return String(value);
  };

  const renderVariables = (vars, title) => {
    const entries = Object.entries(vars || {});

    if (entries.length === 0) {
      return (
        <div className="variable-section">
          <h3>{title}</h3>
          <div className="empty-state">No variables</div>
        </div>
      );
    }

    return (
      <div className="variable-section">
        <h3>{title}</h3>
        <div className="variable-list">
          {entries.map(([name, value]) => (
            <div key={name} className="variable-item">
              <span className="variable-name">{name}</span>
              <span className="variable-separator">:</span>
              <span className="variable-value">{renderValue(value)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="variable-viewer">
      {/* Call Stack */}
      <div className="variable-section">
        <h3>Call Stack</h3>
        {callStack && callStack.length > 0 ? (
          <div className="call-stack">
            {callStack.map((frame, index) => (
              <div key={index} className="stack-frame">
                <span className="frame-name">{frame.function}</span>
                <span className="frame-line">Line {frame.line}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">No active frames</div>
        )}
      </div>

      {/* Local Variables */}
      {renderVariables(variables, 'Local Variables')}

      {/* Global Variables */}
      {renderVariables(globals, 'Global Variables')}
    </div>
  );
}

export default VariableViewer;

import { useEffect, useRef } from 'react';
import './CodeEditor.css';

function CodeEditor({ code, onChange, currentLine }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [code]);

  const lines = code.split('\n');

  return (
    <div className="code-editor">
      <div className="code-display">
        <div className="line-numbers">
          {lines.map((_, index) => (
            <div
              key={index}
              className={`line-number ${
                currentLine === index + 1 ? 'active-line' : ''
              }`}
            >
              {index + 1}
            </div>
          ))}
        </div>
        <textarea
          ref={textareaRef}
          className="code-textarea"
          value={code}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          placeholder="Enter Python code here..."
        />
      </div>
    </div>
  );
}

export default CodeEditor;

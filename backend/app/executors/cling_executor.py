"""
Cling Executor - Interactive C++ interpreter execution
Uses Cling (LLVM-based C++ interpreter) for step-by-step execution
"""

import subprocess
import os
import json
import re
from typing import Dict, List, Any

class ClingExecutor:
    def __init__(self, code: str):
        self.code = code
        self.steps = []
        self.console_output = []
        self.is_complete = False
        self.cling_path = os.getenv('CLING_PATH', '/cling/bin/cling')

    def execute(self) -> Dict[str, Any]:
        """
        Execute C++ code using Cling interpreter
        Returns execution steps and output
        """
        try:
            # Prepare code for Cling execution
            prepared_code = self._prepare_code()

            # Execute with Cling
            result = self._run_cling(prepared_code)

            # Parse output
            self._parse_output(result)

            self.is_complete = True

            return {
                'success': True,
                'steps': self.steps,
                'console_output': self.console_output,
                'is_complete': self.is_complete,
                'total_steps': len(self.steps),
                'execution_mode': 'cling'
            }

        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'error_type': type(e).__name__,
                'steps': self.steps,
                'console_output': self.console_output
            }

    def _prepare_code(self) -> str:
        """Prepare code for Cling execution"""
        # Add instrumentation for step tracking
        lines = self.code.split('\n')
        instrumented = []

        for i, line in enumerate(lines, 1):
            stripped = line.strip()
            if stripped and not stripped.startswith('//') and not stripped.startswith('#'):
                # Add tracking before each statement
                instrumented.append(f'{{ std::cout << "__STEP:{i}__" << std::endl; }}')
            instrumented.append(line)

        return '\n'.join(instrumented)

    def _run_cling(self, code: str) -> str:
        """Run code through Cling interpreter"""
        try:
            # Create temporary file for code
            temp_file = '/tmp/cling_code.cpp'
            with open(temp_file, 'w') as f:
                f.write(code)

            # Execute with Cling
            process = subprocess.Popen(
                [self.cling_path, '-'],
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                timeout=int(os.getenv('EXECUTION_TIMEOUT', 10))
            )

            stdout, stderr = process.communicate(input=code)

            return stdout + stderr

        except subprocess.TimeoutExpired:
            raise Exception('Execution timeout - code took too long to run')
        except FileNotFoundError:
            raise Exception(f'Cling not found at {self.cling_path}')
        except Exception as e:
            raise Exception(f'Cling execution failed: {str(e)}')

    def _parse_output(self, output: str):
        """Parse Cling output into steps"""
        lines = output.split('\n')
        current_step = 1

        for line in lines:
            # Check for step markers
            step_match = re.match(r'__STEP:(\d+)__', line.strip())
            if step_match:
                step_num = int(step_match.group(1))
                self.steps.append({
                    'step_number': current_step,
                    'line_number': step_num,
                    'code_line': self._get_line_code(step_num),
                    'variables': {},  # Cling doesn't expose variables easily
                    'output': ''
                })
                current_step += 1
            else:
                # Collect console output
                if line.strip() and not line.startswith('cling'):
                    self.console_output.append(line)

    def _get_line_code(self, line_num: int) -> str:
        """Get code at specific line number"""
        lines = self.code.split('\n')
        if 0 < line_num <= len(lines):
            return lines[line_num - 1]
        return ''

    def get_compilation_info(self) -> Dict[str, Any]:
        """Get compilation information (for educational purposes)"""
        return {
            'compiler': 'Clang (via Cling)',
            'version': 'LLVM 13+',
            'standard': 'C++17',
            'optimization': 'O0 (debug)',
            'mode': 'JIT compilation'
        }

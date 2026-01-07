"""
GDB Executor - Real C++ debugging execution
Uses GDB (GNU Debugger) with Python API for step-by-step execution
"""

import subprocess
import os
import json
import tempfile
import shutil
from typing import Dict, List, Any

class GDBExecutor:
    def __init__(self, code: str):
        self.code = code
        self.steps = []
        self.console_output = []
        self.assembly_code = ""
        self.memory_layout = {}
        self.is_complete = False
        self.gdb_path = os.getenv('GDB_PATH', '/usr/bin/gdb')
        self.temp_dir = None
        self.executable_path = None

    def execute(self) -> Dict[str, Any]:
        """
        Execute C++ code using GDB debugger
        Returns execution steps with variable inspection
        """
        try:
            # Step 1: Compile code
            compilation_result = self._compile_code()
            if not compilation_result['success']:
                return compilation_result

            # Step 2: Run with GDB
            gdb_result = self._run_with_gdb()

            self.is_complete = True

            return {
                'success': True,
                'steps': self.steps,
                'console_output': self.console_output,
                'compilation_output': compilation_result['output'],
                'assembly_code': self.assembly_code,
                'memory_layout': self.memory_layout,
                'is_complete': self.is_complete,
                'total_steps': len(self.steps),
                'execution_mode': 'gdb'
            }

        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'error_type': type(e).__name__,
                'steps': self.steps,
                'console_output': self.console_output
            }
        finally:
            self._cleanup()

    def _compile_code(self) -> Dict[str, Any]:
        """Compile C++ code with debugging symbols"""
        try:
            # Create temporary directory
            self.temp_dir = tempfile.mkdtemp()
            source_file = os.path.join(self.temp_dir, 'program.cpp')
            self.executable_path = os.path.join(self.temp_dir, 'program')

            # Write source code
            with open(source_file, 'w') as f:
                f.write(self.code)

            # Compile with g++ (with debug symbols -g)
            compile_process = subprocess.run(
                ['g++', '-g', '-O0', '-std=c++17', source_file, '-o', self.executable_path],
                capture_output=True,
                text=True,
                timeout=30
            )

            if compile_process.returncode != 0:
                return {
                    'success': False,
                    'error': 'Compilation failed',
                    'compilation_output': compile_process.stderr,
                    'steps': [],
                    'console_output': []
                }

            return {
                'success': True,
                'output': compile_process.stdout or 'Compilation successful'
            }

        except subprocess.TimeoutExpired:
            return {
                'success': False,
                'error': 'Compilation timeout',
                'compilation_output': 'Compilation took too long',
                'steps': [],
                'console_output': []
            }
        except Exception as e:
            return {
                'success': False,
                'error': f'Compilation error: {str(e)}',
                'compilation_output': str(e),
                'steps': [],
                'console_output': []
            }

    def _run_with_gdb(self) -> Dict[str, Any]:
        """Run compiled program with GDB"""
        try:
            # Create GDB command script
            gdb_commands = self._generate_gdb_commands()
            script_path = os.path.join(self.temp_dir, 'gdb_commands.txt')

            with open(script_path, 'w') as f:
                f.write(gdb_commands)

            # Run GDB in batch mode
            gdb_process = subprocess.run(
                [self.gdb_path, '--batch', '-x', script_path, self.executable_path],
                capture_output=True,
                text=True,
                timeout=int(os.getenv('EXECUTION_TIMEOUT', 10))
            )

            # Parse GDB output
            self._parse_gdb_output(gdb_process.stdout)

            return {
                'success': True,
                'output': gdb_process.stdout
            }

        except subprocess.TimeoutExpired:
            raise Exception('GDB execution timeout')
        except Exception as e:
            raise Exception(f'GDB execution failed: {str(e)}')

    def _generate_gdb_commands(self) -> str:
        """Generate GDB command script for stepping through code"""
        commands = [
            'set pagination off',
            'set print pretty on',
            'break main',
            'run',
            'backtrace',
        ]

        # Add step commands (step through ~100 instructions max)
        for i in range(100):
            commands.extend([
                f'echo __STEP_{i}__\\n',
                'info locals',
                'list',
                'step',
                'if $_exitcode != 0',
                '  quit',
                'end',
            ])

        commands.append('quit')
        return '\n'.join(commands)

    def _parse_gdb_output(self, output: str):
        """Parse GDB output into execution steps"""
        lines = output.split('\n')
        current_step = {}
        step_number = 0

        for line in lines:
            line = line.strip()

            # Detect step markers
            if line.startswith('__STEP_'):
                if current_step:
                    self.steps.append(current_step)
                step_number += 1
                current_step = {
                    'step_number': step_number,
                    'line_number': 0,
                    'code_line': '',
                    'variables': {},
                    'output': ''
                }

            # Parse line number from list output
            elif line and line[0].isdigit():
                parts = line.split(None, 1)
                if len(parts) >= 2:
                    try:
                        current_step['line_number'] = int(parts[0])
                        current_step['code_line'] = parts[1]
                    except ValueError:
                        pass

            # Parse local variables
            elif '=' in line and not line.startswith('Breakpoint'):
                parts = line.split('=', 1)
                if len(parts) == 2:
                    var_name = parts[0].strip()
                    var_value = parts[1].strip()
                    current_step['variables'][var_name] = var_value

            # Collect console output
            elif line and not line.startswith('(gdb)') and not line.startswith('Breakpoint'):
                self.console_output.append(line)

        # Add last step
        if current_step and current_step.get('line_number'):
            self.steps.append(current_step)

    def _get_assembly_code(self) -> str:
        """Get assembly code disassembly"""
        try:
            gdb_process = subprocess.run(
                [self.gdb_path, '--batch', '-ex', 'file ' + self.executable_path, '-ex', 'disassemble main'],
                capture_output=True,
                text=True,
                timeout=5
            )
            return gdb_process.stdout
        except:
            return "Assembly code unavailable"

    def _cleanup(self):
        """Clean up temporary files"""
        if self.temp_dir and os.path.exists(self.temp_dir):
            try:
                shutil.rmtree(self.temp_dir)
            except:
                pass

    def get_compilation_info(self) -> Dict[str, Any]:
        """Get compilation information"""
        return {
            'compiler': 'g++ (GCC)',
            'version': 'GCC 11+',
            'standard': 'C++17',
            'optimization': 'O0 (debug)',
            'mode': 'Native compilation',
            'debug_symbols': 'DWARF'
        }

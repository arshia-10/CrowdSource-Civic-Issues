import re
import os
from pathlib import Path

def fix_imports_in_file(file_path):
    """Remove version numbers from import statements"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Pattern to match imports with version numbers like @1.2.3
        pattern = r'(["\'])([^"\']+)@\d+\.\d+\.\d+([^"\']*)(["\'])'
        replacement = r'\1\2\3\4'
        
        new_content = re.sub(pattern, replacement, content)
        
        if content != new_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(new_content)
            return True
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
    return False

def main():
    src_dir = Path("CrowdSource-Civic-Issue-Reporting/src")
    
    fixed_count = 0
    for file_path in src_dir.rglob("*.tsx"):
        if fix_imports_in_file(file_path):
            fixed_count += 1
            print(f"Fixed: {file_path}")
    
    for file_path in src_dir.rglob("*.ts"):
        if fix_imports_in_file(file_path):
            fixed_count += 1
            print(f"Fixed: {file_path}")
    
    print(f"Total files fixed: {fixed_count}")

if __name__ == "__main__":
    main()









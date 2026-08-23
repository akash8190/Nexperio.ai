import os
import sys
import json
from pathlib import Path

def get_claude_config_path():
    appdata = os.environ.get('APPDATA')
    if not appdata:
        print("APPDATA environment variable not found. Are you on Windows?")
        sys.exit(1)
    
    return Path(appdata) / "Claude" / "claude_desktop_config.json"

def install_connector():
    config_path = get_claude_config_path()
    
    # Ensure directory exists
    config_path.parent.mkdir(parents=True, exist_ok=True)
    
    # Load existing config or create new one
    if config_path.exists():
        try:
            with open(config_path, 'r', encoding='utf-8') as f:
                config = json.load(f)
        except Exception as e:
            print(f"Error reading {config_path}: {e}")
            sys.exit(1)
    else:
        config = {}
        
    if "mcpServers" not in config:
        config["mcpServers"] = {}
        
    # Define the Xperio AI server configuration
    # Assuming server.py is in the same directory as this script
    server_script_path = str(Path(__file__).parent.resolve() / "server.py")
    python_executable = sys.executable
    
    config["mcpServers"]["xperio-ai"] = {
        "command": python_executable,
        "args": [server_script_path]
    }
    
    # Write config back
    try:
        with open(config_path, 'w', encoding='utf-8') as f:
            json.dump(config, f, indent=2)
        print(f"Successfully configured Claude Desktop to use Xperio AI at:\n{config_path}")
        print("Please restart Claude Desktop for the changes to take effect.")
    except Exception as e:
        print(f"Error writing to {config_path}: {e}")
        sys.exit(1)

if __name__ == "__main__":
    install_connector()

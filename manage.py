import sys
import os
import subprocess
import argparse

def run_command(command, cwd=None):
    try:
        subprocess.run(command, shell=True, check=True, cwd=cwd)
    except subprocess.CalledProcessError as e:
        print(f"Error running command: {e}")
        sys.exit(1)

def main():
    parser = argparse.ArgumentParser(description="LLM Eval Management Script")
    parser.add_argument("command", choices=["eval", "dashboard", "all", "clear"], help="Command to run")
    
    args = parser.parse_args()

    if args.command == "eval":
        print("🚀 Running Evaluation Engine...")
        run_command("python prompt-eval/eval_engine.py")

    elif args.command == "dashboard":
        print("▦ Starting Dashboard...")
        print("Ensure you have run 'npm install' inside 'eval-dashboard' first.")
        run_command("npm run dev", cwd="eval-dashboard")

    elif args.command == "all":
        print("🔄 Running full pipeline (Evaluation -> Dashboard)...")
        run_command("python prompt-eval/eval_engine.py")
        print("\n✅ Evaluation complete. Launching dashboard...")
        run_command("npm run dev", cwd="eval-dashboard")

    elif args.command == "clear":
        print("🧹 Clearing all evaluation results...")
        import shutil
        results_dir = "results"
        dashboard_json = "eval-dashboard/public/results.json"
        
        if os.path.exists(results_dir):
            shutil.rmtree(results_dir)
            print(f"🗑️ Deleted {results_dir}/ directory.")
        
        if os.path.exists(dashboard_json):
            os.remove(dashboard_json)
            print(f"🗑️ Deleted {dashboard_json}.")
        
        print("✨ Results cleared.")

if __name__ == "__main__":
    main()

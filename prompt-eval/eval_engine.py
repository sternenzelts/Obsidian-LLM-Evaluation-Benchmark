import json
import os
from datetime import datetime
from tasks import TASKS
from strategies import zero_shot, few_shot, chain_of_thought, react
from api_client import call_gemini
from metrics import compute_all_metrics

STRATEGIES = {
    "zero_shot": zero_shot,
    "few_shot": few_shot,
    "chain_of_thought": chain_of_thought,
    "react": react,
}

# Pricing for Gemini 3.1 Flash-Lite (per 1K tokens)
COST_PER_1K = {
    "input": 0.00025,   # $0.25 per 1M tokens
    "output": 0.0015,   # $1.50 per 1M tokens
}

def estimate_cost(input_tokens: int, output_tokens: int) -> float:
    return round(
        (input_tokens / 1000) * COST_PER_1K["input"]
        + (output_tokens / 1000) * COST_PER_1K["output"],
        8,
    )

def run_evaluation() -> dict:
    if not os.environ.get("GOOGLE_API_KEY"):
        print("\n❌ Error: GOOGLE_API_KEY environment variable not set.")
        print("Please set it with: set GOOGLE_API_KEY=sk-...")
        return {}

    results = {
        "metadata": {
            "timestamp": datetime.utcnow().isoformat(),
            "tasks": list(TASKS.keys()),
            "strategies": list(STRATEGIES.keys()),
            "model": "gemini-3.1-flash-lite-preview"
        },
        "evaluations": {},
    }

    total_cost = 0.0

    for task_name, task in TASKS.items():
        print(f"\n{'='*50}\nTask: {task_name}\n{'='*50}")
        results["evaluations"][task_name] = {}

        for strategy_name, strategy_fn in STRATEGIES.items():
            print(f"  Running strategy: {strategy_name} ...", end=" ", flush=True)

            try:
                prompt = strategy_fn(task)
                api_result = call_gemini(prompt, model_name=results["metadata"]["model"])

                metrics = compute_all_metrics(
                    hypothesis=api_result["output"],
                    reference=task["reference"],
                    task_description=task["description"],
                )

                cost = estimate_cost(api_result["input_tokens"], api_result["output_tokens"])
                total_cost += cost

                results["evaluations"][task_name][strategy_name] = {
                    "prompt": prompt,
                    "output": api_result["output"],
                    "tokens": {
                        "input": api_result["input_tokens"],
                        "output": api_result["output_tokens"],
                        "total": api_result["input_tokens"] + api_result["output_tokens"],
                    },
                    "latency_ms": api_result["latency_ms"],
                    "cost_usd": cost,
                    "metrics": metrics,
                }

                print(f"✓  BLEU={metrics['bleu']:.3f}  SBERT={metrics['sbert_similarity']:.3f}  composite={metrics['rubric']['composite']:.2f}")

            except Exception as e:
                print(f"FAILED: {e}")

    os.makedirs("results", exist_ok=True)
    ts = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    path = f"results/eval_{ts}.json"
    with open(path, "w") as f:
        json.dump(results, f, indent=2)

    print(f"\n✅ Results saved → {path}")
    
    # Also save to dashboard's public folder for automated visualization
    dashboard_path = "eval-dashboard/public/results.json"
    try:
        os.makedirs(os.path.dirname(dashboard_path), exist_ok=True)
        with open(dashboard_path, "w") as f:
            json.dump(results, f, indent=2)
        print(f"📊 Dashboard data updated → {dashboard_path}")
    except Exception as e:
        print(f"⚠️ Warning: Could not update dashboard data: {e}")

    print(f"💸 Estimated Total Cost: ${total_cost:.6f}")
    return results


if __name__ == "__main__":
    run_evaluation()

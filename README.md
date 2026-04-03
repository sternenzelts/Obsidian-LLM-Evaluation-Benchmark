# Obsidian LLM Evaluation Benchmark

A professional, end-to-end evaluation framework for Large Language Models — with an interactive dashboard for comparing model performance across tasks, strategies, and cost metrics.

![Evaluation Report](screenshots/Screenshot%202026-04-03%20191604.png)

---

## What It Does

This framework lets you benchmark LLMs across a range of evaluation tasks (summarization, QA, sentiment analysis, and more) using multiple prompting strategies — zero-shot, few-shot, chain-of-thought, and ReAct. Results are written to structured output files and surfaced through a live React dashboard with charts, radar maps, and cost breakdowns.

It was built to answer practical questions like:
- Which model performs best on my task type?
- How much does accuracy improve with few-shot vs. zero-shot prompting?
- What's the latency/cost tradeoff across providers?

---

## Features

- **Multiple evaluation strategies** — zero-shot, few-shot, chain-of-thought, and ReAct, all configurable
- **Automated metrics** — accuracy, BLEU, SBERT similarity, latency, token usage, and estimated cost
- **Interactive dashboard** — built with React, Vite, and TypeScript; includes radar charts, comparison tables, and task-level drill-downs
- **Single CLI entrypoint** — `manage.py` handles evaluation, dashboard launch, and result management
- **Modular design** — add new tasks, metrics, or models without touching the core engine

---

## Project Structure

```
.
├── manage.py              # Main CLI — run evals, launch dashboard, clear results
├── api.env                # API keys and provider config (not committed)
├── prompt-eval/           # Python evaluation backend
│   ├── eval_engine.py     # Orchestrates the evaluation pipeline
│   ├── api_client.py      # LLM provider communication
│   ├── metrics.py         # Metric calculation (BLEU, SBERT, latency, cost)
│   └── tasks.py           # Task definitions and prompt templates
├── eval-dashboard/        # React/Vite/TypeScript visualization frontend
│   └── src/               # Components, charts, and data handling
├── results/               # JSON outputs from evaluation runs
└── screenshots/           # Dashboard screenshots
```

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- A Google API key (for Gemini; other providers can be added in `api_client.py`)

### Setup

**1. Clone the repo**
```bash
git clone https://github.com/sternenzelts/Obsidian-LLM-Evaluation-Benchmark.git
cd Obsidian-LLM-Evaluation-Benchmark
```

**2. Configure your API key**

Create `api.env` in the root directory:
```env
GOOGLE_API_KEY=your_key_here
```

**3. Install frontend dependencies**
```bash
cd eval-dashboard
npm install
cd ..
```

---

## Usage

All commands go through `manage.py`:

| Command | What it does |
|---|---|
| `python manage.py eval` | Run evaluations and write results to `results/` |
| `python manage.py dashboard` | Launch the React dashboard (serves existing results) |
| `python manage.py all` | Run evaluations, then launch the dashboard |
| `python manage.py clear` | Delete all results in `results/` |

**Typical workflow:**
```bash
python manage.py all
```

Then open the dashboard URL printed in your terminal to explore results.

---

## Dashboard

The dashboard gives you multiple views into your evaluation results:

**Performance Summary** — top performers ranked by accuracy, latency, and cost efficiency across all tasks.
![Performance Summary](screenshots/Screenshot%202026-04-03%20191604.png)

**Strategy Comparison** — side-by-side breakdown of zero-shot, few-shot, chain-of-thought, and ReAct results.
![Strategy Analysis](screenshots/Screenshot%202026-04-03%20191703.png)

**Metrics & Charts** — interactive radar maps and bar charts for BLEU, SBERT similarity, and latency.
![Comparison Charts](screenshots/Screenshot%202026-04-03%20191619.png)

**Cost & Token Tracking** — granular breakdown of token consumption and estimated API spend per run.
![Token Analysis](screenshots/Screenshot%202026-04-03%20191646.png)

**Task-Level Insights** — drill into individual tasks (summarization, QA, sentiment) to see where models succeed or struggle.
![Task Insights](screenshots/Screenshot%202026-04-03%20191716.png)

---

## Changing the AI Model

The model is configured in `api.env`. Add or update the model name alongside your API key:

```env
GOOGLE_API_KEY=your_key_here
GEMINI_MODEL=gemini-1.5-pro
```

To switch to a different Gemini model (e.g. `gemini-1.5-flash` for faster/cheaper runs), just update `GEMINI_MODEL`.

To add a completely different provider (OpenAI, Anthropic, Ollama, etc.), open `prompt-eval/api_client.py` and add a new client class following the same interface as the existing Gemini client. Then reference your new provider in your task config or as a CLI argument.

> **Tip:** Run `python manage.py eval` after changing the model to generate a fresh set of results, then compare them against previous runs in the dashboard.

---

## Customization

**Adding a new task**
Edit `prompt-eval/tasks.py` and define a new task with a name, prompt template, and expected output format.

**Adding a new metric**
Edit `prompt-eval/metrics.py` and register your metric function. It will be picked up automatically by the engine.

**Adding a new model/provider**
Edit `prompt-eval/api_client.py` to add a new provider or model endpoint, then reference it in your task config.

**Modifying the dashboard**
React components live in `eval-dashboard/src/components/`. The dashboard reads from the `results/` directory at startup.

---

## Contributing

Pull requests are welcome. If you're adding a new task or metric, please include a brief description in the PR of what it measures and why it's useful.

---

## License

MIT — free to use, modify, and distribute for personal and commercial projects.
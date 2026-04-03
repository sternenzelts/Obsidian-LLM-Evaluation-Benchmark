# 🚀 LLM Evaluation Framework & Dashboard

A professional, end-to-end evaluation system for Large Language Models (LLMs). This framework allows you to run complex evaluation tasks, compute performance metrics, and visualize results through a modern, interactive dashboard.

![Evaluation Report](screenshots/Screenshot%202026-04-03%20191604.png)

---

## ✨ Features

- **Robust Evaluation Engine**: Run multiple evaluation strategies (zero-shot, few-shot) across diverse tasks.
- **Automated Metrics**: Calculate accuracy, latency, and custom performance indicators automatically.
- **Interactive Dashboard**: A sleek, Vite-powered React dashboard to analyze results, compare models, and track performance.
- **Unified CLI**: Simple `manage.py` script to control the entire pipeline from evaluation to visualization.
- **Modular Architecture**: Easily add new tasks, metrics, or evaluation strategies.

---

## 🛠️ Project Structure

```text
.
├── manage.py              # Main entry point for the framework
├── api.env                # API configuration (Google API Key, etc.)
├── prompt-eval/           # Core evaluation backend (Python)
│   ├── eval_engine.py     # Main engine orchestration
│   ├── api_client.py      # LLM API communication
│   ├── metrics.py         # Performance metric calculations
│   └── tasks.py           # Evaluation task definitions
├── eval-dashboard/        # Modern visualization dashboard (React/Vite/TS)
│   └── src/               # UI components and data handling
├── results/               # Directory where evaluation outputs are stored
└── screenshots/           # Project visual assets
```

---

## 🚀 Getting Started

### 1. Prerequisites

- **Python 3.10+**
- **Node.js 18+**
- **Google API Key** (for Gemini support)

### 2. Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd "LLM Eval"
   ```

2. **Backend Configuration**:
   Create or update `api.env` in the root directory:
   ```env
   GOOGLE_API_KEY=your_actual_key_here
   ```

3. **Frontend Setup**:
   ```bash
   cd eval-dashboard
   npm install
   cd ..
   ```

---

## 🏗️ Usage

Use the `manage.py` script to run the framework:

### Run Evaluation Only
```bash
python manage.py eval
```

### Launch Dashboard Only
```bash
python manage.py dashboard
```

### Full Pipeline (Eval + Dashboard)
```bash
python manage.py all
```

### Clear Results
```bash
python manage.py clear
```

---

## 📊 Dashboard Visuals

The dashboard provides deep insights into your models' performance:

### 📊 Performance Summary
Comprehensive report showing top performers, cost efficiency, and accuracy leaders across all tasks.
![Performance Summary](screenshots/Screenshot%202026-04-03%20191604.png)

### 🧩 Strategy Comparison
Side-by-side comparison of Zero-Shot, Few-Shot, Chain-of-Thought, and ReAct strategies.
![Strategy Analysis](screenshots/Screenshot%202026-04-03%20191703.png)

### 📈 Metrics & Visualization
Interactive charts and radar maps for BLEU, SBERT, and Latency.
![Comparison Charts](screenshots/Screenshot%202026-04-03%20191619.png)

### 💰 Cost & Token Tracking
Granular breakdown of token usage and estimated API expenditure.
![Token Analysis](screenshots/Screenshot%202026-04-03%20191646.png)

### 🎯 Task-Level Insights
Deep dive into specific tasks like Summarization, QA, and Sentiment Analysis.
![Task Insights](screenshots/Screenshot%202026-04-03%20191716.png)

### 🖥️ Modern UI/UX
A dark-mode, responsive interface built with performance and clarity in mind.
![Main UI Context](screenshots/Screenshot%202026-04-03%20113128.png)

---

## ⚙️ Customization

- **Add New Tasks**: Modify `prompt-eval/tasks.py`.
- **Change Metrics**: Update `prompt-eval/metrics.py`.
- **Update UI**: Components are located in `eval-dashboard/src/components/`.

---

## 🛡️ License

MIT License. Free to use and modify for personal and commercial projects.

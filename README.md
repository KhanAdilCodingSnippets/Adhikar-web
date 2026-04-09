# ⚖️ Adhikar Web
**The Digital Legal Counsel for 1.4 Billion Citizens.**

Built by **Team 3bits** (Adil Khan, Bushra Mansuri, Krish Panchal) for the 2026 Techathon.

## 🚀 Features
* **Hybrid RAG Engine:** Grounded exclusively in verified Indian Statutes (BNS, BNSS, IPC).
* **Forensic PDF Analysis:** Detects predatory clauses in rental and employment contracts.
* **Stateful Memory:** Context-aware legal consultation.
* **Proactive Drafting:** Automatically generates FIRs and legal notices.
* **Multilingual:** Native support for English, Hindi, Gujarati, and Marathi.

## 🛠️ Tech Stack
* **Backend:** FastAPI, Python
* **AI & Search:** Gemini Pro, ChromaDB, HuggingFace (`all-MiniLM-L6-v2`)
* **Frontend:** Vanilla JS, Tailwind CSS, Lucide Icons

## ⚙️ How to Run Locally
1. Clone the repository.
2. Create a virtual environment: `python3 -m venv venv` and activate it.
3. Install requirements: `pip install -r requirements.txt`
4. Add your Gemini API key to a `.env` file: `GEMINI_API_KEY="your_key_here"`
5. Run the server: `uvicorn backend.main:app --reload`
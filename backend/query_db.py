from langchain_community.vectorstores import Chroma
from langchain_huggingface import HuggingFaceEmbeddings

# 1. Setup paths
db_directory = "chroma_db"

# 2. Re-initialize the same embedding model we used to build the database
print("Waking up the embedding model...")
embedding_model = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

# 3. Load the existing database
print("Connecting to the Adhikar Database...\n")
vector_db = Chroma(persist_directory=db_directory, embedding_function=embedding_model)

# 4. Define our test question
user_question = "What is the punishment for committing theft?"
print(f"USER QUESTION: '{user_question}'\n")

# 5. Search the database for the top 3 most relevant laws
print("Searching for relevant BNS laws...\n")
results = vector_db.similarity_search(user_question, k=3)

# 6. Print the results
print("--- TOP 3 RELEVANT LAWS FOUND ---")
for i, doc in enumerate(results):
    print(f"\nResult {i+1}:")
    print(doc.page_content)
    print("-" * 50)
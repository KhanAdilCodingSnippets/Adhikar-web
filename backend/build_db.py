import pandas as pd
from langchain_core.documents import Document
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
import os

# 1. Setup paths
data_path = "data/bns_sections.csv"
db_directory = "chroma_db"

print("Loading data...")
# 2. Read the CSV (handling the weird column name we found!)
df = pd.read_csv(data_path)

# 3. Format the data into clean text documents
documents = []
for index, row in df.iterrows():
    # Combine the chapter, section name, and description into one readable paragraph
    chapter = row['Chapter_name']
    section_num = row['Section']
    section_name = row['Section _name'] # Using the exact column name with the space
    description = row['Description']
    
    # This is what the AI will actually read
    content = f"Bharatiya Nyaya Sanhita (BNS) - Chapter: {chapter}\nSection {section_num}: {section_name}\nLaw Description: {description}"
    
    # Create a Langchain Document
    doc = Document(page_content=content, metadata={"source": "BNS", "section": section_num})
    documents.append(doc)

print(f"Created {len(documents)} document chunks.")

# 4. Initialize the Embedding Model (Converts text to numbers)
# We are using a free, lightweight model from HuggingFace
print("Downloading/Loading Embedding Model (this takes a moment the first time)...")
embedding_model = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

# 5. Create and save the Vector Database
print("Building Chroma Vector Database...")
vector_db = Chroma.from_documents(
    documents=documents,
    embedding=embedding_model,
    persist_directory=db_directory
)

print(f"Success! Vector database saved to the '{db_directory}' folder.")
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_core.prompts import PromptTemplate
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage # <-- NEW IMPORTS
from gemini_engine import get_gemini_model
from pypdf import PdfReader
import io

app = FastAPI(title="Adhikar Backend API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Loading Adhikar's Legal Memory...")
embedding_model = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
vector_db = Chroma(persist_directory="chroma_db", embedding_function=embedding_model)

# --- UPDATED DATA STRUCTURE TO ACCEPT HISTORY ---
class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    question: str
    language: str = "English"
    history: list[ChatMessage] = [] # <-- NOW IT ACCEPTS PAST MESSAGES

# --- DOCUMENT PROMPT REMAINS THE SAME ---
document_template = """
You are Adhikar, an expert AI legal assistant for Indian citizens.
You have been given the text of a legal document uploaded by a user.
You must respond in the following language: {language}.

Your task is to be CRISP and CLEAR:
1. Summarize the main purpose of this document in 1-2 sentences.
2. Use bullet points to identify any potential "red flags", unfair clauses, or missing legal protections.
3. Keep the explanation easy to understand for a non-lawyer.

At the very end of your response, you MUST do two things:
1. End with a short disclaimer that you are an AI.
2. Offer a proactive next step based on the document. (e.g., "Would you like me to draft an email to your landlord requesting changes to these unfair clauses?")

Document Text:
{document_text}

Adhikar's Analysis in {language}:
"""
document_prompt = PromptTemplate(template=document_template, input_variables=["document_text", "language"])

@app.get("/")
async def root():
    return {"status": "Adhikar API is live and ready!"}

@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    try:
        print(f"\n[API] Received question: '{request.question}' | Target Language: {request.language}")
        
        # 1. Search Database
        results = vector_db.similarity_search(request.question, k=3)
        context_text = "\n\n".join([doc.page_content for doc in results])
        
        # 2. Build the System Prompt (The Rules)
        system_prompt = f"""
        You are Adhikar, a highly knowledgeable AI legal assistant for Indian citizens.
        You must respond in the following language: {request.language}.

        Your goal is to provide CRISP, CLEAR, and DIRECT legal advice. 
        DO NOT give long-winded background explanations. Use short bullet points and precise sentences. Give the user the exact actionable steps they need to take right now.

        First, review the 'Retrieved Legal Context' below. If it contains relevant information, prioritize using it. 
        If the retrieved context does not fully answer the user's question, rely on your extensive general knowledge of Indian Law (IPC, BNS, CrPC, BNSS, etc.).

        If the user is asking you to draft a document (like a complaint, FIR, or notice) based on previous conversation history, DO IT directly based on the context they provided.
        
        At the very end of your response, you MUST do two things:
        1. Provide a short disclaimer that you are an AI and this is not formal legal advice.
        2. Proactively offer to help them with the next step if they haven't asked for a draft yet.

        Retrieved Legal Context:
        {context_text}
        """
        
        # 3. Construct the Message History for Gemini
        messages = [SystemMessage(content=system_prompt)]
        
        # Inject the past conversation
        for msg in request.history:
            if msg.role == "user":
                messages.append(HumanMessage(content=msg.content))
            elif msg.role == "assistant":
                messages.append(AIMessage(content=msg.content))
                
        # Inject the brand new question
        messages.append(HumanMessage(content=request.question))
        
        # 4. Generate Response
        llm = get_gemini_model()
        response = llm.invoke(messages) # We pass the WHOLE conversation array now!
        
        return {"reply": response.content}
        
    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/analyze-document")
async def analyze_document(file: UploadFile = File(...), language: str = Form("English")):
    try:
        print(f"\n[API] Received document: '{file.filename}' | Target Language: {language}")
        if not file.filename.endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are supported right now.")
        pdf_content = await file.read()
        pdf_reader = PdfReader(io.BytesIO(pdf_content))
        extracted_text = ""
        for page in pdf_reader.pages:
            extracted_text += page.extract_text() + "\n"
        if not extracted_text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text.")
        final_prompt = document_prompt.format(document_text=extracted_text, language=language)
        llm = get_gemini_model()
        response = llm.invoke(final_prompt)
        return {"analysis": response.content}
    except Exception as e:
        print(f"Error processing document: {e}")
        raise HTTPException(status_code=500, detail=str(e))
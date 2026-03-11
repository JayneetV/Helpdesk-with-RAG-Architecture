import os
import chromadb
from chromadb.config import Settings
from google import genai

# Initialize ChromaDB client. Store data locally in backend/chroma_db
CHROMA_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'chroma_db')
chroma_client = chromadb.PersistentClient(path=CHROMA_PATH)

# Try to get or create a collection for articles
collection = chroma_client.get_or_create_collection(name="helpdesk_articles")

def get_gemini_client():
    api_key = os.environ.get('GEMINI_API_KEY', '')
    return genai.Client(api_key=api_key) if api_key else None

def generate_embedding(text):
    client = get_gemini_client()
    if not client:
        return [0.0] * 768 # fallback empty vector if no key
    
    # Gemini embeddings model
    response = client.models.embed_content(
        model="text-embedding-004",
        contents=text,
    )
    return response.embeddings[0].values

def add_article_to_vector_db(article_id, title, content, category):
    try:
        # We embed the combination of title and content for better context
        text_to_embed = f"Title: {title}\nCategory: {category}\n\nContent:\n{content}"
        embedding = generate_embedding(text_to_embed)
        
        collection.upsert(
            documents=[text_to_embed],
            metadatas=[{"title": title, "category": category, "id": article_id}],
            ids=[str(article_id)],
            embeddings=[embedding]
        )
    except Exception as e:
        print(f"Failed to add to vector db: {e}")

def delete_article_from_vector_db(article_id):
    try:
        collection.delete(ids=[str(article_id)])
    except Exception as e:
        pass

def search_relevant_articles(query, n_results=3):
    try:
        query_embedding = generate_embedding(query)
        # Chroma search
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=n_results
        )
        if results and results['documents'] and results['documents'][0]:
            # Return the text of the matching articles
            return "\n\n---\n\n".join(results['documents'][0])
        return ""
    except Exception as e:
        print(f"Failed to search vector db: {e}")
        return ""

from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.db import IntegrityError
from .models import User, Ticket, Article
from .serializers import UserSerializer, TicketSerializer, ArticleSerializer
from .chroma_utils import search_relevant_articles, get_gemini_client

class AuthLoginView(APIView):
    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')
        try:
            # Our custom User model uses username for now, or email. Since email is used:
            user = User.objects.get(email=email)
            user = authenticate(username=user.username, password=password)
            if user:
                refresh = RefreshToken.for_user(user)
                return Response({
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                    'id': user.id,
                    'email': user.email,
                    'name': f"{user.first_name} {user.last_name}".strip() or user.username,
                    'role': user.role
                })
        except User.DoesNotExist:
            pass
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_400_BAD_REQUEST)

class AuthRegisterView(APIView):
    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')
        name = request.data.get('name', '')
        role = request.data.get('role', 'employee')
        
        if not email or not password:
            return Response({'error': 'Email and password required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # Just split by space to get first_name and last_name loosely
            parts = name.split(' ', 1)
            first_name = parts[0]
            last_name = parts[1] if len(parts) > 1 else ''
            
            user = User.objects.create_user(
                username=email, # use email as username
                email=email,
                password=password,
                first_name=first_name,
                last_name=last_name,
                role=role
            )
            refresh = RefreshToken.for_user(user)
            return Response({
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'id': user.id,
                'email': user.email,
                'name': name,
                'role': user.role
            })
        except IntegrityError:
            return Response({'error': 'Email already exists'}, status=status.HTTP_400_BAD_REQUEST)

class TicketViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    queryset = Ticket.objects.all().order_by('-created_at')
    serializer_class = TicketSerializer

class ArticleViewSet(viewsets.ModelViewSet):
    queryset = Article.objects.all()
    serializer_class = ArticleSerializer

class ChatView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        messages = request.data.get('messages', [])
        if not messages:
            return Response({"error": "No messages provided"}, status=status.HTTP_400_BAD_REQUEST)
        
        # Get the latest user message
        latest_message = messages[-1].get('text', '')
        
        # Search the knowledge base!
        relevant_context = search_relevant_articles(latest_message)
        
        client = get_gemini_client()
        if not client:
            return Response({"text": "System error: Gemini API key not configured on backend."})
            
        system_instruction = f"""You are an internal company helpdesk AI assistant. 
Your goal is to help employees resolve their HR and IT issues quickly.

Here are the most relevant articles from the company Knowledge Base to help you answer:
---
{relevant_context}
---

Instructions:
1. Answer the user's question using ONLY the provided Knowledge Base context above.
2. Be polite, concise, and professional.
3. If the answer is NOT in the Knowledge Base context, DO NOT guess or make up information. Say exactly "I'm sorry, I don't see an explicit answer to that in the knowledge base." and offer to create a ticket."""

        # Format history for Gemini
        formatted_history = []
        for msg in messages:
            role = 'user' if msg.get('role') == 'user' else 'model'
            formatted_history.append({
                "role": role,
                "parts": [{"text": msg.get('text', '')}]
            })
            
        tool_declaration = {
            "function_declarations": [
                {
                    "name": "createTicket",
                    "description": "Creates a support ticket when the user has an issue that cannot be resolved by the knowledge base, or if they explicitly ask to create a ticket.",
                    "parameters": {
                        "type": "OBJECT",
                        "properties": {
                            "title": {
                                "type": "STRING",
                                "description": "A short, descriptive title for the support ticket."
                            },
                            "description": {
                                "type": "STRING",
                                "description": "A detailed description of the user's issue."
                            }
                        },
                        "required": ["title", "description"]
                    }
                }
            ]
        }

        try:
            # We use flash because it's fast and supports tools
            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=formatted_history,
                config={
                    "system_instruction": system_instruction,
                    "tools": [tool_declaration],
                    "temperature": 0.2,
                }
            )
            
            # Check if Gemini wants to call the tool
            if response.function_calls:
                call = response.function_calls[0]
                if call.name == "createTicket":
                    args = call.args
                    # Return a special payload to tell React to create the ticket
                    return Response({
                        "requires_ticket": True,
                        "ticket_title": args.get("title", ""),
                        "ticket_description": args.get("description", ""),
                        "text": "I will go ahead and create a support ticket for you now."
                    })
                    
            return Response({"text": response.text or "I'm sorry, I couldn't process that request."})
        except Exception as e:
            print(f"Chat error: {e}")
            return Response({"text": "I encountered an error connecting to the AI service. Please try again later."})

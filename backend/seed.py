import os
import django
from datetime import timedelta
from django.utils import timezone

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_project.settings')
django.setup()

from api.models import User, Ticket, Article

# Clear old data
User.objects.all().delete()
Ticket.objects.all().delete()
Article.objects.all().delete()

# Create dummy users
User.objects.create_user(username='admin@acme.com', email='admin@acme.com', password='admin', first_name='Admin', last_name='User', role='admin')
User.objects.create_user(username='user@acme.com', email='user@acme.com', password='user', first_name='Employee', last_name='User', role='employee')

# Create articles
articles = [
  {
    "title": 'How to request Paid Time Off (PTO)',
    "category": 'HR',
    "content": 'To request PTO, log into the Workday portal. Navigate to "Time Off" > "Request Time Off". Select your dates on the calendar and submit. Your manager will receive a notification to approve it.'
  },
  {
    "title": 'Resetting your VPN Password',
    "category": 'IT',
    "content": 'If you are locked out of the VPN, go to https://myaccount.company.internal. Click on "Reset VPN Password". You will need to authenticate using your Duo Mobile app. Once authenticated, you can set a new password.'
  },
  {
    "title": 'Ordering new IT equipment',
    "category": 'IT',
    "content": 'To order a new laptop, monitor, or accessories, you must first get written approval from your direct manager. Once approved, open an IT ticket and attach the approval. Standard issue laptops are MacBook Pro 14" or Lenovo ThinkPad T14.'
  },
  {
    "title": 'Office Hours and Building Access',
    "category": 'General',
    "content": 'The main office is open from 8:00 AM to 6:00 PM, Monday through Friday. You must use your employee badge to enter the building. If you lose your badge, report it to building security immediately at security@company.internal.'
  }
]
for a in articles:
    Article.objects.create(**a)

# Create ticket
Ticket.objects.create(
    title='Need access to AWS Production',
    description='I need read-only access to the production database for debugging an ongoing incident.',
    status='Open',
    created_at=timezone.now() - timedelta(days=1)
)

print('Database seeded correctly.')

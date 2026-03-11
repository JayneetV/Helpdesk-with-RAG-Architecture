from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from .models import Article
from .chroma_utils import add_article_to_vector_db, delete_article_from_vector_db

@receiver(post_save, sender=Article)
def update_article_vector(sender, instance, **kwargs):
    # This will execute every time an Article is saved or updated in Django
    add_article_to_vector_db(instance.id, instance.title, instance.content, instance.category)

@receiver(post_delete, sender=Article)
def delete_article_vector(sender, instance, **kwargs):
    # This will delete the embedding from Chroma if the article is deleted
    delete_article_from_vector_db(instance.id)

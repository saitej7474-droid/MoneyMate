from django.db import models
from django.contrib.auth.models import User

class CategoryType(models.TextChoices):
       INCOME = "income", "Income"
       EXPENSE = "expense", "Expense"
    


class Category(models.Model):
    user = models.ForeignKey(User,on_delete = models.CASCADE)
    name = models.CharField(max_length =100)
    category_type = models.CharField(max_length=10, choices=CategoryType.choices)
    created_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
          return self.name    



from django.db import models
from django.contrib.auth.models import User
from categories.models import Category
class TransactionType(models.TextChoices):
    Income = 'income','Income'
    Expense = 'expense','Expense'


class Transactions(models.Model):


    user = models.ForeignKey(User,on_delete=models.CASCADE)
    Category = models.ForeignKey(Category,on_delete = models.PROTECT)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    transaction_type = models.CharField(max_length =10,choices =TransactionType.choices )
    description = models.TextField()
    date = models.DateField()
    created_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.transaction_type} - {self.amount}"



from django.db import migrations, models

class Migration(migrations.Migration):

    from django.db import migrations, models

class Migration(migrations.Migration):

    dependencies = [
        ('canteen', '0002_auto_20260123_1306'),  # corrected to your actual last migration
    ]

    operations = [
        migrations.AlterField(
            model_name='fooditem',
            name='subcategory',
            field=models.ForeignKey(
                to='canteen.Subcategory',
                on_delete=models.CASCADE,
                related_name='items',
                null=True,
                blank=True
            ),
        ),
    ]

    

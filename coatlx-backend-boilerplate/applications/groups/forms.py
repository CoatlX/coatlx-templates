from django import forms 
from django.contrib.auth.models import Group, Permission
from django.contrib.admin.widgets import FilteredSelectMultiple

class GroupForm(forms.ModelForm):
    class Meta:
        model = Group
        fields = ['name', 'permissions']
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control'}),
            'permissions': FilteredSelectMultiple(
                verbose_name='Permisos',
                is_stacked=False
            ),
        }
        labels = {
            'permissions': 'Permisos',
        }


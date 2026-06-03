from django import forms
from applications.users.models import User
from django.contrib.auth.models import Group
from django.contrib.admin.widgets import FilteredSelectMultiple
# Importa la función para obtener el modelo de usuario activo.
from django.contrib.auth import get_user_model

class UserUpdateForm(forms.ModelForm):
    """Formulario para actualizar los datos de un usuario existente."""
     # Hacemos que el campo de grupos sea un ModelMultipleChoiceField con un widget de selección múltiple.
    groups = forms.ModelMultipleChoiceField(
        queryset=Group.objects.all(),
        widget=FilteredSelectMultiple('grupos', is_stacked=False),
        required=False, # Hacemos que no sea obligatorio pertenecer a un grupo.
        label="Grupos"
    )

    class Meta:
        model = User
        fields = ('username', 'nombres', 'apellidos', 'email', 'is_staff', 'is_active', 'groups')

    def __init__(self, *args, **kwargs):
        super(UserUpdateForm, self).__init__(*args, **kwargs)
        if self.instance.pk:
            self.fields['groups'].initial = self.instance.groups.all()

class UserRegisterAdminForm(forms.ModelForm):
    """
    Formulario para que un administrador registre un nuevo usuario,
    incluyendo la asignación de grupos.
    """
    password1 = forms.CharField(
        label='Contraseña',
        required=True,
        widget=forms.PasswordInput(attrs={'class': 'form-control'}),
    )

    # Hacemos que el campo de grupos sea un ModelMultipleChoiceField con un widget de selección múltiple.
    groups = forms.ModelMultipleChoiceField(
        queryset=Group.objects.all(),
        widget=forms.SelectMultiple(attrs={'class': 'form-control select2'}),
        required=False, # Hacemos que no sea obligatorio pertenecer a un grupo.
        label="Grupos"
    )
    password2 = forms.CharField(
        label='Confirmar Contraseña',
        required=True,
        widget=forms.PasswordInput(attrs={'class': 'form-control'})
    )

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'nombres',
            'apellidos',
            'genero',
            'is_staff',
            'is_superuser',
        ]
        widgets = {
            'username': forms.TextInput(attrs={'class': 'form-control'}),
            'email': forms.EmailInput(attrs={'class': 'form-control'}),
            'nombres': forms.TextInput(attrs={'class': 'form-control'}),
            'apellidos': forms.TextInput(attrs={'class': 'form-control'}),
            'genero': forms.Select(attrs={'class': 'form-select'}),
            'is_staff': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
            'is_superuser': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
        }
        fields = ('username', 'nombres', 'apellidos', 'email', 'is_staff', 'is_active', 'groups')

    def clean_password2(self):
        password1 = self.cleaned_data.get('password1')
        password2 = self.cleaned_data.get('password2')
        if password1 and password2 and password1 != password2:
            raise forms.ValidationError("Las contraseñas no coinciden")
        return password2

    groups = forms.ModelMultipleChoiceField(
        label='Grupos',
        queryset=Group.objects.all(),
        required=False,  # Los grupos no son obligatorios
        widget=FilteredSelectMultiple('grupos', is_stacked=False, attrs={'class': 'form-control'})
    )
    
    def save(self, commit=True):
        # Llama al método save() de la clase padre (UserRegisterForm)
        # pero con commit=False para no guardarlo en la BD todavía.
        # Esto nos da el objeto 'user' antes de que se guarde.
        user = super().save(commit=False)
        
        if commit:
            # Asignamos la contraseña hasheada
            user.set_password(self.cleaned_data['password1'])
            # Primero, guardamos el objeto de usuario en la base de datos.
            user.save()
            # Ahora que el usuario existe en la BD, podemos asignarle la relación ManyToMany.
            # 'self.cleaned_data['groups']' contiene la lista de grupos seleccionados.
            # 'user.groups.set()' reemplaza todos los grupos del usuario con los seleccionados.
            user.groups.set(self.cleaned_data['groups'])

        return user

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance.pk:
            self.fields['groups'].initial = self.instance.groups.all()
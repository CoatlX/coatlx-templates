from django import forms 
from .models import User
from django.contrib.auth import authenticate
# Importaciones necesarias para el método save del formulario de reseteo.
from django.contrib.auth.forms import PasswordResetForm as DjangoPasswordResetForm
from django.contrib.admin.widgets import FilteredSelectMultiple
from django.contrib.auth.models import Group, Permission

class UserRegisterForm(forms.ModelForm):
    password1 = forms.CharField(label='Contraseña',
                                required=True, 
                                widget=forms.PasswordInput(
                                    attrs={
                                        'placeholder': 'Ingrese contraseña',
                                        'class': 'form-control form-control-lg'
                                    }
                                ))
    password2 = forms.CharField(label='Confirmar Contraseña', 
                                required=True, 
                                widget=forms.PasswordInput(
                                    attrs={
                                        'placeholder': 'Confirme contraseña',
                                        'class': 'form-control form-control-lg '
                                    }
                                ))
    nombres = forms.CharField(label='Nombres', 
                                required=True, 
                                widget=forms.TextInput(
                                    attrs={
                                        'placeholder': 'Nombres',
                                        'class': 'form-control form-control-lg'
                                    }
                                ))
    apellidos = forms.CharField(label='Apellidos', 
                                required=True, 
                                widget=forms.TextInput(
                                    attrs={
                                        'placeholder': 'Apellidos',
                                        'class': 'form-control form-control-lg'
                                    }
                                ))
    email = forms.EmailField(label='Correo Electrónico', 
                                required=True, 
                                widget=forms.EmailInput(
                                    attrs={
                                        'placeholder': 'Correo',
                                        'class': 'form-control form-control-lg'
                                    }
                                ))
    username = forms.CharField(label='Nombre de usuario', 
                                required=True, 
                                widget=forms.TextInput(
                                    attrs={
                                        'placeholder': 'Nombre de usuario',
                                        'class': 'form-control form-control-lg'
                                    }
                                ))

    is_staff = forms.BooleanField(label='Staff', 
                                required=False, 
                                widget=forms.CheckboxInput(
                                    attrs={

                                         'class': 'form-check-input' # Bootstrap 5 example
                                    }
                                ))
    is_superuser = forms.BooleanField(label='Superusuario', 
                                required=False, 
                                widget=forms.CheckboxInput(
                                    attrs={

                                         'class': 'form-check-input' # Bootstrap 5 example
                                    }
                                ))
    
    # Campo para seleccionar los grupos a los que pertenecerá el usuario.
    groups = forms.ModelMultipleChoiceField(
        label='Grupos',
        queryset=Group.objects.all(),
        widget=FilteredSelectMultiple('Grupos', is_stacked=False),
        required=False
    )

    class Meta:
        model = User
        # No incluimos 'groups' en fields porque no es un campo directo del modelo User,
        # sino una relación Many-to-Many que manejaremos en el método save.
        fields = ['username', 'email', 'nombres', 'apellidos', 'genero', 'is_staff', 'is_superuser',]
        widgets = {
            'genero': forms.Select(attrs={'class': 'form-select form-control-lg'}),
        }

    def clean_password2(self):
        password1 = self.cleaned_data.get('password1')
        password2 = self.cleaned_data.get('password2')
        if password1 and password2 and password1 != password2:
            raise forms.ValidationError("Las contraseñas no coinciden")
        return password2

    def save(self, commit=True):
        user = super().save(commit=False)
        user.set_password(self.cleaned_data['password1'])
        if commit:
            user.save()
            # Asignamos los grupos seleccionados al usuario.
            # self.cleaned_data['groups'] contiene los objetos Group seleccionados en el formulario.
            user.groups.set(self.cleaned_data['groups'])
        return user
    

class LoginForm(forms.Form):
    username = forms.CharField(label='Usuario',
                                required=True, 
                                widget=forms.TextInput(
                                    attrs={
                                        'placeholder': 'Usuario',
                                        'class':'text-white'
                                        ''
                                    }
                                ))
    password = forms.CharField(label='Contraseña',
                                required=True, 
                                widget=forms.PasswordInput(
                                    attrs={
                                        'placeholder': 'Contraseña',
                                        'class':'text-white'
                                    }
                                ))
    
    def clean(self):
        cleaned_data = super().clean()
        username = cleaned_data.get('username')
        password = cleaned_data.get('password')

        if username and password:
            try:
                # 1. Primero, buscamos al usuario por su nombre de usuario.
                user = User.objects.get(username=username)

                # 2. Si el usuario existe, pero no está activo, lanzamos un error específico.
                if not user.is_active:
                    raise forms.ValidationError("Usuario no verificado. Por favor, revisa tu correo electrónico.")

                # 3. Si el usuario está activo, ahora sí intentamos autenticar con la contraseña.
                authenticated_user = authenticate(username=username, password=password)
                if not authenticated_user:
                    raise forms.ValidationError("El nombre de usuario o la contraseña son incorrectos.")
                
                self.user_cache = authenticated_user # Guardamos el usuario en el formulario
            except User.DoesNotExist:
                # Si el usuario ni siquiera existe, lanzamos el error genérico.
                raise forms.ValidationError("El nombre de usuario o la contraseña son incorrectos.")
        return cleaned_data

class UpdatePasswordForm(forms.Form):
    password1 = forms.CharField(label='Contraseña',
                                required=True, 
                                widget=forms.PasswordInput(
                                    attrs={
                                        'placeholder': 'Contraseña actual'
                                    }
                                ))
    password2 = forms.CharField(label='Contraseña', 
                                required=True, 
                                widget=forms.PasswordInput(
                                    attrs={
                                        'placeholder': 'Nueva contraseña'
                                    }
                                ))
    
    
class VerificationForm(forms.Form):
    codregistro = forms.CharField(required=True)

    def __init__(self, pk, *args, **kwargs):
        self.id_user = pk
        super(VerificationForm, self).__init__(*args, **kwargs)

    def clean_codregistro(self):
        codigo = self.cleaned_data['codregistro']

        if len(codigo) == 6:
            # verificamos si el codigo y el id de usuario son validos:
            activo = User.objects.cod_validation(
                self.id_user,
                codigo
            )
            if not activo:
                raise forms.ValidationError('el codigo es incorrecto')
        else:
            raise forms.ValidationError('el codigo es incorrecto')
    


    

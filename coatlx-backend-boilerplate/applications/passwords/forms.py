from django import forms
from applications.users.models import User


class PasswordResetCustomForm(forms.Form):
    """
    Formulario para solicitar el reseteo de contraseña pidiendo usuario y email.
    Su única responsabilidad es validar que la combinación de datos es correcta.
    """
    username = forms.CharField(
        label='Nombre de usuario',
        required=True,
        widget=forms.TextInput(attrs={
            'placeholder': 'Nombre de usuario',
            'class': 'form-control'
        })
    )
    email = forms.EmailField(
        label='Correo Electrónico',
        required=True,
        widget=forms.EmailInput(attrs={
            'placeholder': 'Correo electrónico',
            'class': 'form-control'
        })
    )

    def clean(self):
        # Llama al método 'clean' de la clase padre (forms.Form) para realizar la validación y limpieza por defecto.
        # Esto nos devuelve un diccionario 'cleaned_data' con los datos validados. Siempre debe ser el primer paso.
        cleaned_data = super().clean()
        # Obtiene el valor del campo 'username' del diccionario de datos limpios.
        username = cleaned_data.get('username')
        # Obtiene el valor del campo 'email'.
        email = cleaned_data.get('email')

        # Realiza una consulta a la base de datos para encontrar un usuario que cumpla con todas las condiciones.
        user = User.objects.filter(
            # Condición 1: El 'username' debe coincidir exactamente, sin importar mayúsculas/minúsculas ('iexact').
            username__iexact=username,
            # Condición 2: El 'email' también debe coincidir de forma exacta y sin importar mayúsculas/minúsculas.
            email__iexact=email,
            # Condición 3 (Seguridad): El usuario debe estar activo para poder restablecer su contraseña.
            is_active=True
        ).first() # .first() devuelve el primer objeto encontrado o 'None' si no se encuentra ninguno.

        # Comprueba si la consulta no devolvió ningún usuario.
        if not user:
            # Si no se encontró un usuario, lanza una 'ValidationError'. Esto hace que el formulario no sea válido
            # y muestra este mensaje de error al usuario.
            raise forms.ValidationError("No se encontró un usuario activo con ese nombre de usuario y correo electrónico.")

        # Si se encontró un usuario, lo "adjuntamos" a la instancia del formulario en un atributo personalizado.
        # Esto es una técnica muy útil para pasar el objeto de usuario a la vista sin necesidad de hacer otra consulta a la BD.
        self.user_cache = user
        # Al final de un método 'clean' exitoso, siempre se debe devolver el diccionario 'cleaned_data'.
        return cleaned_data

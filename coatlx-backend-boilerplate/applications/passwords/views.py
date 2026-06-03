# Importa la función 'render' que se usa para renderizar plantillas HTML (aunque no se usa directamente en esta vista).
from django.shortcuts import render
# Importa 'FormView', una vista genérica de Django diseñada para manejar formularios.
from django.views.generic import FormView
# Importa el formulario personalizado que creamos para este proceso.
from .forms import PasswordResetCustomForm
# Importa 'reverse_lazy' y 'reverse' para generar URLs a partir de sus nombres, evitando dependencias circulares.
from django.urls import reverse_lazy, reverse
# --- Importaciones para el envío manual de correo ---
# Importa el generador de tokens por defecto de Django, que crea un token seguro y de un solo uso para el usuario.
from django.contrib.auth.tokens import default_token_generator
# Importa una función para codificar de forma segura un valor (como el ID de usuario) para que pueda ser usado en una URL.
from django.utils.http import urlsafe_base64_encode
# Importa una función para convertir una cadena de texto a bytes, necesario para la codificación.
from django.utils.encoding import force_bytes
# Importa una función para renderizar una plantilla de Django a una cadena de texto (para el cuerpo del correo).
from django.template.loader import render_to_string
# Importa la función principal de Django para enviar correos electrónicos.
from django.core.mail import send_mail
from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin

# Create your views here.

# Define la vista para el reseteo de contraseña. Hereda de 'FormView'.
# Al usar 'FormView', tenemos control total sobre lo que sucede cuando el formulario es válido.
class CustomPasswordResetView(LoginRequiredMixin, UserPassesTestMixin, FormView):
    """
    Vista totalmente personalizada para el reseteo de contraseña.
    Hereda de FormView para tener control total sobre el proceso.
    """
    # Asocia esta vista con nuestro formulario personalizado.
    form_class = PasswordResetCustomForm
    # Especifica la plantilla HTML que mostrará el formulario al usuario.
    template_name = 'passwords/password_reset_form.html'
    # Especifica la plantilla de texto que se usará para generar el cuerpo del correo electrónico.
    email_template_name = 'passwords/password_reset_email.html'
    # Define la URL a la que se redirigirá al usuario si el formulario se procesa con éxito.
    success_url = reverse_lazy('passwords_app:password_reset_done')
    login_url = reverse_lazy('users_app:login')

    # Este método se ejecuta automáticamente cuando el usuario envía un formulario válido.
    def form_valid(self, form):
        # Recupera el objeto 'user' que nuestro formulario encontró y guardó en 'user_cache' durante la validación.
        user = form.user_cache

        # Construye un diccionario 'context' con toda la información necesaria para la plantilla del correo.
        context = {
            # El email del destinatario.
            'email': user.email,
            # El dominio del sitio web (ej. '127.0.0.1:8000' o 'misitio.com').
            'domain': self.request.get_host(),
            # Un nombre para el sitio, que se puede mostrar en el correo.
            'site_name': 'Gestión de Usuarios', # Puedes cambiar esto
            # El ID del usuario codificado en base64 para que sea seguro en una URL.
            'uid': urlsafe_base64_encode(force_bytes(user.pk)),
            # El objeto de usuario completo, por si se necesita en la plantilla del correo.
            'user': user,
            # El token de seguridad de un solo uso, generado para este usuario específico.
            'token': default_token_generator.make_token(user),
            # El protocolo (http o https) de la petición actual, para construir el enlace completo correctamente.
            'protocol': 'https' if self.request.is_secure() else 'http',
        }
        # Renderiza la plantilla del correo (un archivo .txt o .html) a una cadena de texto, usando el contexto que creamos.
        email_body = render_to_string(self.email_template_name, context)

        # Llama a la función de Django para enviar el correo. Aquí es donde se envía UN ÚNICO correo.
        send_mail(
            subject='Instrucciones para restablecer tu contraseña', # El asunto del correo.
            message=email_body, # El cuerpo del correo que renderizamos.
            from_email='tu_correo@ejemplo.com', # El correo remitente. 
            recipient_list=[user.email], # La lista de destinatarios.
            fail_silently=False, # Si es False, lanzará un error si el correo no se puede enviar.
        )

        # Llama al método 'form_valid' de la clase padre (FormView) para que se encargue de la redirección a 'success_url'.
        return super().form_valid(form)


#Funciones extra de la aplicación users
import random
import string


def code_generator(size=6, chars=string.ascii_uppercase + string.digits):
    """
    Genera un código aleatorio de la longitud especificada.
    Por defecto, genera un código de 6 caracteres alfanuméricos.
    
    Args:
        size (int): Longitud del código a generar.
        chars (str): Caracteres permitidos en el código.
        
    Returns:
        str: Código aleatorio generado.
    """
    # El código se genera seleccionando caracteres aleatorios de la cadena 'chars'
    return ''.join(random.choice(chars) for _ in range(size))

    
    return ''.join(random.choice(chars) for _ in range(size))
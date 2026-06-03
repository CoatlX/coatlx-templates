# g:\Cursos - Practicas\Python\gestion_usuarios\usuarios\applications\users\management\commands\create_groups.py

from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group

class Command(BaseCommand):
    # Ayuda que se mostrará cuando ejecutes: python manage.py help create_groups
    help = 'Crea los grupos de usuarios predeterminados para el sistema'

    def handle(self, *args, **options):
        # Lista de nombres de grupos que quieres crear
        group_names = ['Administradores', 'Editores', 'Miembros VIP']

        for group_name in group_names:
            # Usamos get_or_create para evitar crear duplicados si el comando se ejecuta varias veces.
            # Devuelve una tupla: (objeto_grupo, creado) donde 'creado' es un booleano.
            group, created = Group.objects.get_or_create(name=group_name)

            if created:
                # self.stdout.write es la forma correcta de imprimir mensajes en la consola desde un comando.
                self.stdout.write(self.style.SUCCESS(f'Grupo "{group_name}" creado exitosamente.'))
            else:
                self.stdout.write(self.style.WARNING(f'Grupo "{group_name}" ya existía.'))

        self.stdout.write(self.style.SUCCESS('--- Proceso de creación de grupos finalizado ---'))


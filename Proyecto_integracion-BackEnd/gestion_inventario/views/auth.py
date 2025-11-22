"""
Vistas de autenticación para el sistema de gestión de inventario
- Login con RUT y contraseña
- Registro de nuevos usuarios
- Logout
- Endpoint de prueba protegido
- Obtener usuario por token
"""

from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status
from django.contrib.auth import authenticate
from rest_framework.authtoken.models import Token
from django.contrib.auth.hashers import make_password
from ..models import CustomUser, Cargo
from ..serializers import CustomUserSerializer

@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """Vista de login que acepta RUT y contraseña"""
    rut = request.data.get('rut')
    password = request.data.get('password')
    
    if not rut or not password:
        return Response({
            'success': False,
            'error': 'RUT y contraseña son requeridos'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        # Buscar usuario por RUT
        user = CustomUser.objects.get(rut=rut)
        
        # Verificar si el usuario está activo
        if not user.is_active:
            return Response({
                'success': False,
                'error': 'Usuario desactivado. Contacte al administrador.'
            }, status=status.HTTP_401_UNAUTHORIZED)
        
        # Verificar contraseña
        if user.check_password(password):
            # Crear o obtener token
            token, created = Token.objects.get_or_create(user=user)
            
            return Response({
                'success': True,
                'message': 'Login exitoso',
                'token': token.key,
                'cargo': user.cargo.id if user.cargo else None,
                'nombre': user.first_name,
                'apellido': user.last_name
            }, status=status.HTTP_200_OK)
        else:
            return Response({
                'success': False,
                'error': 'Credenciales inválidas'
            }, status=status.HTTP_401_UNAUTHORIZED)
            
    except CustomUser.DoesNotExist:
        return Response({
            'success': False,
            'error': 'Usuario no encontrado con ese RUT'
        }, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """Vista de registro que crea un nuevo usuario"""
    required_fields = ['rut', 'password', 'email', 'first_name', 'last_name']
    
    # Validar campos requeridos
    for field in required_fields:
        if not request.data.get(field):
            return Response({
                'success': False,
                'error': f'El campo {field} es requerido'
            }, status=status.HTTP_400_BAD_REQUEST)
    
    rut = request.data.get('rut')
    password = request.data.get('password')
    email = request.data.get('email')
    first_name = request.data.get('first_name')
    last_name = request.data.get('last_name')
    
    # Generar username automáticamente desde el RUT
    # Remover puntos y guión del RUT para usar como username
    username = rut.replace('.', '').replace('-', '')
    
    # Si el usuario envía un username personalizado, usarlo
    if request.data.get('username'):
        username = request.data.get('username')
    fecha_nacimiento = request.data.get('fecha_nacimiento')
    cargo_id = request.data.get('cargo_id')
    bodega_id = request.data.get('bodega_id')
    
    try:
        # Verificar que no exista usuario con ese username
        if CustomUser.objects.filter(username=username).exists():
            return Response({
                'success': False,
                'error': 'Ya existe un usuario con ese username'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Verificar que no exista usuario con ese RUT
        if CustomUser.objects.filter(rut=rut).exists():
            return Response({
                'success': False,
                'error': 'Ya existe un usuario con ese RUT'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Verificar que no exista usuario con ese email
        if CustomUser.objects.filter(email=email).exists():
            return Response({
                'success': False,
                'error': 'Ya existe un usuario con ese email'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Obtener cargo si se proporciona
        cargo = None
        if cargo_id:
            try:
                cargo = Cargo.objects.get(id=cargo_id)
            except Cargo.DoesNotExist:
                return Response({
                    'success': False,
                    'error': 'Cargo no encontrado'
                }, status=status.HTTP_400_BAD_REQUEST)
        
        # Crear el usuario
        user = CustomUser.objects.create(
            username=username,
            rut=rut,
            email=email,
            first_name=first_name,
            last_name=last_name,
            password=make_password(password),  # Encriptar la contraseña
            fecha_nacimiento=fecha_nacimiento,
            cargo=cargo,
            is_password_set=True
        )
        
        # Asignar bodega si se proporciona
        if bodega_id:
            from ..models import Bodega
            try:
                bodega = Bodega.objects.get(id=bodega_id)
                user.bodega = bodega
                user.save()
            except Bodega.DoesNotExist:
                pass  # Continuar sin bodega
        
        # Crear token para el nuevo usuario
        token = Token.objects.create(user=user)
        
        # Serializar el usuario creado
        serializer = CustomUserSerializer(user)
        
        return Response({
            'success': True,
            'message': 'Usuario registrado exitosamente',
            'token': token.key,
            'user': serializer.data
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response({
            'success': False,
            'error': f'Error al crear usuario: {str(e)}'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
def logout_view(request):
    """Vista de logout que elimina el token"""
    try:
        token = Token.objects.get(user=request.user)
        token.delete()
        return Response({
            'success': True,
            'message': 'Logout exitoso'
        }, status=status.HTTP_200_OK)
    except Token.DoesNotExist:
        return Response({
            'success': False,
            'error': 'Token no encontrado'
        }, status=status.HTTP_400_BAD_REQUEST)
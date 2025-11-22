import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from 'sonner';
import { Eye, EyeOff } from "lucide-react";
import { CrearPassword as CrearPasswordAPI } from "@/api/api";

interface CrearPasswordForm {
    password: string;
    confirmPassword: string;
}

export default function CrearPassword() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
        reset
    } = useForm<CrearPasswordForm>();

    const password = watch("password");

    // Validar que existe el token al cargar el componente
    useEffect(() => {
        if (!token) {
            toast.error("Token no válido o expirado");
            navigate("/login");
        }
    }, [token, navigate]);

    // Función para validar la contraseña
    const validatePassword = (value: string) => {
        // Al menos 8 caracteres
        if (value.length < 8) {
            return "La contraseña debe tener al menos 8 caracteres";
        }

        // Al menos una mayúscula
        if (!/[A-Z]/.test(value)) {
            return "La contraseña debe contener al menos una letra mayúscula";
        }

        // Al menos un número
        if (!/[0-9]/.test(value)) {
            return "La contraseña debe contener al menos un número";
        }

        // Al menos un carácter especial
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)) {
            return "La contraseña debe contener al menos un carácter especial";
        }

        return true;
    };

    const onSubmit = handleSubmit(async (data: CrearPasswordForm) => {
        if (!token) {
            toast.error("Token no válido");
            return;
        }

        try {
            // Preparar los datos en el formato requerido por la API
            const passwordData = {
                token: token,
                new_password: data.password
            };

            console.log("Enviando datos:", passwordData);

            // Llamar a la API
            const response = await CrearPasswordAPI(passwordData);

            // Verificar que la respuesta sea exitosa (status 200)
            if (response.status === 200) {
                toast.success("Contraseña creada exitosamente, redirigiendo al inicio de sesión...");
                reset();

                // Redirigir al login después de 2 segundos
                setTimeout(() => {
                    navigate("/login");
                }, 2000);
            }
        } catch (error: any) {
            console.error("Error al crear la contraseña:", error);
            const errorMessage = error.response?.data?.message || error.response?.data?.error || "Error al crear la contraseña";
            toast.error(errorMessage);
        }
    });

    return (
        <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-6">
            <div className="max-w-md w-full">
                {/* Header */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <h1 className="text-3xl font-bold text-gray-800 text-center">Crear Contraseña</h1>
                    <p className="text-gray-600 mt-2 text-center">Crea una contraseña segura para tu cuenta</p>
                </div>

                {/* Formulario */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <form onSubmit={onSubmit} className="space-y-6">

                        {/* Contraseña */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="password">
                                Contraseña
                            </label>
                            <div className="relative">
                                <input
                                    {...register("password", {
                                        required: "La contraseña es requerida",
                                        validate: validatePassword
                                    })}
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    placeholder="Ingresa tu contraseña"
                                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5" />
                                    ) : (
                                        <Eye className="h-5 w-5" />
                                    )}
                                </button>
                            </div>
                            {errors.password && (
                                <span className="text-red-500 text-sm mt-1 block">{errors.password.message}</span>
                            )}

                            {/* Indicadores de validación */}
                            {password && (
                                <div className="mt-2 space-y-1">
                                    <div className={`text-xs flex items-center gap-2 ${password.length >= 8 ? 'text-green-600' : 'text-red-500'
                                        }`}>
                                        <span>{password.length >= 8 ? '✓' : '✗'}</span>
                                        <span>Al menos 8 caracteres</span>
                                    </div>
                                    <div className={`text-xs flex items-center gap-2 ${/[A-Z]/.test(password) ? 'text-green-600' : 'text-red-500'
                                        }`}>
                                        <span>{/[A-Z]/.test(password) ? '✓' : '✗'}</span>
                                        <span>Al menos una letra mayúscula</span>
                                    </div>
                                    <div className={`text-xs flex items-center gap-2 ${/[0-9]/.test(password) ? 'text-green-600' : 'text-red-500'
                                        }`}>
                                        <span>{/[0-9]/.test(password) ? '✓' : '✗'}</span>
                                        <span>Al menos un número</span>
                                    </div>
                                    <div className={`text-xs flex items-center gap-2 ${/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) ? 'text-green-600' : 'text-red-500'
                                        }`}>
                                        <span>{/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) ? '✓' : '✗'}</span>
                                        <span>Al menos un carácter especial (!@#$%^&*)</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Confirmar Contraseña */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="confirmPassword">
                                Confirmar Contraseña
                            </label>
                            <div className="relative">
                                <input
                                    {...register("confirmPassword", {
                                        required: "Debes confirmar tu contraseña",
                                        validate: (value) => {
                                            if (value !== password) {
                                                return "Las contraseñas no coinciden";
                                            }
                                            return true;
                                        }
                                    })}
                                    type={showConfirmPassword ? "text" : "password"}
                                    id="confirmPassword"
                                    placeholder="Confirma tu contraseña"
                                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff className="h-5 w-5" />
                                    ) : (
                                        <Eye className="h-5 w-5" />
                                    )}
                                </button>
                            </div>
                            {errors.confirmPassword && (
                                <span className="text-red-500 text-sm mt-1 block">{errors.confirmPassword.message}</span>
                            )}
                        </div>

                        {/* Botones */}
                        <div className="flex gap-4 pt-4">
                            <Button
                                type="submit"
                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-md"
                            >
                                Crear Contraseña
                            </Button>
                            <Button
                                type="button"
                                onClick={() => reset()}
                                variant="outline"
                                className="flex-1 py-3 px-6 rounded-md"
                            >
                                Limpiar
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
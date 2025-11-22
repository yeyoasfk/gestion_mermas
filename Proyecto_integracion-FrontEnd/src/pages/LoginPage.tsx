import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { Login } from "../api/api";
import { userStore } from "../store/user";
import { Toaster, toast } from 'sonner'

// Interfaz para el formulario (lo que ve el usuario)
interface LoginForm {
    rut: string;
    password: string; // Cambiado a 'password' para que coincida con el backend
}

function LoginPage() {
    const loginUser = userStore((state) => state.login);
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginForm>();

    // Función para redirigir según el cargo
    const redirectBasedOnRole = (cargo: number) => {
        switch (cargo) {
            case 1:
                navigate("/bodeguero");
                break;
            case 2:
                navigate("/jefebodega");
                break;
            case 3:
                navigate("/auditor");
                break;
            default:
                navigate("/administrador"); // Ruta por defecto
                break;
        }
    };

    const onSubmit = handleSubmit(async (data) => {
        try {
            const rest = await Login(data);
            if (rest.status === 200) {
                const { token, cargo, nombre, apellido } = rest.data;
                loginUser({ token, cargo: cargo, nombre, apellido }); // Asegúrate de que `user.role` sea el tipo de usuario
                redirectBasedOnRole(cargo);
            }
        } catch (error: any) {
            toast.error(error.response?.data?.error);
        }
    });

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className=" text-white p-8 rounded-lg shadow-md w-full max-w-md mx-auto text-center">
                <h1 className="text-4xl font-bold mb-6 text-black">Inicio de sesion</h1>
                <form className="text-black" onSubmit={onSubmit}>
                    <div className="mb-4 text-left">
                        <label className="block mb-2" htmlFor="rut">RUT:</label>
                        <input
                            {...register("rut", { required: "Este campo es requerido" })}
                            placeholder="Ej: 12345678-9"
                            type="text"
                            id="rut"
                            name="rut"
                            className="w-full p-2 rounded text-black border border-black"
                        />
                        {errors.rut && <span className="text-red-500">{errors.rut.message}</span>}
                    </div>
                    <div className="mb-4 text-left">
                        <label className="block mb-2" htmlFor="password">Contraseña:</label>
                        <input
                            {...register("password", { required: "Este campo es requerido" })}
                            placeholder="Contraseña"
                            type="password"
                            id="password"
                            name="password"
                            className="w-full p-2 rounded border border-black text-black"
                        />
                        {errors.password && <span className="text-red-500">{errors.password.message}</span>}
                    </div>
                    <Button type="submit" className="bg-black text-white font-bold py-2 px-4 rounded hover:bg-gray-200 transition-colors w-full">
                        Iniciar Sesión
                    </Button>
                </form>
            </div>
        </div>
    )
}

export default LoginPage;
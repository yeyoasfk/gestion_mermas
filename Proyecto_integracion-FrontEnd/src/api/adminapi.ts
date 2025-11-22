import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/',
});

export const DesactivarUsuario = (idUsuario: number) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.post(
        `admin/usuarios/${idUsuario}/desactivar/`,
        {},
        {
            headers: {
                Authorization: `Token ${token}`,
            },
        }
    );
};

export const ActivarUsuario = (idUsuario: number) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.post(
        `admin/usuarios/${idUsuario}/activar/`,
        {},
        {
            headers: {
                Authorization: `Token ${token}`,
            },
        }
    );
};

export const RegistrarUsuario = (userData: any) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.post(
        "admin/usuarios/registrar/",
        userData,
        {
            headers: {
                Authorization: `Token ${token}`,
                'Content-Type': 'application/json',
            },
        }
    );
}

export const EliminarIngreso = (idIngreso: number) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.delete(
        `admin/ingresos/${idIngreso}/eliminar/`,
        {
            headers: {
                Authorization: `Token ${token}`,
            },
        }
    );
}

export const EliminarSalida = (idSalida: number) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.delete(
        `admin/salidas/${idSalida}/eliminar/`,
        {
            headers: {
                Authorization: `Token ${token}`,
            },
        }
    );
}

export const EliminarMerma = (idMerma: number) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.delete(
        `admin/mermas/${idMerma}/eliminar/`,
        {
            headers: {
                Authorization: `Token ${token}`,
            },
        }
    );
}

export const DesacativarProducto = (idProducto: number) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.post(
        `admin/productos/${idProducto}/desactivar/`,
        {},
        {
            headers: {
                Authorization: `Token ${token}`,
            },
        }
    );
}

export const ActivarProducto = (idProducto: number) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.post(
        `admin/productos/${idProducto}/activar/`,
        {},
        {
            headers: { 
                Authorization: `Token ${token}`,
            },
        }
    );
}

export const EditarProducto = (idProducto: number, productoData: any) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.put(
        `admin/productos/${idProducto}/editar/`,
        productoData,
        {
            headers: {
                Authorization: `Token ${token}`,
                'Content-Type': 'application/json',
            },
        }
    );
}

export const RegistrarProducto = (productoData: any) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.post(
        "admin/productos/registrar/",
        productoData,
        {
            headers: {
                Authorization: `Token ${token}`,
                'Content-Type': 'application/json',
            },
        }
    );
}

export const RegistrarProveedor = (proveedorData: any) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.post(
        "admin/proveedores/registrar/",
        proveedorData,
        {
            headers: {
                Authorization: `Token ${token}`,
                'Content-Type': 'application/json',
            },
        }
    );
}

export const ActivarProveedor = (idProveedor: number) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.put(
        `admin/proveedores/${idProveedor}/activar/`,
        {},
        {
            headers: {
                Authorization: `Token ${token}`,
            },
        }
    );
}

export const DesactivarProveedor = (idProveedor: number) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.put(
        `admin/proveedores/${idProveedor}/desactivar/`,
        {},
        {
            headers: {
                Authorization: `Token ${token}`,
            },
        }
    );
}

export const RegistrarCliente = (clienteData: any) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.post(
        "admin/clientes/registrar/",
        clienteData,
        {
            headers: {
                Authorization: `Token ${token}`,
                'Content-Type': 'application/json',
            },
        }
    );
}

export const RegistrarConductor = (conductorData: any) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.post(
        "admin/conductores/registrar/",
        conductorData,
        {
            headers: {
                Authorization: `Token ${token}`,
                'Content-Type': 'application/json',
            },
        }
    );
}

export const ActivarCliente = (idCliente: number) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.put(
        `admin/clientes/${idCliente}/activar/`,
        {},
        {
            headers: {
                Authorization: `Token ${token}`,
            },
        }
    );
}

export const DesactivarCliente = (idCliente: number) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.put(
        `admin/clientes/${idCliente}/desactivar/`,
        {},
        {
            headers: {
                Authorization: `Token ${token}`,
            },
        }
    );
}

export const ActivarConductor = (idConductor: number) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.put(
        `admin/conductores/${idConductor}/activar/`,
        {},
        {
            headers: {
                Authorization: `Token ${token}`,
            },
        }
    );
}

export const DesactivarConductor = (idConductor: number) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.put(
        `admin/conductores/${idConductor}/desactivar/`,
        {},
        {
            headers: {
                Authorization: `Token ${token}`,
            },
        }
    );
}

export const EditarProveedor = (idProveedor: number, proveedorData: any) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.put(
        `admin/proveedores/${idProveedor}/editar/`,
        proveedorData,
        {
            headers: {
                Authorization: `Token ${token}`,
                'Content-Type': 'application/json',
            },
        }
    );
}

export const EditarCliente = (idCliente: number, clienteData: any) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.put(
        `admin/clientes/${idCliente}/editar/`,
        clienteData,
        {
            headers: {
                Authorization: `Token ${token}`,
                'Content-Type': 'application/json',
            },
        }
    );
}

export const EditarConductor = (idConductor: number, conductorData: any) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}").token
    return api.put(
        `admin/conductores/${idConductor}/editar/`,
        conductorData,
        {
            headers: {
                Authorization: `Token ${token}`,
                'Content-Type': 'application/json',
            },
        }
    );
}

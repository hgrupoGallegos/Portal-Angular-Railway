// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * Representa un usuario.
 */
interface User {
    /**
     * Identificador único del usuario.
     */
    id: number
    /**
     * Nombre de usuario para el login.
     */
    username: string
    /**
     * Contraseña del usuario.
     */
    password: string
}

/**
 * Representa un usuario administrador.
 * Hereda las propiedades de la interfaz User.
 */
export interface UserAdmin extends User {}

/**
 * Representa un proveedor de usuario con atributos específicos.
 */
export interface UserProvider {
    /**
     * Nombre de usuario del proveedor.
     */
    user: string
    /**
     * Contraseña del proveedor.
     */
    password: string
    /**
     * Nombre completo del proveedor.
     */
    nombre: string
    /**
     * Clave numérica asociada al proveedor.
     */
    clave: number
}

/**
 * Representa la información necesaria para el login de un usuario.
 * Se utiliza solo el nombre de usuario y la contraseña.
 */
export interface UserLogin extends Pick<User, 'username' | 'password'> {}

/**
 * Representa la información necesaria para recuperar la contraseña.
 */
export interface RecoverPassword {
    /**
     * RFC del usuario para la recuperación de contraseña.
     */
    rfc: string
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

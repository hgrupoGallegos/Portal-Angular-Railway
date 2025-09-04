// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * Representa la información de contacto.
 */
export interface Contact {
    /**
     * Mensaje enviado a través del formulario de contacto.
     */
    message: string
}

/**
 * Representa una sección del encabezado con su nombre y URL asociada.
 */
export interface HeaderSection {
    /**
     * Nombre de la sección del encabezado.
     */
    name: string
    /**
     * URL asociada a la sección.
     */
    url: string
}

/**
 * Representa un recurso de ayuda con su título y ruta de acceso.
 */
export interface Help {
    /**
     * Título del recurso de ayuda.
     */
    title: string
    /**
     * Ruta de acceso al recurso de ayuda.
     */
    path: string
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

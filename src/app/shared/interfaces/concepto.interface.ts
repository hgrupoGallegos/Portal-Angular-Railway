// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * Representa los detalles SAT.
 */
export interface SatDetails {
    /**
     * Clave asignada por el SAT.
     */
    clave: string
    /**
     * Estado o situación del registro.
     */
    estado: string
    /**
     * Nombre registrado en el SAT.
     */
    nombre: string
    /**
     * Fecha de alta en el sistema.
     */
    fechaAlta: string
    /**
     * Indica si se debe aplicar el catálogo (opcional).
     */
    applyCatalog?: boolean
}

/**
 * Representa un concepto SAT.
 */
export interface SatConcept {
    /**
     * Clave del concepto según el SAT.
     */
    claveSat: string
    /**
     * Descripción del concepto.
     */
    descripcion: string
    /**
     * Indica si aplica retención.
     */
    retencion: boolean
    /**
     * Indica si el concepto está activo.
     */
    activo: boolean
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * Estados de facturas exitosas.
 */
export const SUCCESS_STATUSES = [
    'Todas',
    'En revisión',
    'Programada para pago',
    'Pagada parcial',
    'Pagada',
] as const

/**
 * Estados de facturas rechazadas o canceladas.
 */
export const REJECT_STATUSES = [
    'En proceso de cancelación',
    'Cancelada',
    'Rechazada',
] as const

/**
 * Conjunto de todos los estados posibles para una factura.
 */
export const INVOICE_STATUS = [...SUCCESS_STATUSES, ...REJECT_STATUSES] as const

/**
 * Tipo que representa los estados de una factura.
 */
export type InvoiceStatus = (typeof INVOICE_STATUS)[number]

/**
 * Representa una factura.
 */
export interface Invoice {
    /**
     * Número de la factura.
     */
    numero: string
    /**
     * Fecha de emisión de la factura.
     */
    fecha: string
    /**
     * Monto de la factura.
     */
    monto: number
    /**
     * Estado de la factura.
     */
    estatus: InvoiceStatus
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

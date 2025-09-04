// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * Representa un complemento de pago.
 */
export interface PaymentComplement {
    /**
     * Folio del complemento.
     */
    numero: string

    /**
     * Fecha asociada al complemento.
     */
    fecha: string

    /**
     * Monto total del complemento.
     */
    monto: number

    /**
     * Facturas asociadas al complemento de pago.
     */
    facturas: PaymentComplementInvoices[]
}

/**
 * Representa una factura asociada a un complemento de pago.
 */
export interface PaymentComplementInvoices {
    /**
     * Folio de la factura.
     */
    folio: string

    /**
     * Monto de la factura.
     */
    monto: number

    /**
     * UUID de la factura.
     */
    uuid: string
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

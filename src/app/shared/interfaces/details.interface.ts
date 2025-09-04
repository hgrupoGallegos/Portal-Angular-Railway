// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * Representa la información detallada de una persona o entidad.
 */
export interface DetailsInformation {
    /**
     * Clave identificadora.
     */
    clave: string
    /**
     * Tipo de persona: 'fisica' o 'moral'.
     */
    tipoPersona: 'fisica' | 'moral'
    /**
     * Registro Federal de Contribuyentes (RFC).
     */
    rfc: string
    /**
     * Clave Única de Registro de Población (opcional).
     */
    curp?: string
    /**
     * Nombre(s) de la persona (opcional).
     */
    nombre?: string
    /**
     * Apellido paterno (opcional).
     */
    apellidoPaterno?: string
    /**
     * Apellido materno (opcional).
     */
    apellidoMaterno?: string
    /**
     * Razón social de la entidad.
     */
    razonSocial: string
    /**
     * Dirección fiscal.
     */
    direccionFiscal: string
    /**
     * Colonia.
     */
    colonia: string
    /**
     * Código postal.
     */
    codigoPostal: string
    /**
     * Ciudad.
     */
    ciudad: string
    /**
     * Estado.
     */
    estado: string
    /**
     * Correo electrónico.
     */
    email: string
}

/**
 * Representa los datos de contacto detallados.
 */
export interface DetailsContact {
    /**
     * Tipo de contacto.
     */
    tipoContacto: string
    /**
     * Nombre del contacto.
     */
    nombre: string
    /**
     * Teléfono del contacto.
     */
    telefono: string
    /**
     * Número de celular.
     */
    celular: string
    /**
     * Otro número de celular.
     */
    otroCelular: string
    /**
     * Correo electrónico del contacto.
     */
    email: string
}

/**
 * Representa los datos de pago detallados.
 */
export interface DetailsPaymentData {
    /**
     * Indica si es el pago preferente.
     */
    preferente: boolean
    /**
     * Número de cuenta.
     */
    cuenta: string
    /**
     * Banco correspondiente.
     */
    banco: string
    /**
     * Nombre del beneficiario.
     */
    beneficiario: string
    /**
     * Clave bancaria (CLABE).
     */
    clabe: string
    /**
     * Sucursal bancaria.
     */
    sucursal: string
    /**
     * Referencia del pago.
     */
    referencia: string
}

/**
 * Representa las condiciones de pago.
 */
export interface DetailCondition {
    /**
     * Monto del anticipo.
     */
    anticipo: number
    /**
     * Monto restante a pagar.
     */
    restante: number
    /**
     * Tipo de pago: 'Credito' o 'ContraEntrega'.
     */
    tipoPago: 'Credito' | 'ContraEntrega'
    /**
     * Número de días para el pago.
     */
    dias: number
    /**
     * Línea de crédito disponible.
     */
    lineaCredito: number
    /**
     * Valor del IVA.
     */
    iva: number
    /**
     * Retención del IVA.
     */
    retencionIva: number
    /**
     * Retención del ISR.
     */
    retencionIsr: number
    /**
     * Fecha de vencimiento según factura o recepción.
     */
    vencimiento: 'FechaFactura' | 'FechaRecepcion'
    /**
     * Indica si se realiza pago por transferencia.
     */
    pagoTransferencia: boolean
}

/**
 * Representa los datos para el cambio de contraseña.
 */
export interface PasswordChange {
    /**
     * Contraseña actual.
     */
    currentPassword: string
    /**
     * Nueva contraseña.
     */
    newPassword: string
    /**
     * Confirmación de la nueva contraseña.
     */
    confirmPassword: string
}

/**
 * Representa una pestaña o tab en la interfaz.
 */
export interface Tab {
    /**
     * Identificador único de la pestaña.
     */
    id: string
    /**
     * Nombre de la pestaña.
     */
    name: string
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

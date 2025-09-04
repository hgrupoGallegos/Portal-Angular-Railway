// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * Representa el rango de fechas de un estado de cuenta.
 */
export interface StatementDates {
    /**
     * Fecha de inicio del estado de cuenta.
     */
    fechaInicio: string
    /**
     * Fecha de fin del estado de cuenta.
     */
    fechaFin: string
}

/**
 * Representa el resumen de un estado de cuenta.
 */
export interface StatementSummary {
    /**
     * Saldo inicial.
     */
    saldoInicial: number
    /**
     * Total de cargos.
     */
    totalCargos: number
    /**
     * Total de abonos.
     */
    totalAbonos: number
    /**
     * Saldo final.
     */
    saldoFinal: number
}

/**
 * Representa un movimiento individual en un estado de cuenta.
 */
export interface StatementMovement {
    /**
     * Tipo de movimiento.
     */
    tipo: string
    /**
     * Número o identificador del movimiento.
     */
    numero: string
    /**
     * Fecha del movimiento.
     */
    fecha: string
    /**
     * Monto del cargo.
     */
    cargo: number
    /**
     * Monto del abono.
     */
    abono: number
    /**
     * Saldo tras aplicar el movimiento.
     */
    saldo: number
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

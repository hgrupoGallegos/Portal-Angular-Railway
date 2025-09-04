// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { DetailCondition } from '@interfaces/details.interface'
import { HelperService } from '@shared/services/helper.service'
import { inject, Injectable } from '@angular/core'

/**
 * Servicio de Gestión de Condiciones
 * @class ConditionsService
 * @description Proporciona funcionalidades para el formateo y transformación
 * de datos relacionados con las condiciones comerciales y financieras del proveedor.
 */
@Injectable({
    providedIn: 'root',
})
export class ConditionsService {
    /**
     * Servicio de utilidades para el manejo de datos
     * @private
     */
    private helperService: HelperService = inject(HelperService)

    /**
     * Formatea los datos crudos de condiciones a la estructura requerida
     * @public
     * @param {any} info - Datos crudos de condiciones del proveedor
     * @returns {DetailCondition} Objeto formateado con las condiciones del proveedor
     * @description Transforma y normaliza los datos de condiciones, incluyendo:
     * - Anticipo y monto restante
     * - Tipo de pago (ContraEntrega/Credito)
     * - Días de crédito
     * - Línea de crédito
     * - IVA y retenciones
     * - Tipo de vencimiento (FechaFactura/FechaRecepcion)
     * - Configuración de pago por transferencia
     *
     * @example
     * // Entrada esperada
     * const rawData = {
     *   anticipo: 30,
     *   restante: 70,
     *   condicion: 1,
     *   dias: 30,
     *   lineacredito: 250000,
     *   iva: 16,
     *   retencioniva: "1.5",
     *   retencionisr: "2.0",
     *   vencimiento: 1,
     *   transferencia: true
     * };
     *
     * // Uso
     * const formattedConditions = conditionsService.formatConditions(rawData);
     */
    public formatConditions(info: any): DetailCondition {
        const conditions: DetailCondition = {
            anticipo: info.anticipo,
            restante: info.restante,
            tipoPago: info.condicion === 1 ? 'ContraEntrega' : 'Credito',
            dias: info.dias,
            lineaCredito: info.lineacredito,
            iva: info.iva,
            retencionIva: info.retencioniva.trim(),
            retencionIsr: info.retencionisr.trim(),
            vencimiento:
                info.vencimiento === 1 ? 'FechaFactura' : 'FechaRecepcion',
            pagoTransferencia: info.transferencia,
        }

        return this.helperService.replaceEmptyStrings(conditions)
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

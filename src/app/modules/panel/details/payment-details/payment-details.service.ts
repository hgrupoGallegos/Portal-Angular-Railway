// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { DetailsPaymentData } from '@shared/interfaces/details.interface'
import { HelperService } from '@shared/services/helper.service'
import { inject, Injectable } from '@angular/core'

/**
 * Servicio que maneja la lógica de los detalles de pagos y su formato
 * @class PaymentDetailsService
 */
@Injectable({
    providedIn: 'root',
})
export class PaymentDetailsService {
    /**
     * Encabezados de tabla para los detalles de pago
     * @private
     * @type {string[]}
     */
    private tableHeaders: string[] = [
        'Preferente',
        'Cuenta',
        'Banco',
        'Beneficiario',
        'Clabe',
        'Sucursal',
        'Referencia',
    ]

    /**
     * Servicio de utilidades helper inyectado
     * @private
     * @type {HelperService}
     */
    private helperService: HelperService = inject(HelperService)

    /**
     * Formatea y limpia los detalles de pago, ordenándolos por preferencia
     * @param {any[]} paymentDetails - Array de detalles de pago sin procesar
     * @returns {DetailsPaymentData[]} Array de detalles de pago formateados y ordenados
     */
    public formatPaymentDetails(paymentDetails: any[]): DetailsPaymentData[] {
        const _paymentDetails = paymentDetails.map((payment: any) => ({
            preferente: payment.preferente,
            cuenta: payment.cuenta.trim(),
            banco: payment.banco.trim(),
            beneficiario: payment.beneficiario.trim(),
            clabe: payment.clabe.trim(),
            sucursal: payment.sucursal.toString().trim(),
            referencia: payment.referencia.trim(),
        }))

        const paymentDetailsCleaned = _paymentDetails.map((payment) =>
            this.helperService.replaceEmptyStrings(payment),
        )

        return paymentDetailsCleaned.sort((a, b) => {
            if (a.preferente === b.preferente) return 0
            return a.preferente ? -1 : 1
        })
    }

    /**
     * Obtiene una copia de los encabezados de tabla
     * @returns {string[]} Array con los encabezados de tabla
     */
    public getTableHeaders(): string[] {
        return [...this.tableHeaders]
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

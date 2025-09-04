// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * @description Servicio que gestiona las secciones de navegación del encabezado de la aplicación.
 * Proporciona la lista de enlaces y rutas disponibles en la barra de navegación principal.
 */
import { HeaderSection } from '@interfaces/common.interface'
import { Injectable } from '@angular/core'

@Injectable({
    providedIn: 'root',
})
export class HeadersService {
    /**
     * @description Lista de secciones disponibles en la navegación principal
     * @private
     * @type {HeaderSection[]} Array de objetos que contiene el nombre y URL de cada sección
     */
    private sections: HeaderSection[] = [
        { name: 'Detalles', url: '/details' },
        { name: 'Estado de Cuenta', url: '/statement' },
        { name: 'Órdenes de Compra', url: '/purchase-orders' },
        { name: 'Facturas', url: '/invoices' },
        { name: 'Complementos de Pago', url: '/complements' },
        { name: 'Conceptos SAT', url: '/sat-concepts' },
        { name: 'Contacto', url: '/contact' },
        { name: 'Ayuda', url: '/help' },
    ]

    /**
     * @description Obtiene una copia del array de secciones de navegación
     * @returns {HeaderSection[]} Array con las secciones de navegación disponibles
     */
    public getSections(): HeaderSection[] {
        return [...this.sections]
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

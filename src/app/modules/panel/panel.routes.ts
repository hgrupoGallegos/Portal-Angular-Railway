// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { Route } from '@angular/router'

/**
 * Configuración de rutas para el módulo Panel
 * @constant {Route[]} panelRoutes
 * @description Define las rutas principales del panel de control del proveedor, incluyendo:
 * - Detalles del proveedor (ruta por defecto)
 * - Información de contacto
 * - Ayuda
 * - Conceptos SAT
 * - Estado de cuenta
 * - Facturas
 * - Órdenes de compra
 * - Complementos de pago
 */
export const panelRoutes: Route[] = [
    /**
     * Ruta raíz que redirige a la sección de detalles
     * @type {Route}
     */
    {
        path: '',
        redirectTo: 'details',
        pathMatch: 'full',
    },
    /**
     * Ruta para la sección de detalles del proveedor
     * @type {Route}
     * @description Carga el componente DetailsComponent de forma lazy
     */
    {
        path: 'details',
        loadComponent: () =>
            import('./details/details.component').then(
                (m) => m.DetailsComponent,
            ),
    },
    /**
     * Ruta para la sección de contacto
     * @type {Route}
     * @description Carga el componente ContactComponent de forma lazy
     */
    {
        path: 'contact',
        loadComponent: () =>
            import('./contact/contact.component').then(
                (m) => m.ContactComponent,
            ),
    },
    /**
     * Ruta para la sección de ayuda
     * @type {Route}
     * @description Carga el componente HelpComponent de forma lazy
     */
    {
        path: 'help',
        loadComponent: () =>
            import('./help/help.component').then((m) => m.HelpComponent),
    },
    /**
     * Ruta para la sección de conceptos SAT
     * @type {Route}
     * @description Carga el componente ConceptoSatComponent de forma lazy
     */
    {
        path: 'sat-concepts',
        loadComponent: () =>
            import('./concepto-sat/concepto-sat.component').then(
                (m) => m.ConceptoSatComponent,
            ),
    },
    /**
     * Ruta para la sección de estado de cuenta
     * @type {Route}
     * @description Carga el componente EstadoCuentaComponent de forma lazy
     */
    {
        path: 'statement',
        loadComponent: () =>
            import('./estado-cuenta/estado-cuenta.component').then(
                (m) => m.EstadoCuentaComponent,
            ),
    },
    /**
     * Ruta para la sección de facturas
     * @type {Route}
     * @description Carga el componente FacturasComponent de forma lazy
     */
    {
        path: 'invoices',
        loadComponent: () =>
            import('./facturas/facturas.component').then(
                (m) => m.FacturasComponent,
            ),
    },
    /**
     * Ruta para la sección de órdenes de compra
     * @type {Route}
     * @description Carga el componente OrdenesCompraComponent de forma lazy
     */
    {
        path: 'purchase-orders',
        loadComponent: () =>
            import('./ordenes-compra/ordenes-compra.component').then(
                (m) => m.OrdenesCompraComponent,
            ),
    },
    /**
     * Ruta para la sección de complementos de pago
     * @type {Route}
     * @description Carga el componente ComplementosPagoComponent de forma lazy
     */
    {
        path: 'complements',
        loadComponent: () =>
            import('./complementos-pago/complementos-pago.component').then(
                (m) => m.ComplementosPagoComponent,
            ),
    },
]

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

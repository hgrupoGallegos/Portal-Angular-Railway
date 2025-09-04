// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { TablaOrdenesCompraComponent } from './tabla-ordenes-compra/tabla-ordenes-compra.component'
import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core'
import { OrdenCompraComponent } from './orden-compra/orden-compra.component'
import { LoaderComponent } from '@shared/components/loader/loader.component'
import { PurchaseOrder } from '@interfaces/ordenes-compra.interface'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { OrdenesDeCompraService } from './ordenes-compra.service'
import { HelperService } from '@shared/services/helper.service'
import { ActivatedRoute, Router } from '@angular/router'
import { PanelComponent } from '../panel.component'
import { CommonModule } from '@angular/common'

/**
 * Componente para la gestión y visualización de órdenes de compra
 * Inyecta CustomDatatableService para funcionalidad de tabla de datos
 * @class OrdenesCompraComponent
 * @implements {OnInit}
 */
@Component({
    selector: 'app-ordenes-compra',
    imports: [
        PanelComponent,
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        TablaOrdenesCompraComponent,
        OrdenCompraComponent,
        LoaderComponent,
    ],
    templateUrl: './ordenes-compra.component.html',
    styleUrl: './ordenes-compra.component.css',
    encapsulation: ViewEncapsulation.None,
})
export class OrdenesCompraComponent implements OnInit {
    /**
     * Servicios inyectados mediante inject()
     * @private
     */
    public helperService: HelperService = inject(HelperService)
    private purchaseOrderService: OrdenesDeCompraService = inject(
        OrdenesDeCompraService,
    )
    private route: ActivatedRoute = inject(ActivatedRoute)
    private router: Router = inject(Router)

    /**
     * Lista de órdenes de compra
     * @private
     */
    private purchaseOrders: PurchaseOrder[] = []

    /**
     * Activador de carga para mostrar un loader mientras se obtienen los datos
     * @private
     */
    public isActiveLoader: boolean = false

    /**
     * Título del componente
     * @public
     */
    public title = 'Órdenes de compra'

    /**
     * Formulario reactivo para la búsqueda de órdenes de compra
     * @public
     */
    public orderNumber?: string | null = null

    /**
     * Método para mostrar un mensaje inicial al usuario
     * Este mensaje se muestra cuando no hay órdenes de compra disponibles
     * y se le indica al usuario que seleccione un rango de fechas
     * @private
     * @returns {void}
     */
    private showInitialMessage(): void {
        this.helperService.toastAlert({
            title: 'Para consultar tus órdenes de compra, selecciona un rango de fechas',
            icon: 'info',
            timer: 2500,
            timerProgressBar: true,
        })
    }

    private navigateToOrders(): void {
        return void this.router.navigate([], {
            queryParams: { number: null },
            queryParamsHandling: 'merge',
        })
    }

    /**
     * Método para cargar las órdenes de compra
     * Este método se encarga de realizar la petición al servicio para obtener las órdenes de compra
     * y actualiza la lista de órdenes de compra en el componente
     * @private
     * @returns {void}
     */
    private loadPurchaseOrders(): void {
        this.isActiveLoader = true

        this.purchaseOrderService.purchaseOrdersRequest().subscribe({
            next: (response) => {
                this.purchaseOrders =
                    this.purchaseOrderService.formatPurchaseOrders(response)

                this.purchaseOrderService.updatePurchaseOrders(
                    this.purchaseOrders,
                )
            },
            complete: () => {
                this.isActiveLoader = false

                this.route.queryParams.subscribe((qs) => {
                    this.orderNumber = qs['number']

                    if (!this.orderNumber) {
                        this.showInitialMessage()
                        return void this.navigateToOrders()
                    }

                    const order = this.purchaseOrders.find(
                        (order) => order.numero === this.orderNumber,
                    )

                    this.orderNumber = order?.numero ?? null

                    if (!order || !this.orderNumber) {
                        this.showInitialMessage()

                        return void this.navigateToOrders()
                    }
                })
            },
            error: (error) => {
                this.isActiveLoader = false

                console.error('Error al obtener las órdenes de compra:', error)

                this.helperService.toastAlert({
                    title: 'Error, no se pudieron obtener las órdenes de compra',
                    icon: 'error',
                    timer: 2000,
                })
            },
        })
    }

    /**
     * Inicializa el componente
     * @public
     */
    public ngOnInit(): void {
        this.loadPurchaseOrders()
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

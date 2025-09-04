// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    PurchaseOrderData,
    PurchaseOrderDetail,
    PurchaseOrderInvoice,
} from '@interfaces/ordenes-compra.interface'
import { LoaderComponent } from '@shared/components/loader/loader.component'
import { Component, inject, OnDestroy, OnInit } from '@angular/core'
import { OrdenesDeCompraService } from '../ordenes-compra.service'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { HelperService } from '@shared/services/helper.service'
import { AuthService } from '@modules/auth/auth.service'
import { ActivatedRoute, Router } from '@angular/router'
import { CommonModule } from '@angular/common'
import { Subject, takeUntil } from 'rxjs'

@Component({
    selector: 'app-orden-compra',
    imports: [CommonModule, ReactiveFormsModule, FormsModule, LoaderComponent],
    templateUrl: './orden-compra.component.html',
    styleUrl: './orden-compra.component.css',
})
export class OrdenCompraComponent implements OnInit, OnDestroy {
    /**
     * Inyecta el servicio de ordenes de compra
     * @private
     */
    private purchaseOrderService: OrdenesDeCompraService = inject(
        OrdenesDeCompraService,
    )

    /**
     * Inyecta el servicio de helper
     * @private
     */
    private helperService: HelperService = inject(HelperService)

    /**
     * Inyecta el servicio de router
     * @private
     */
    private route: ActivatedRoute = inject(ActivatedRoute)

    /**
     * Inyecta el servicio de autenticación
     * @private
     */
    private authService: AuthService = inject(AuthService)

    /**
     * Inyecta el servicio de router
     * @private
     */
    private router: Router = inject(Router)

    /**
     * Indica si el loader está activo
     * @public
     */
    public isActiveLoader: boolean = false

    /**
     * Variable para destruir el observable
     * @private
     */
    private destroy$ = new Subject<void>()

    /**
     * Variable que contiene el archivo seleccionado
     * @type {File | null}
     * @public
     */
    public selectedFile: File | null = null

    /**
     * Encabezados de la orden de compra
     * @public
     */
    public purchaseOrderDetailHeaders =
        this.purchaseOrderService.getPurchaseOrderDetailHeaders()

    /**
     * Órdenes de compra
     * @public
     * @type {PurchaseOrderData[]}
     * @description Contiene la información de las órdenes de compra
     */
    public purchaseOrder: PurchaseOrderData[] = []

    /**
     * Facturas de la orden de compra
     * @public
     * @type {PurchaseOrderInvoice[]}
     * @description Contiene la información de las facturas de la orden de compra
     */
    public invoices: PurchaseOrderInvoice[] = []

    /**
     * Detalles de la orden de compra
     * @public
     * @type {PurchaseOrderDetail[]}
     * @description Contiene la información de los detalles de la orden de compra
     */
    public purchaseOrderDetails: PurchaseOrderDetail[] = []

    /**
     * @public
     * @type {PurchaseOrderInvoice}
     * @description Contiene la información de la factura de la orden de compra
     */
    public get purchaseOrderInvoice(): PurchaseOrderInvoice {
        const [purchaseOrderInvoice] = this.invoices

        return purchaseOrderInvoice
    }

    /**
     * @public
     * @type {PurchaseOrderData}
     * @description Contiene la información de la orden de compra
     */
    public get purchaseOrderData(): PurchaseOrderData {
        const [purchaseOrderData] = this.purchaseOrder

        return purchaseOrderData
    }

    /**
     * @public
     * @type {boolean}
     * @description Indica si existe información de la orden de compra
     */
    public get existPurchaseOrderData(): boolean {
        return (
            this.purchaseOrderData &&
            Object.keys(this.purchaseOrderData).length > 0
        )
    }

    /**
     * @public
     * @type {string}
     * @description Contiene las condiciones de la orden de compra
     */
    public get conditions(): string {
        return this.purchaseOrderData.condiciones === 1
            ? 'Contra Entrega'
            : `Crédito a ${this.purchaseOrderData.dias} días`
    }

    /**
     * @public
     * @description Existe información de la orden de compra
     * @returns {boolean}
     */
    public get existsInfo(): boolean {
        return (
            this.existPurchaseOrderData &&
            this.purchaseOrderPaymentDetails.length > 0 &&
            this.purchaseOrderDetails.length > 0
        )
    }

    /**
     * @public
     * @description Contiene la información de los pagos de la orden de compra
     */
    public get purchaseOrderPaymentDetails() {
        const paymentData = this.purchaseOrderDetails.map(
            ({
                cantidad,
                precioUnitario,
                iva,
                retencionIva,
                retencionIsr,
                subtotal,
            }) => ({
                cantidad,
                precioUnitario,
                iva,
                retencionIva,
                retencionIsr,
                subtotal,
            }),
        )

        const { porcentajeFlete, porcentajeIva } = this.purchaseOrderData

        const { iva, retencionIsr, retencionIva, subtotal } =
            paymentData.reduce(
                (prev, curr) => ({
                    iva: prev.iva + curr.iva,
                    retencionIva: prev.retencionIva + curr.retencionIva,
                    retencionIsr: prev.retencionIsr + curr.retencionIsr,
                    subtotal: prev.subtotal + curr.subtotal,
                }),
                {
                    iva: 0,
                    retencionIva: 0,
                    retencionIsr: 0,
                    subtotal: 0,
                },
            )

        let montoFlete = 0

        if (porcentajeFlete > 0) {
            const baseFlete = subtotal + iva - retencionIva - retencionIsr

            montoFlete = (baseFlete * porcentajeFlete) / 100
        }

        const IVA = iva + montoFlete * porcentajeIva

        const total = subtotal + IVA - retencionIva - retencionIsr + montoFlete

        return [
            { name: 'SUBTOTAL', value: subtotal },
            { name: 'FLETE', value: montoFlete },
            { name: 'IVA', value: IVA },
            { name: 'Ret. IVA', value: retencionIva },
            { name: 'Ret. ISR', value: retencionIsr },
            { name: 'TOTAL', value: total },
        ]
    }

    /**
     * @public
     * @description Carga las órdenes de compra
     * @param {FormData} formData
     * @returns {void}
     */
    public loadPurchaseOrder(formData: FormData): void {
        this.purchaseOrderService.getPurchaseOrder(formData).subscribe({
            next: (purchaseOrder) => {
                if (purchaseOrder.token.toLowerCase().includes('invalid')) {
                    this.isActiveLoader = false

                    return void this.authService.logoutSession().subscribe({
                        complete: () =>
                            this.helperService.toastAlert({
                                title: 'Sesion Expirada',
                                icon: 'warning',
                                timer: 2000,
                                position: 'top',
                            }),
                    })
                }

                const {
                    datosOrden: { Table: datosOrden },
                    detalleOrden: { Table: detalleOrden },
                    facturas: { Table: facturas },
                } = purchaseOrder

                this.purchaseOrder =
                    this.purchaseOrderService.formatPurchaseOrder(datosOrden)

                this.invoices =
                    this.purchaseOrderService.formatPurchaseOrderInvoice(
                        facturas,
                    )

                this.purchaseOrderDetails =
                    this.purchaseOrderService.formatPurchaseOrderDetail(
                        detalleOrden,
                    )
            },
            complete: () => {
                this.isActiveLoader = false
            },
            error: (err) => {
                this.isActiveLoader = false

                console.error('Error al obtener las órdenes de compra:', err)

                this.helperService.toastAlert({
                    title: 'Error, no se pudieron obtener las órdenes de compra',
                    icon: 'error',
                    timer: 2000,
                })
            },
        })
    }

    /**
     * @public
     * @description Inicializa el componente
     * @returns {void}
     */
    public ngOnInit(): void {
        this.isActiveLoader = true

        this.route.queryParams
            .pipe(takeUntil(this.destroy$))
            .subscribe((params) => {
                const orderNumber = params['number']

                if (!orderNumber) {
                    this.isActiveLoader = false
                    return
                }

                const formData = new FormData()

                formData.append('noorden', orderNumber)

                this.loadPurchaseOrder(formData)
            })
    }

    ngOnDestroy(): void {
        this.destroy$.next()
        this.destroy$.complete()
    }

    public onFileSelected(event: any) {
        const file: File = event.target.files[0]

        this.selectedFile = file ?? null
    }

    public uploadInvoice(): void {}

    public uploadComprobanteEntrega(): void {}

    /**
     * Maneja la acción de validar la selección de subir una factura
     * @public
     */
    private async invoiceValidation(file: any) {
        if (!file) {
            return this.helperService.swal.showValidationMessage(
                'Debes seleccionar un archivo XML',
            )
        }

        if (!file.name.toLowerCase().includes('.xml')) {
            return this.helperService.swal.showValidationMessage(
                'El archivo debe ser un XML',
            )
        }
    }

    public selectInvoice(): void {
        const { value } = this.purchaseOrderPaymentDetails.find(
            (item) => item.name.toLowerCase() === 'total',
        )!

        const config = this.helperService.getConfigModal({
            title: 'Subir Factura',
            confirmButtonText: 'Subir',
            showConfirmButton: true,
            cancelButtonText: 'Cancelar',
            showCancelButton: true,
            width: '50%',
            html: this.purchaseOrderService.getTablePaymentDetailsInvoice({
                items: [
                    {
                        numero: this.purchaseOrderData.numero.toString(),
                        monto: value,
                    },
                ],
                includeTotal: false,
            }),
            input: 'file',
            inputPlaceholder: 'Selecciona un archivo',
            inputAttributes: {
                accept: 'application/xml, text/xml, .xml',
                'aria-label': 'Selecciona un archivo XML',
            },
            preConfirm: async (data) => await this.invoiceValidation(data),
        })

        this.helperService.toastAlert(config, (sweet) => {
            if (!sweet.isConfirmed) {
                return void this.helperService.swal.close()
            }

            console.log('Archivo subido:', sweet.value)
        })
    }

    /**
     * @public
     * @description Regresa a la vista anterior
     * @returns {void}
     */
    public onBack(): void {
        this.router.navigate([], {
            queryParams: { number: null },
            queryParamsHandling: 'merge',
        })
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

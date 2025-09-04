import {
    FormBuilder,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms'
import { PaymentDetailsService } from '@modules/panel/details/payment-details/payment-details.service'
import { CustomDatatableService } from '@shared/services/custom-datatable.service'
import { LoaderComponent } from '@shared/components/loader/loader.component'
import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core'
import { DetailsService } from '@modules/panel/details/details.service'
import { DatatableService } from '@shared/services/datatable.service'
import { StatementDates } from '@interfaces/estado-cuenta.interface'
import { PurchaseOrder } from '@interfaces/ordenes-compra.interface'
import { OrdenesDeCompraService } from '../ordenes-compra.service'
import { DetailsPaymentData } from '@interfaces/details.interface'
import { HelperService } from '@shared/services/helper.service'
import { isAfter, isBefore } from '@formkit/tempo'
import { CommonModule } from '@angular/common'
import { Router } from '@angular/router'
import { OcService } from '@modules/panel/services/order-compa/oc.service'

/**
 * Componente para la gestión y visualización de órdenes de compra
 * Inyecta CustomDatatableService para funcionalidad de tabla de datos
 * @class TablaOrdenesCompraComponent
 * @implements {OnInit}
 */
@Component({
    selector: 'app-tabla-ordenes-compra',
    imports: [CommonModule, FormsModule, ReactiveFormsModule, LoaderComponent],
    templateUrl: './tabla-ordenes-compra.component.html',
    styleUrl: './tabla-ordenes-compra.component.css',
    encapsulation: ViewEncapsulation.None,
})
export class TablaOrdenesCompraComponent implements OnInit {
    /**
     * Servicios inyectados mediante inject()
     * @private
     */
    private purchaseOrderService: OrdenesDeCompraService = inject(
        OrdenesDeCompraService,
    )
    private customDatatableService = inject(
        CustomDatatableService<PurchaseOrder>,
    )
    public helperService: HelperService = inject(HelperService)
    private paymentDetails = inject(PaymentDetailsService)
    private datatableService = inject(DatatableService)
    private detailsService = inject(DetailsService)
    private fb: FormBuilder = inject(FormBuilder)
    private router: Router = inject(Router)
    public ocService =  inject(OcService);

    /**
     * Formulario de fechas para búsqueda de órdenes de compra
     * @public
     */
    public purchaseOrderDatesForm: FormGroup =
        this.createPurchaseOrderDatesForm()

    /**
     * Encabezados de la tabla de órdenes de compra
     * @public
     */
    public purchaseOrderHeaders: string[] =
        this.purchaseOrderService.getPurchaseOrderHeaders()

    /**
     * Órdenes de compra
     * @public
     */
    public purchaseOrders: PurchaseOrder[] = []

    /**
     * Órdenes de compra filtradas
     * @public
     */
    public filteredPurchaseOrders: PurchaseOrder[] = []

    /** Indicador de carga activa */
    public isActiveLoader = false

    /** Indicador de carga de datos */
    public isLoading = false

    /** Número de registros por página */
    public pageSize = 5

    /** Número de página actual */
    public currentPage = 0

    /** Columna actualmente seleccionada para ordenamiento */
    public sortColumn: keyof PurchaseOrder | null = null

    /** Término actual de búsqueda */
    public searchTerm: string = ''

    /** Dirección del ordenamiento actual (ascendente/descendente) */
    public sortDirection: 'asc' | 'desc' | null = null

    /** Órdenes de compra seleccionadas */
    public selectedItems: PurchaseOrder[] = []

    /** Indicador de selección de todos los registros */
    public selectAllChecked: boolean = false

    /** Columnas excluidas para el ordenamiento de la tabla */
    private excludeColumnsForSort = ['Cuenta bancaria', 'Consultar', 'Contacto']

    /** Cuentas bancarias del proveedor */
    private bankAccounts: DetailsPaymentData[] = []

    /**
     * Encabezados de la tabla normalizados
     * @public
     * @readonly
     */
    public headerNormalized: readonly string[] = this.purchaseOrderHeaders.map(
        (header) =>
            header.includes('No. Orden')
                ? 'numero'
                : this.helperService.normalizeText({ text: header }),
    )

    /**
     * Obtiene las fechas del formulario
     * @returns {StatementDates} Fechas de inicio y fin
     */
    public get fechas(): StatementDates {
        return this.purchaseOrderDatesForm.value as StatementDates
    }

    /**
     * Obtiene el texto del botón según el estado del formulario
     * @returns {string}
     */
    public get textButton(): string {
        if (this.isDatesInvalid) {
            return 'Fechas no válidas'
        }

        return this.purchaseOrderDatesForm.invalid
            ? 'Las fechas son requeridas'
            : 'Buscar'
    }

    /**
     * Indica si las fechas han sido tocadas
     * @returns {boolean}
     */
    public get datesTouched(): boolean | undefined {
        return (
            this.purchaseOrderDatesForm.get('fechaFin')?.invalid &&
            this.purchaseOrderDatesForm.get('fechaInicio')?.touched
        )
    }

    /**
     * Verifica si el rango de fechas es válido
     * @returns {boolean}
     */
    public get isDatesInvalid(): boolean {
        const { fechaFin, fechaInicio } = this.fechas

        return isBefore(fechaFin, fechaInicio)
    }

    /**
     * Verifica si las fechas son posteriores a la fecha actual
     * @returns {boolean}
     */
    public get isDatesAfterToday(): boolean {
        const { fechaFin } = this.fechas

        return isAfter(fechaFin, new Date())
    }

    /**
     * Obtiene el total de páginas
     * @returns {number}
     */
    public get totalPages(): number {
        return this.customDatatableService.getTotalPages({
            dataLength: this.filteredPurchaseOrders.length,
            pageSize: this.pageSize,
        })
    }

    /**
     * Obtiene la información de los registros
     * @returns {string}
     */
    public get recordsInfo(): string {
        if (this.filteredPurchaseOrders.length === 0) {
            return 'No hay registros para mostrar'
        }

        const { start, end, total } = this.customDatatableService.getPageData({
            currentPage: this.currentPage,
            pageSize: this.pageSize,
            dataLength: this.filteredPurchaseOrders.length,
        })

        return `Mostrando ${start} - ${end} de ${total} registros`
    }

    /**
     * Obtiene los movimientos paginados
     * @returns {PurchaseOrder[]}
     */
    public get paginatedPurchaseOrders(): PurchaseOrder[] {
        return this.customDatatableService.paginateData({
            data: this.filteredPurchaseOrders,
            currentPage: this.currentPage,
            pageSize: this.pageSize,
        })
    }

    /**
     * Obtiene el formulario de fechas para búsqueda de órdenes de compra
     * @returns {FormGroup}
     */
    private createPurchaseOrderDatesForm(): FormGroup {
        return this.fb.group({
            fechaInicio: ['', [Validators.required]],
            fechaFin: ['', [Validators.required]],
        })
    }

    /**
     * Actualiza el estado del checkbox "seleccionar todos" basado en las selecciones actuales
     * @private
     */
    private updateSelectAllCheckboxState(): void {
        const currentPageItems = this.filteredPurchaseOrders

        const allCurrentPageItemsSelected = currentPageItems.every((item) =>
            this.isItemSelected(item),
        )

        this.selectAllChecked =
            currentPageItems.length > 0 && allCurrentPageItemsSelected
    }

    /**
     * Realiza la petición de órdenes de compra
     * @public
     */
    public loadPurchaseOrders(): void {
        this.purchaseOrderService.purchaseOrder$.subscribe((purchaseOrders) => {
            if (purchaseOrders.length > 0) {
                this.purchaseOrders = purchaseOrders

                this.filteredPurchaseOrders = [...this.purchaseOrders]

                const bankAccounts = localStorage.getItem(
                    'details.bankAccounts',
                )

                this.bankAccounts = bankAccounts ? JSON.parse(bankAccounts) : []

                if (!bankAccounts || this.bankAccounts.length === 0) {
                    this.detailsService.detailRequest().subscribe({
                        next: (response) => {
                            this.bankAccounts =
                                this.paymentDetails.formatPaymentDetails(
                                    response.datosPago.Table,
                                )
                        },
                    })
                }
            }
        })
    }

    /**
     * Inicializa el componente
     * @public
     */
    public ngOnInit(): void {
        this.loadPurchaseOrders()
    }

    /**
     * Realiza la búsqueda de órdenes de compra
     * @public
     */
    public changePage(newPage: number): void {
        this.currentPage = newPage

        // Actualizar el estado del checkbox "seleccionar todos" al cambiar de página
        this.updateSelectAllCheckboxState()
    }

    /**
     * Maneja el evento de búsqueda en la tabla de órdenes de compra
     * @param {Event} event Evento de búsqueda
     * @public
     */
    public searchInputEvent(event: Event): void {
        this.filteredPurchaseOrders = this.customDatatableService.filterData({
            target: event.target as HTMLInputElement,
            data: this.purchaseOrders,
            columnsToFilter: ['numero'],
        })

        this.changePage(0)
    }

    /**
     * Verifica si una columna es ordenable
     * @param {string} column Nombre de la columna
     * @returns {boolean}
     * @public
     */
    public isSortable(column: string): boolean {
        return this.customDatatableService.isSortableColumn({
            exludeColumns: this.excludeColumnsForSort,
            column,
        })
    }

    /**
     * Ordena los datos de la tabla de órdenes de compra
     * @param {string} column Nombre de la columna
     * @public
     */
    public sortDataEvent(column: string): void {
        if (
            !this.isSortable(column) ||
            this.filteredPurchaseOrders.length === 0
        )
            return

        const columnNormalized = column.includes('No. Orden')
            ? 'numero'
            : this.helperService.normalizeText({ text: column })

        const { data, sortColumn, sortDirection } =
            this.customDatatableService.sortData({
                column: columnNormalized as keyof PurchaseOrder,
                data: this.purchaseOrders,
                sortColumn: this.sortColumn,
                sortDirection: this.sortDirection,
            })

        this.filteredPurchaseOrders = data

        this.sortColumn = sortColumn
        this.sortDirection = sortDirection
    }

    /**
     * Verifica si una orden de compra está autorizada
     * @param {string} estatus de Orden de compra
     * @returns {boolean}
     * @public
     */
    public isAuthorized(estatus: string): boolean {
        return estatus.toLowerCase().includes('autorizada')
    }

    /**
     * Maneja la selección de todas las órdenes de compra
     * @param {Event} event Evento del checkbox
     * @public
     */
    public onClickSelectAllCheckBox(event: Event): void {
        const target = event.target as HTMLInputElement

        this.selectAllChecked = target.checked

        this.selectedItems = this.selectAllChecked
            ? [...this.filteredPurchaseOrders]
            : []
    }

    /**
     * Verifica si una orden de compra está seleccionada
     * @param {PurchaseOrder} item Orden de compra a verificar
     * @returns {boolean} True si está seleccionada, false en caso contrario
     * @public
     */
    public isItemSelected(item: PurchaseOrder): boolean {
        return this.selectedItems.some(
            (selectedItem) => selectedItem.numero === item.numero,
        )
    }

    /**
     * Maneja la selección individual de una orden de compra
     * @param {Event} event Evento del checkbox
     * @param {PurchaseOrder} item Orden de compra seleccionada
     * @public
     */
    public onSelectItem(item: PurchaseOrder, event: Event): void {
        const target = event.target as HTMLInputElement

        if (!target.checked) {
            // Remover el elemento de los seleccionados
            this.selectedItems = this.selectedItems.filter(
                (selectedItem) => selectedItem.numero !== item.numero,
            )

            return void this.updateSelectAllCheckboxState()
        }

        // Agregar el elemento a los seleccionados si no existe
        if (!this.isItemSelected(item)) {
            this.selectedItems.push(item)
        }

        // Actualizar estado del checkbox "seleccionar todos" según la selección actual
        this.updateSelectAllCheckboxState()
    }

    /**
     * Maneja la acción de validar la selección de subir una factura
     * @public
     */
    private async invoiceValidation(file: File): Promise<void> {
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

    public uploadInvoice(): void {}

    /**
     * Maneja la acción de subir una factura
     * @public
     */
    public selectInvoice(): void {
        if (this.selectedItems.length === 0) {
            return void this.helperService.toastAlert({
                title: 'Favor de seleccionar al menos una orden de compra',
                icon: 'error',
                timer: 2000,
            })
        }

        const config = this.helperService.getConfigModal({
            title: 'Subir Factura',
            confirmButtonText: 'Subir',
            showConfirmButton: true,
            cancelButtonText: 'Cancelar',
            showCancelButton: true,
            width: '50%',
            html: this.purchaseOrderService.getTablePaymentDetailsInvoice({
                items: this.selectedItems,
                includeTotal: true,
            }),
            input: 'file',
            inputPlaceholder: 'Selecciona un archivo XML',
            inputAttributes: {
                accept: 'application/xml, text/xml, .xml',
                'aria-label': 'Selecciona un archivo XML',
            },
            preConfirm: async (data) =>{
                console.log({data});
                await this.invoiceValidation(data)
            } 
            
        })
        
        // TODO: Implementar la lógica para guardar la factura con las órdenes de compra seleccionadas
        this.helperService.toastAlert(config, async (sweet) => {
            if (!sweet.isConfirmed) {
                return void this.helperService.swal.close()
            }

            console.log('Archivo subido:', sweet)
            console.log('ordenes', this.selectedItems)
            const res = this.ocService.upXml(sweet,this.selectedItems)
            console.log(res)
            
        })


    }

    /**
     * Maneja la acción de validar la selección de cuenta bancaria
     * @public
     */
    private async bankValidation(data: any) {
        if (!data) {
            return this.helperService.swal.showValidationMessage(
                'La cuenta es requerida',
            )
        }
    }

    /**
     * Maneja la acción de procesar la consulta de cuenta bancaria
     * @param {any} result Resultado de la consulta
     * @private
     */
    private bankProcess({
        result,
        numero,
    }: {
        result: any
        numero: string
    }): void {
        if (!result.isConfirmed) {
            return this.helperService.swal.close()
        }

        const selectedAccount = this.bankAccounts.find(
            (account) => account.cuenta === result.value,
        )

        if (!selectedAccount) {
            return void this.helperService.toastAlert({
                title: 'Error',
                text: 'No se encontró la cuenta bancaria seleccionada',
                icon: 'error',
                timer: 2000,
            })
        }

        this.purchaseOrderService
            .changeBankAccountRequst({
                cuenta: selectedAccount.cuenta,
                orden: numero,
            })
            .subscribe({
                complete: () => {
                    this.helperService.toastAlert({
                        title: 'La cuenta bancaria ha sido cambiada exitosamente',
                        text: `Número de cuenta: ${selectedAccount.cuenta}`,
                        icon: 'success',
                        timer: 2500,
                    })
                },
                error: (error) => {
                    console.error('Error al cambiar la cuenta bancaria:', error)

                    this.helperService.toastAlert({
                        title: 'Error',
                        text: 'Algo salió mal, intenta de nuevo',
                        icon: 'error',
                        timer: 2000,
                    })
                },
            })
    }

    /**
     * Maneja la acción de consultar una cuenta bancaria
     * @param {string} numero Número de orden de compra
     * @public
     */
    public bankAccount(numero: string): void {
        let options: { [key: string]: string } = {}

        const placeholder =
            this.bankAccounts.length === 0
                ? 'Sin cuentas bancarias disponibles'
                : 'Seleccione una cuenta bancaria'

        const bank = this.bankAccounts.find((acc) => acc.preferente)

        this.bankAccounts.forEach((account) => {
            options[account.cuenta] = account.cuenta
        })

        const config = this.helperService.getConfigModal({
            title: 'Consulta de cuenta bancaria',
            text: `Número de órden: ${numero}`,
            confirmButtonText: 'Aplicar',
            showConfirmButton: true,
            cancelButtonText: 'Cancelar',
            showCancelButton: true,
            input: 'select',
            inputPlaceholder: placeholder,
            inputOptions: options,
            inputValue: bank?.cuenta ?? null,
            preConfirm: async (data) => await this.bankValidation(data),
        })

        this.helperService.toastAlert(config, (result) =>
            this.bankProcess({ result, numero }),
        )
    }

    /**
     * Maneja la acción de redirigir a la orden de compra
     * @param purchaseorderNumber Número de orden de compra
     * @param route Ruta a la que se redirige
     * @param prop Propiedad a la que se asigna el número de orden de compra
     * @public
     */
    public onClickRedirectPurchaseOrder({
        purchaseorderNumber,
        route,
        prop,
    }: {
        purchaseorderNumber: string
        route: string
        prop: string
    }): void {
        const redirect = () =>
            this.router.navigate([route], {
                queryParams: {
                    [prop]: purchaseorderNumber,
                },
            })

        if (!route.includes('contact')) {
            return void redirect()
        }

        this.isActiveLoader = true

        setTimeout(() => {
            this.isActiveLoader = false

            redirect()
        }, 250)
    }

    /**
     * Maneja la acción para filtrar órdenes de compra por fechas
     * @public
     */
    public findByDates(): void {
        this.isLoading = true

        if (this.isDatesInvalid) {
            this.isLoading = false

            return void this.helperService.toastAlert({
                title: 'Rango de fechas no válido, intente de nuevo',
                icon: 'error',
                timer: 2000,
            })
        }

        if (this.isDatesAfterToday) {
            this.isLoading = false

            return void this.helperService.toastAlert({
                title: 'Favor de seleccionar una fecha anterior al día de hoy',
                icon: 'error',
                timer: 2000,
            })
        }

        const { fechaInicio, fechaFin } = this.fechas

        setTimeout(() => {
            this.isLoading = false

            this.isActiveLoader = true

            setTimeout(() => {
                this.filteredPurchaseOrders =
                    this.datatableService.filterDataByRangeDate({
                        fechaInicio,
                        fechaFin,
                        data: this.purchaseOrders,
                    })

                this.changePage(0)

                this.isActiveLoader = false
            }, 1500)
        }, 1000)
    }
}

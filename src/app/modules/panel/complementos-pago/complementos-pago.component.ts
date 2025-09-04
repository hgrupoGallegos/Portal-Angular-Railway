// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    ReactiveFormsModule,
    FormsModule,
    FormGroup,
    FormBuilder,
    Validators,
} from '@angular/forms'
import { CustomDatatableService } from '@shared/services/custom-datatable.service'
import { LoaderComponent } from '@shared/components/loader/loader.component'
import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core'
import { PaymentComplement } from '@interfaces/complementos-pago.interface'
import { ComplementosDePagoService } from './complementos-pago.service'
import { StatementDates } from '@interfaces/estado-cuenta.interface'
import { HelperService } from '@shared/services/helper.service'
import { PanelComponent } from '../panel.component'
import { CommonModule } from '@angular/common'
import { isAfter, isBefore } from '@formkit/tempo'
import { Router } from '@angular/router'

/**
 * Componente para la gestión y visualización de complementos de pago
 * Inyecta CustomDatatableService para funcionalidad de tabla de datos
 * @class ComplementosPagoComponent
 * @implements {OnInit}
 */
@Component({
    selector: 'app-complementos-pago',
    imports: [
        PanelComponent,
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        LoaderComponent,
    ],
    templateUrl: './complementos-pago.component.html',
    styleUrl: './complementos-pago.component.css',
    encapsulation: ViewEncapsulation.None,
})
export class ComplementosPagoComponent implements OnInit {
    /**
     * Servicios inyectados mediante inject()
     * @private
     */
    private paymentComplementService: ComplementosDePagoService = inject(
        ComplementosDePagoService,
    )
    private customDatatableService = inject(
        CustomDatatableService<PaymentComplement>,
    )
    public helperService: HelperService = inject(HelperService)
    private fb: FormBuilder = inject(FormBuilder)
    private router: Router = inject(Router)

    /**
     * Título del componente
     * @public
     */
    public title = 'Complementos de Pago'

    /**
     * Formulario de fechas para búsqueda de complementos de pago
     * @public
     */
    public paymentComplementDatesForm: FormGroup =
        this.createPaymentComplementDatesForm()

    /**
     * Encabezados de la tabla de complementos de pago
     * @public
     * @returns {string[]}
     */
    public paymentComplementHeaders: string[] =
        this.paymentComplementService.getPaymentComplementHeaders()

    /**
     * Lista de complementos de pago
     * @public
     */
    public paymentComplements: PaymentComplement[] = []

    /**
     * Activador de carga para mostrar un loader mientras se obtienen los datos
     * @private
     */
    public isActiveLoader: boolean = false

    /**
     * Lista de complementos de pago filtrados
     * @public
     */
    public filteredPaymentComplement: PaymentComplement[] = [
        ...this.paymentComplements,
    ]

    /** Columnas excluidas para el ordenamiento de la tabla */
    private excludeColumnsForSort = ['Facturas', 'Contacto']

    /** Indicador de carga de datos */
    public isLoading = false

    /** Número de registros por página */
    public pageSize = 5

    /** Número de página actual */
    public currentPage = 0

    /** Columna actualmente seleccionada para ordenamiento */
    public sortColumn: keyof PaymentComplement | null = null

    /** Término actual de búsqueda */
    public searchTerm: string = ''

    /** Dirección del ordenamiento actual (ascendente/descendente) */
    public sortDirection: 'asc' | 'desc' | null = null

    /** Órdenes de compra seleccionadas */
    public selectedItems: PaymentComplement[] = []

    /** Indicador de selección de todos los registros */
    public selectAllChecked: boolean = false

    /** Indicador de selección de todos los registros */
    public expandedComplement: string | null = null

    /**
     * Encabezados de la tabla normalizados
     * @public
     * @readonly
     */
    public headerNormalized: readonly string[] =
        this.paymentComplementHeaders.map((header) =>
            header.includes('Número de Pago')
                ? 'numero'
                : this.helperService.normalizeText({ text: header }),
        )

    /**
     * Devuelve el formulario de fechas
     * @returns {StatementDates}
     * @public
     */
    public get fechas(): StatementDates {
        return this.paymentComplementDatesForm.value as StatementDates
    }

    /**
     * Devuelve el texto del botón de búsqueda
     * @returns {string}
     * @public
     */
    public get textButton(): string {
        if (this.isDatesInvalid) {
            return 'Fechas no válidas'
        }

        return this.paymentComplementDatesForm.invalid
            ? 'Las fechas son requeridas'
            : 'Buscar'
    }

    /**
     * Devuelve el texto del botón de búsqueda
     * @returns {boolean | undefined}
     * @public
     */
    public get datesTouched(): boolean | undefined {
        return (
            this.paymentComplementDatesForm.get('fechaFin')?.invalid &&
            this.paymentComplementDatesForm.get('fechaInicio')?.touched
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
            dataLength: this.filteredPaymentComplement.length,
            pageSize: this.pageSize,
        })
    }

    /**
     * Obtiene la información de los registros
     * @returns {string}
     */
    public get recordsInfo(): string {
        if (this.filteredPaymentComplement.length === 0) {
            return 'No hay registros para mostrar'
        }

        const { start, end, total } = this.customDatatableService.getPageData({
            currentPage: this.currentPage,
            pageSize: this.pageSize,
            dataLength: this.filteredPaymentComplement.length,
        })

        return `Mostrando ${start} - ${end} de ${total} registros`
    }

    /**
     * Obtiene los movimientos paginados
     * @returns {PaymentComplement[]}
     */
    public get paginatedPaymentComplements(): PaymentComplement[] {
        return this.customDatatableService.paginateData({
            data: this.filteredPaymentComplement,
            currentPage: this.currentPage,
            pageSize: this.pageSize,
        })
    }

    /**
     * Define el formulario de fechas
     * @private
     * @returns {FormGroup}
     */
    private createPaymentComplementDatesForm(): FormGroup {
        return this.fb.group({
            fechaInicio: ['', [Validators.required]],
            fechaFin: ['', [Validators.required]],
        })
    }

    /**
     * Muestra un mensaje inicial si no hay complementos de pago
     * @private
     * @returns {void}
     */
    private showInitialMessage(): void {
        if (this.paymentComplements.length === 0) {
            this.helperService.toastAlert({
                title: 'Para consultar sus complementos de pago, seleccione un rango de fechas',
                icon: 'info',
                timer: 2500,
                timerProgressBar: true,
            })
        }
    }

    /**
     * Inicializador del componente
     * @public
     */
    public ngOnInit(): void {
        this.showInitialMessage()
    }

    /**
     * Maneja el evento para cambiar la página de la tabla
     * @public
     */
    public changePage(newPage: number): void {
        this.currentPage = newPage

        // Actualizar el estado del checkbox "seleccionar todos" al cambiar de página
        this.updateSelectAllCheckboxState()
    }

    /**
     * Actualiza el estado del checkbox "seleccionar todos" basado en las selecciones actuales
     * @private
     */
    private updateSelectAllCheckboxState(): void {
        const currentPageItems = this.paginatedPaymentComplements

        const allCurrentPageItemsSelected = currentPageItems.every((item) =>
            this.isItemSelected(item),
        )

        this.selectAllChecked =
            currentPageItems.length > 0 && allCurrentPageItemsSelected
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
            ? [...this.paymentComplements]
            : []
    }

    /**
     * Verifica si una orden de compra está seleccionada
     * @param {PaymentComplement} item Orden de compra a verificar
     * @returns {boolean} True si está seleccionada, false en caso contrario
     * @public
     */
    public isItemSelected(item: PaymentComplement): boolean {
        return this.selectedItems.some(
            (selectedItem) => selectedItem.numero === item.numero,
        )
    }

    /**
     * Maneja la selección individual de una orden de compra
     * @param {Event} event Evento del checkbox
     * @param {PaymentComplement} item Orden de compra seleccionada
     * @public
     */
    public onSelectItem(item: PaymentComplement, event: Event): void {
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
     * Maneja la acción de validar la selección de subir un complemento de pago
     * @public
     */
    private async paymentComplementValidation(file: File): Promise<void> {
        if (!file || !file.name.toLowerCase().includes('.xml')) {
            return this.helperService.swal.showValidationMessage(
                'Debes seleccionar un archivo XML',
            )
        }
    }

    public selectComplement(): void {
        if (this.selectedItems.length === 0) {
            return void this.helperService.toastAlert({
                title: 'No hay complementos de pago seleccionados',
                icon: 'success',
                timer: 2000,
            })
        }

        const config = this.helperService.getConfigModal({
            title: 'Seleccionar complemento de pago',
            confirmButtonText: 'Subir',
            showConfirmButton: true,
            cancelButtonText: 'Cancelar',
            showCancelButton: true,
            width: '50%',
            html: this.paymentComplementService.getTablePaymentComplements(
                this.selectedItems,
            ),
            input: 'file',
            inputPlaceholder: 'Selecciona un archivo XML',
            inputAttributes: {
                accept: 'application/xml, text/xml, .xml',
                'aria-label': 'Selecciona un archivo XML',
            },
            preConfirm: async (data) =>
                await this.paymentComplementValidation(data),
        })

        // TODO: Implementar la lógica para guardar la factura con las órdenes de compra seleccionadas
        this.helperService.toastAlert(config, (sweet) => {
            if (!sweet.isConfirmed) {
                return void this.helperService.swal.close()
            }

            console.log('Archivo subido:', sweet.value)
        })
    }

    /**
     * Maneja el despliegue de la tabla de facturas de un complemento de pago
     * @param {string} complementNumber Orden de compra seleccionada
     * @public
     */
    public toggleInvoice(complementNumber: string): void {
        this.expandedComplement =
            this.expandedComplement === complementNumber
                ? null
                : complementNumber
    }

    /**
     * Maneja el evento de búsqueda en la tabla de órdenes de compra
     * @param {Event} event Evento de búsqueda
     * @public
     */
    public searchInputEvent(event: Event): void {
        this.filteredPaymentComplement = this.customDatatableService.filterData(
            {
                target: event.target as HTMLInputElement,
                data: this.paymentComplements,
                columnsToFilter: ['numero'],
            },
        )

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

    public sortDataEvent(column: string): void {
        if (
            !this.isSortable(column) ||
            this.filteredPaymentComplement.length === 0
        )
            return

        const columnNormalized = column.includes('Número de Pago')
            ? 'numero'
            : this.helperService.normalizeText({ text: column })

        const { data, sortColumn, sortDirection } =
            this.customDatatableService.sortData({
                column: columnNormalized as keyof PaymentComplement,
                data: this.paymentComplements,
                sortColumn: this.sortColumn,
                sortDirection: this.sortDirection,
            })

        this.filteredPaymentComplement = data

        this.sortColumn = sortColumn
        this.sortDirection = sortDirection
    }

    /**
     * Maneja la acción de redirigir a la orden de compra
     * @param purchaseorderNumber Número de orden de compra
     * @param route Ruta a la que se redirige
     * @param prop Propiedad a la que se asigna el número de orden de compra
     * @public
     */
    public redirectToContact({
        complementNumber,
        prop,
    }: {
        complementNumber: string
        prop: string
    }): void {
        this.isActiveLoader = true

        setTimeout(() => {
            this.isActiveLoader = false

            this.router.navigate(['/contact'], {
                queryParams: {
                    [prop]: complementNumber,
                },
            })
        }, 250)
    }

    /**
     * Maneja la acción de búsqueda de complementos de pago por fechas
     * @public
     */
    public findByDates() {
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

        this.isLoading = false

        this.isActiveLoader = true

        const { fechaInicio, fechaFin } = this.fechas

        this.paymentComplementService
            .getPaymentComplementsRequest({
                fecha_inicio: fechaInicio,
                fecha_fin: fechaFin,
            })
            .subscribe({
                next: (response) => {
                    const { done, autenticado, pagos } = response

                    if (!done || !autenticado) {
                        this.isActiveLoader = false

                        return void this.helperService.toastAlert({
                            title: 'Error al consultar los complementos de pago',
                            icon: 'error',
                            timer: 2000,
                        })
                    }

                    this.paymentComplements =
                        this.paymentComplementService.formatPaymentComplements(
                            pagos,
                        )

                    this.filteredPaymentComplement = [
                        ...this.paymentComplements,
                    ]
                },
                error: () => {
                    this.isLoading = false
                    this.isActiveLoader = false

                    this.helperService.toastAlert({
                        title: 'Error al consultar los complementos de pago',
                        icon: 'error',
                        timer: 2000,
                    })
                },
                complete: () => {
                    this.isLoading = false
                    this.isActiveLoader = false
                },
            })
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

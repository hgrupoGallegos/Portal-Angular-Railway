// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    AfterViewInit,
    Component,
    ElementRef,
    inject,
    OnDestroy,
    OnInit,
    ViewChild,
} from '@angular/core'
import { DetailsPaymentData } from '@shared/interfaces/details.interface'
import { DatatableService } from '@shared/services/datatable.service'
import { PaymentDetailsService } from './payment-details.service'
import { DetailsService } from '../details.service'
import { CommonModule } from '@angular/common'
import { DataTable } from 'simple-datatables'

/**
 * Componente de Detalles de Pago
 * @class PaymentDetailsComponent
 * @implements {AfterViewInit}
 * @implements {OnDestroy}
 * @implements {OnInit}
 * @description Gestiona y muestra la información de detalles de pago del proveedor
 * utilizando una tabla de datos interactiva con funcionalidades de búsqueda,
 * paginación y ordenamiento.
 */
@Component({
    selector: 'app-payment-details',
    imports: [CommonModule],
    templateUrl: './payment-details.component.html',
    styleUrl: './payment-details.component.css',
})
export class PaymentDetailsComponent
    implements AfterViewInit, OnDestroy, OnInit
{
    /**
     * Servicios inyectados para la gestión de datos y tabla
     * @private
     */
    private paymentDetailsService: PaymentDetailsService = inject(
        PaymentDetailsService,
    )
    private dataTableService: DatatableService = inject(DatatableService)
    private detailsService: DetailsService = inject(DetailsService)

    /**
     * Datos y configuración de la tabla
     * @public
     */
    public tableHeaders: string[] = this.paymentDetailsService.getTableHeaders()
    public allPaymentDetails: DetailsPaymentData[] = []

    /**
     * Referencia al elemento HTML de la tabla
     * @private
     */
    @ViewChild('paymentTable') paymentTable!: ElementRef<HTMLTableElement>

    /**
     * Instancia de DataTable
     * @private
     */
    private dt!: DataTable

    /**
     * Inicializa el componente y suscribe a los cambios en los detalles de pago
     * @public
     * @implements OnInit
     */
    public ngOnInit(): void {
        this.detailsService.paymentDetails$.subscribe((element) => {
            this.allPaymentDetails = element
        })

        this.isSortable()
    }

    /**
     * Determina si una columna específica o toda la tabla es ordenable
     * @public
     * @param {string} [header] - Encabezado de columna opcional para verificar
     * @returns {boolean} true si la columna o tabla es ordenable
     * @description Excluye específicamente la columna 'Preferente' del ordenamiento
     */
    public isSortable(header?: string): boolean {
        return this.dataTableService.isSortable({
            header,
            toExclude: ['Preferente'],
            data: this.allPaymentDetails,
        })
    }

    /**
     * Configura la tabla después de que la vista se ha inicializado
     * @public
     * @implements AfterViewInit
     */
    public ngAfterViewInit(): void {
        this.initializeDataTable()
    }

    /**
     * Limpia los recursos al destruir el componente
     * @public
     * @implements OnDestroy
     */
    public ngOnDestroy(): void {
        this.destroyTable()
    }

    /**
     * Inicializa la tabla de datos con la configuración especificada
     * @public
     * @description Configura una nueva instancia de DataTable con:
     * - Búsqueda habilitada
     * - 5 registros por página
     * - Selector de registros por página deshabilitado
     * - Ordenamiento condicional
     * - Paginación habilitada
     */
    public initializeDataTable(): void {
        this.destroyTable()

        const sortable = this.dataTableService.isSortable({
            data: this.allPaymentDetails,
        })

        this.dt = this.dataTableService.createDataTable({
            htmlElementTable: this.paymentTable.nativeElement,
            searchable: true,
            perPage: 5,
            perPageSelect: false,
            sortable,
            paging: true,
        })
    }

    /**
     * Destruye la instancia actual de la tabla
     * @public
     * @description Limpia los recursos de la tabla si existe una instancia
     */
    public destroyTable(): void {
        if (this.dt) this.dt.destroy()
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

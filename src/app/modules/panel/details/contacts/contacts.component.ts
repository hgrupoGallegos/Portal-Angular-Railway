// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    AfterViewInit,
    Component,
    ElementRef,
    inject,
    OnDestroy,
    OnInit,
    ViewChild,
    ViewEncapsulation,
} from '@angular/core'
import { DatatableService } from '@shared/services/datatable.service'
import { DetailsContact } from '@interfaces/details.interface'
import { ContactsService } from './contacts.service'
import { CommonModule } from '@angular/common'
import { DataTable } from 'simple-datatables'
import { DetailsService } from '../details.service'

/**
 * Componente de Gestión de Contactos
 * @class ContactsComponent
 * @implements {AfterViewInit}
 * @implements {OnDestroy}
 * @implements {OnInit}
 * @description Gestiona la visualización y manipulación de la lista de contactos
 * del proveedor utilizando una tabla de datos interactiva con funcionalidades
 * de búsqueda, paginación y ordenamiento.
 */
@Component({
    selector: 'app-contacts',
    imports: [CommonModule],
    templateUrl: './contacts.component.html',
    styleUrl: './contacts.component.css',
    encapsulation: ViewEncapsulation.None,
})
export class ContactsComponent implements AfterViewInit, OnDestroy, OnInit {
    /**
     * Servicios inyectados para la gestión de contactos y tablas
     * @private
     */
    private contactService: ContactsService = inject(ContactsService)
    private dataTableService: DatatableService = inject(DatatableService)
    private detailsService: DetailsService = inject(DetailsService)

    /**
     * Encabezados de la tabla de contactos
     * @public
     * @type {string[]}
     */
    public tableHeaders: string[] = this.contactService.getTableHeaders()

    /**
     * Lista completa de contactos del proveedor
     * @public
     * @type {DetailsContact[]}
     */
    public allContacts: DetailsContact[] = []

    /**
     * Indica si la tabla permite ordenamiento
     * @public
     * @type {boolean}
     * @description Se habilita solo cuando hay más de un contacto
     */
    public isSortable: boolean = false

    /**
     * Referencia al elemento HTML de la tabla
     * @private
     */
    @ViewChild('contactsTable') contactsTable!: ElementRef<HTMLTableElement>

    /**
     * Instancia de DataTable para gestionar la tabla
     * @private
     */
    private dt!: DataTable

    /**
     * Inicializa el componente y configura los contactos
     * @public
     * @implements OnInit
     * @description Suscribe a los cambios en la lista de contactos y
     * determina si la tabla debe ser ordenable
     */
    public ngOnInit(): void {
        this.detailsService.contacts$.subscribe((element) => {
            this.allContacts = element
        })

        this.isSortable = this.allContacts.length > 1
    }

    /**
     * Elimina la instancia actual de DataTable
     * @private
     * @description Limpia los recursos de la tabla antes de su reinicialización
     * o destrucción del componente
     */
    private deleteDataTable(): void {
        if (this.dt) this.dt.destroy()
    }

    /**
     * Configura la tabla de datos después de que la vista se ha inicializado
     * @public
     * @implements AfterViewInit
     * @description Inicializa la tabla con configuraciones de búsqueda,
     * paginación y ordenamiento
     */
    public ngAfterViewInit(): void {
        this.deleteDataTable()

        this.dt = this.dataTableService.createDataTable({
            htmlElementTable: this.contactsTable.nativeElement,
            searchable: true,
            perPage: 5,
            perPageSelect: false,
            sortable: this.isSortable,
            paging: true,
        })
    }

    /**
     * Limpia los recursos al destruir el componente
     * @public
     * @implements OnDestroy
     * @description Asegura la correcta liberación de recursos
     * eliminando la instancia de DataTable
     */
    public ngOnDestroy(): void {
        this.deleteDataTable()
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

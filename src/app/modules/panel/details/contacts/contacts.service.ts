// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { DetailsContact } from '@interfaces/details.interface'
import { HelperService } from '@shared/services/helper.service'
import { inject, Injectable } from '@angular/core'

/**
 * Servicio de Gestión de Contactos
 * @class ContactsService
 * @description Proporciona funcionalidades para el formateo y manipulación
 * de datos de contactos del proveedor, incluyendo la gestión de encabezados
 * de tabla y normalización de datos.
 */
@Injectable({
    providedIn: 'root',
})
export class ContactsService {
    /**
     * Encabezados para la tabla de contactos
     * @private
     * @type {string[]}
     * @description Define los títulos de columnas para la visualización
     * de contactos en formato tabular
     */
    private tableHeaders: string[] = [
        'Tipo de Contacto',
        'Nombre',
        'Teléfono',
        'Celular',
        'Otro Celular',
        'Correo Electrónico',
    ]

    /**
     * Servicio de utilidades para el manejo de datos
     * @private
     */
    private helperService: HelperService = inject(HelperService)

    /**
     * Formatea los datos crudos de contactos al formato requerido
     * @public
     * @param {any[]} contacts - Array de contactos sin procesar
     * @returns {DetailsContact[]} Array de contactos formateados y normalizados
     * @description Transforma los datos de contactos, realizando:
     * - Limpieza de espacios en blanco
     * - Normalización de campos vacíos
     * - Estructuración según la interfaz DetailsContact
     *
     * @example
     * // Entrada esperada
     * const rawContacts = [{
     *   tipo: "Administrativo ",
     *   nombre: "Juan Pérez ",
     *   tel: "5555555555",
     *   movil: "5555555555",
     *   otro: "",
     *   email: "juan@ejemplo.com "
     * }];
     *
     * // Uso
     * const formattedContacts = contactsService.formatContacts(rawContacts);
     */
    public formatContacts(contacts: any[]): DetailsContact[] {
        const detailContacts = contacts.map((contact: any) => ({
            tipoContacto: contact.tipo.trim(),
            nombre: contact.nombre.trim(),
            telefono: contact.tel,
            celular: contact.movil,
            otroCelular: contact.otro.trim(),
            email: contact.email.trim(),
        }))

        return detailContacts.map((contact) =>
            this.helperService.replaceEmptyStrings(contact),
        )
    }

    /**
     * Obtiene los encabezados de la tabla de contactos
     * @public
     * @returns {string[]} Copia del array de encabezados de la tabla
     * @description Retorna una copia del array de encabezados para evitar
     * modificaciones accidentales del array original
     */
    public getTableHeaders(): string[] {
        return [...this.tableHeaders]
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

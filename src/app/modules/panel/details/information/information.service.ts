// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { DetailsInformation } from '@interfaces/details.interface'
import { HelperService } from '@shared/services/helper.service'
import { inject, Injectable } from '@angular/core'

/**
 * Servicio de Gestión de Información
 * @class InformationService
 * @description Proporciona funcionalidades para el formateo y transformación
 * de los datos de información general del proveedor, incluyendo datos
 * personales, fiscales y de contacto.
 */
@Injectable({
    providedIn: 'root',
})
export class InformationService {
    /**
     * Servicio de utilidades para el manejo de datos
     * @private
     */
    private helperService: HelperService = inject(HelperService)

    /**
     * Formatea los datos crudos de información al formato requerido
     * @public
     * @param {any} info - Objeto con datos sin procesar del proveedor
     * @returns {DetailsInformation} Objeto formateado con la información del proveedor
     * @description Transforma y normaliza los datos del proveedor, realizando:
     * - Conversión de tipo de persona (1 = física, otro = moral)
     * - Limpieza de espacios en blanco en todos los campos
     * - Formateo de campos numéricos a string
     * - Normalización de campos vacíos
     *
     * @example
     * // Entrada esperada
     * const rawInfo = {
     *   clave: 12345,
     *   tipopersona: 1,
     *   rfc: "XXXX999999XX9 ",
     *   curp: "XXXX999999XXXXXX99 ",
     *   nombre: "Juan ",
     *   apaterno: "Pérez ",
     *   amaterno: "López ",
     *   razonsocial: "Empresa SA de CV ",
     *   direccion: "Calle 123 ",
     *   colonia: "Centro ",
     *   cp: 12345,
     *   ciudad: "Ciudad ",
     *   estado: "Estado ",
     *   email: "correo@ejemplo.com "
     * };
     *
     * // Uso
     * const formattedInfo = informationService.formatInformation(rawInfo);
     */
    public formatInformation(info: any): DetailsInformation {
        const infoDetails: DetailsInformation = {
            clave: info.clave.toString().trim(),
            tipoPersona: info.tipopersona === 1 ? 'fisica' : 'moral',
            rfc: info.rfc.trim(),
            curp: info.curp.trim(),
            nombre: info.nombre.trim(),
            apellidoPaterno: info.apaterno.trim(),
            apellidoMaterno: info.amaterno.trim(),
            razonSocial: info.razonsocial.trim(),
            direccionFiscal: info.direccion.trim(),
            colonia: info.colonia.trim(),
            codigoPostal: info.cp.toString().trim(),
            ciudad: info.ciudad.trim(),
            estado: info.estado.trim(),
            email: info.email.trim(),
        }

        return this.helperService.replaceEmptyStrings(infoDetails)
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

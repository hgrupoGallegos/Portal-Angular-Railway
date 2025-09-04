// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * @description Servicio de utilidades que proporciona funciones auxiliares comunes para toda la aplicación.
 * Incluye métodos para manipulación de textos, gestión de alertas, manejo de objetos y formateo de fechas.
 */
import Swal, { SweetAlertOptions, SweetAlertResult } from 'sweetalert2'
import { environment } from '@env/environment'
import { Injectable } from '@angular/core'
import 'animate.css'

@Injectable({
    providedIn: 'root',
})
export class HelperService {
    /**
     * @description Getter para acceder a la instancia de SweetAlert2
     * @returns Instancia de SweetAlert2 para mostrar alertas personalizadas
     */
    public get swal() {
        return Swal
    }

    /**
     * @description Muestra una alerta tipo toast usando SweetAlert2
     * @param configs Configuraciones de la alerta (título, mensaje, tipo, etc.)
     * @param toResult Función opcional para manejar el resultado de la alerta
     */
    public toastAlert(configs: SweetAlertOptions): void
    public toastAlert(
        configs: SweetAlertOptions,
        toResult?: (result: SweetAlertResult) => void,
    ): Promise<void>
    public toastAlert(
        configs: SweetAlertOptions,
        toResult?: (result: SweetAlertResult) => void,
    ) {
        // Determinar si es toast o modal
        const isToast =
            typeof configs.toast === 'boolean' ? configs.toast : true

        // Configuración base para ambos tipos
        const baseOptions: SweetAlertOptions = {
            position: configs.position ?? 'top-end',
            timer: isToast ? configs.timer ?? 1500 : undefined,
            timerProgressBar: configs.timerProgressBar ?? false,
            showConfirmButton: configs.showConfirmButton ?? false,
            showClass: {
                popup: `
                    animate__animated
                    animate__fadeInUp
                    animate__faster
                `,
            },
            hideClass: {
                popup: `
                    animate__animated
                    animate__fadeOutDown
                    animate__faster
                `,
            },
        }

        // Opciones específicas para toast
        const toastOptions: SweetAlertOptions = {
            toast: true,
            didOpen: (toast) => {
                toast.onmouseenter = Swal.stopTimer
                toast.onmouseleave = Swal.resumeTimer
            },
        }

        // Opciones específicas para modal
        const modalOptions: SweetAlertOptions = {
            toast: false,
            showCancelButton: configs.showCancelButton ?? true,
            confirmButtonText: configs.confirmButtonText ?? 'Aceptar',
            cancelButtonText: configs.cancelButtonText ?? 'Cancelar',
        }

        // Combinar configuraciones
        const finalOptions: SweetAlertOptions = Object.assign(
            {},
            baseOptions,
            isToast ? toastOptions : modalOptions,
            configs,
        )

        // Crear la instancia de SweetAlert2 de acuerdo al tipo de alerta
        const swalInstance = isToast ? Swal.mixin(toastOptions) : Swal

        // Mostrar la alerta
        return toResult
            ? swalInstance.fire(finalOptions).then((sweet) => toResult(sweet))
            : void swalInstance.fire(finalOptions)
    }

    /**
     * @description Muestra una alerta de confirmación usando SweetAlert2
     * @param options Configuraciones de la alerta (título, mensaje, tipo, etc.)
     * @returns Promesa que resuelve con el resultado de la alerta
     */
    public getConfigModal(options: SweetAlertOptions): SweetAlertOptions {
        return Object.assign(options, {
            toast: false,
            position: 'center',
            confirmButtonColor: '#057a55',
            cancelButtonColor: '#e02424',
            showLoaderOnConfirm: true,
            allowOutsideClick: () => !Swal.isLoading(),
        }) as SweetAlertOptions
    }

    /**
     * @description Obtiene el logo y color correspondiente al dominio actual
     * @returns Objeto con el id, logo y color según el dominio
     */
    public getLogoAndColorByCurrentDomain() {
        const DEFAULT_LOGO: string = 'gallegos'

        const DEFAULT_COLOR: string = 'green'

        const DEFAULT_ID = 1

        const DOMAINS: {
            [key: string]: {
                id: number
                logo: string
                color: string
            }
        } = {
            'portalprovdesarrollo.confya.test': {
                id: 2,
                logo: 'confya',
                color: 'red',
            },
            'portalprov.gallegosconstrucciones.com': {
                id: DEFAULT_ID,
                logo: 'gallegos',
                color: 'green',
            },
            'portalprov.casasunika.com': {
                id: 3,
                logo: 'unika',
                color: 'yellow',
            },
            'portalprovurbanizadora.casasunika.com': {
                id: 4,
                logo: 'urbanizadora',
                color: 'yellow',
            },
            'portalprov.confya.com.mx': {
                id: 2,
                logo: 'confya',
                color: 'red',
            },
            'portalprovmuros.gallegosconstrucciones.com': {
                id: 5,
                logo: 'muros',
                color: 'green',
            },
        }

        const CURRENT_DOMAIN = DOMAINS[environment.SERVER_NAME] ?? {
            id: DEFAULT_ID,
            logo: DEFAULT_LOGO,
            color: DEFAULT_COLOR,
        }

        CURRENT_DOMAIN.logo = `logos/${CURRENT_DOMAIN.logo}.webp`

        return CURRENT_DOMAIN
    }

    /**
     * @description Normaliza un texto eliminando acentos y convirtiéndolo a minúsculas
     * @param text Texto a normalizar
     * @returns Texto normalizado sin acentos y en minúsculas
     */
    public normalizeText({ text }: { text: string }): string {
        return text
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
    }

    /**
     * @description Sanitiza un texto eliminando caracteres especiales
     * @param input Texto a sanitizar
     * @returns Texto sanitizado sin caracteres especiales
     */
    public sanitizeInput(input: string): string {
        return input.replace(/['"\\%;]/g, '')
    }

    /**
     * @description Reemplaza cadenas vacías por un guión en un objeto
     * @param obj Objeto a procesar
     * @returns Objeto con las cadenas vacías reemplazadas por '-'
     */
    public replaceEmptyStrings(obj: any): any {
        const entries = Object.entries(obj)

        const entriesCleaned = entries.map(([key, value]) => [
            key,
            typeof value === 'string' ? value.replace(/^$/, '-') : value,
        ])

        return Object.fromEntries(entriesCleaned)
    }

    /**
     * @description Formatea fechas según un patrón específico
     * @param dateStr Cadena de fecha a formatear
     * @param format Formato deseado ('default' o 'comma')
     * @returns Fecha formateada según el patrón especificado
     */
    public formatDatesWithRegex({
        dateStr,
        format = 'default',
    }: {
        dateStr: string
        format?: 'default' | 'comma'
    }): any {
        if (!dateStr || dateStr === '') return ''

        const isCompactFormat = /^\d{14}$/.test(dateStr)

        if (isCompactFormat) {
            return dateStr.replace(
                /(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/,
                format === 'default'
                    ? '$1-$2-$3 $4:$5:$6'
                    : '$1,$2,$3,$4,$5,$6',
            )
        }

        const digits = dateStr.replace(/\D/g, '')

        const lengthDate = 14

        if (digits.length === lengthDate) {
            return digits.replace(
                /(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/,
                format === 'default'
                    ? '$1-$2-$3 $4:$5:$6'
                    : '$1,$2,$3,$4,$5,$6',
            )
        }

        return dateStr
    }

    /**
     * @description Limpia un objeto eliminando propiedades según los criterios especificados
     * @param obj Objeto a limpiar
     * @param cleanUndefined Eliminar propiedades undefined
     * @param cleanEmpty Eliminar propiedades con cadenas vacías
     * @param cleanNull Eliminar propiedades null
     * @returns Objeto limpio según los criterios especificados
     */
    public cleanObject<T extends object>({
        obj,
        cleanUndefined = false,
        cleanEmpty = false,
        cleanNull = false,
    }: {
        obj: T
        cleanUndefined?: boolean
        cleanEmpty?: boolean
        cleanNull?: boolean
    }): any {
        const entries = Object.entries(obj)

        const entriesFiltered = entries.filter(([_, value]) => {
            if (cleanUndefined && value === undefined) return false
            if (cleanNull && value === null) return false
            if (cleanEmpty && value === '') return false
            return true
        })

        const fromEntries = Object.fromEntries(entriesFiltered)

        return fromEntries as Partial<T>
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * @fileoverview Interceptor HTTP para gestionar la inclusión de tokens de autenticación y registro de actividad.
 * Este archivo contiene la lógica para interceptar las solicitudes HTTP y añadir los datos del proveedor
 * autenticado, así como registrar la última actividad del usuario.
 */

import { HelperService } from '@shared/services/helper.service'
import { HttpInterceptorFn, HttpRequest } from '@angular/common/http'
import { inject } from '@angular/core'
import { format } from '@formkit/tempo'

/**
 * @description Interceptor que agrega automáticamente el ID del proveedor y el token de autenticación
 * a todas las solicitudes HTTP que no sean de inicio de sesión.
 *
 * Este interceptor realiza las siguientes funciones:
 * - Verifica la existencia de credenciales en el localStorage
 * - Agrega el ID del proveedor y token a las solicitudes
 * - Registra y formatea la última actividad del usuario
 * - Maneja casos especiales como Login.aspx y Logout.aspx
 *
 * @example
 * // En app.config.ts
 * provideHttpClient(
 *   withInterceptors([tokenInterceptor, apiInterceptor])
 * )
 *
 * @param req - La solicitud HTTP original
 * @param next - Función para pasar la solicitud al siguiente interceptor o al manejador final
 * @returns Observable con la respuesta HTTP
 */
export const tokenInterceptor: HttpInterceptorFn = (
    req: HttpRequest<any>,
    next,
) => {
    const providerId = localStorage.getItem('providerId')
    const providerToken = localStorage.getItem('providerToken')

    const excludeUrls = ['Login.aspx', 'complementoPago']

    // Si no hay credenciales o es una solicitud de login, pasamos la solicitud sin modificar
    if (
        !providerId ||
        !providerToken ||
        excludeUrls.some((url) => req.url.includes(url))
    ) {
        return next(req)
    }

    // Creamos un nuevo FormData para agregar las credenciales
    const formData = new FormData()

    // Si el cuerpo de la solicitud ya es un FormData, copiamos sus valores
    if (req.body instanceof FormData) {
        const originalFormData = req.body as FormData

        originalFormData.forEach((value, key) => {
            formData.append(key, value)
        })
    }

    // Agregamos el ID del proveedor y el token a todas las solicitudes
    formData.append('idProveedor', providerId)
    formData.append('token', providerToken)

    // Para todas las solicitudes excepto logout, registramos la última actividad
    if (!req.url.includes('Logout.aspx')) {
        const helperService = inject(HelperService)

        // Formateamos la fecha actual en formato YYYY-MM-DD HH:mm:ss con zona horaria de México
        const lastActivityStr = format({
            date: new Date(),
            format: 'YYYY-MM-DD HH:mm:ss',
            tz: 'America/Mexico_City',
        })

        // Formateamos la fecha con comas para el backend (formato específico requerido)
        const lastActivityWithComma = helperService.formatDatesWithRegex({
            dateStr: lastActivityStr,
            format: 'comma',
        })

        // Formateamos la fecha en formato estándar para almacenar localmente
        const lastActivityWithDefault = helperService.formatDatesWithRegex({
            dateStr: lastActivityStr,
        })

        // Guardamos la última actividad en localStorage para control interno
        localStorage.setItem('lastActivity', lastActivityWithDefault)

        // Agregamos la última actividad al FormData para el servidor
        formData.append('lastActivity', lastActivityWithComma)
    }

    // Clonamos la solicitud original con el nuevo FormData que incluye las credenciales
    const authReq = req.clone({
        body: formData,
    })

    // Pasamos la solicitud modificada al siguiente manejador
    return next(authReq)
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

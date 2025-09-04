// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * @fileoverview Interceptor HTTP para operaciones relacionadas con la API.
 * Este archivo contiene la lógica para interceptar solicitudes HTTP dirigidas a la API
 * y realizar operaciones específicas sobre ellas.
 */

import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http'
import { catchError, throwError, timeout } from 'rxjs'

/**
 * @description Interceptor de API que actualmente pasa las solicitudes sin modificarlas.
 *
 * Este interceptor está preparado para futuras implementaciones como:
 * - Manejo centralizado de errores de API
 * - Transformación de datos
 * - Caché de respuestas
 * - Manejo de reintentos automáticos
 * - Registro de telemetría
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
export const apiInterceptor: HttpInterceptorFn = (req, next) => {
    const TIMEOUT_MS = 650000

    return next(req).pipe(
        timeout(TIMEOUT_MS),
        catchError((err: any) => {
            console.error('Error en la solicitud:', err)

            if (err instanceof HttpErrorResponse) {
                if (!window.navigator.onLine) {
                    return throwError(() => 'No hay conexión a internet')
                }

                if (err.name.includes('TimeoutError')) {
                    return throwError(
                        () => 'La solicitud ha tardado demasiado en responder',
                    )
                }

                if (err.status === 0) {
                    return throwError(
                        () => 'No se ha podido conectar con el servidor',
                    )
                }

                // Retornar otros errores HTTP
            }

            return throwError(() => err)
        }),
    )
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

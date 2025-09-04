// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * @fileoverview Archivo de configuración principal de la aplicación Portal de Proveedores.
 * Define los proveedores y configuraciones globales utilizados en toda la aplicación.
 */
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core'
import { provideHttpClient, withInterceptors } from '@angular/common/http'
import { tokenInterceptor } from '@interceptors/token.interceptor'
import { apiInterceptor } from '@interceptors/api.interceptor'
import { provideRouter } from '@angular/router'
import { routes } from './app.routes'

/**
 * @description Configuración principal de la aplicación que define todos los proveedores
 * necesarios para el funcionamiento correcto de la aplicación
 */
export const appConfig: ApplicationConfig = {
    providers: [
        /**
         * @description Proveedor para el cliente HTTP con interceptores configurados:
         * - apiInterceptor: Verifica la validez de la respuesta de la API y maneja errores
         * - tokenInterceptor: Añade el token de autenticación a las peticiones autenticadas
         */
        provideHttpClient(withInterceptors([tokenInterceptor, apiInterceptor])),

        /**
         * @description Proveedor para la detección de cambios basada en zonas
         * Habilita la coalescencia de eventos para mejorar el rendimiento
         */
        provideZoneChangeDetection({ eventCoalescing: true }),

        /**
         * @description Proveedor para la configuración de rutas de la aplicación
         * Utiliza las rutas definidas en app.routes.ts
         */
        provideRouter(routes),
    ],
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

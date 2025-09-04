// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * @fileoverview Configuración de rutas de la aplicación Portal de Proveedores.
 * Define las rutas públicas y privadas, protecciones (guards) y carga diferida (lazy loading).
 */
import { privateGuard } from '@guards/private.guard'
import { publicGuard } from '@guards/public.guard'
import { Routes } from '@angular/router'

/**
 * @description Definición principal de rutas de la aplicación
 * Incluye la configuración de rutas públicas y privadas con sus respectivos guards
 */
export const routes: Routes = [
    /**
     * @description Rutas públicas accesibles sin autenticación
     * Protegidas por publicGuard que redirige a usuarios ya autenticados
     */
    {
        path: 'auth',
        canActivate: [publicGuard], // Guard que verifica que el usuario NO está autenticado
        loadChildren: () =>
            import('./modules/auth/auth.routes').then((m) => m.authRoutes), // Carga diferida del módulo de autenticación
    },
    /**
     * @description Rutas privadas que requieren autenticación
     * Protegidas por privateGuard que redirige a usuarios no autenticados
     */
    {
        path: '',
        canActivate: [privateGuard], // Guard que verifica que el usuario está autenticado
        loadChildren: () =>
            import('./modules/panel/panel.routes').then((m) => m.panelRoutes), // Carga diferida del módulo del panel principal
    },
    /**
     * @description Ruta comodín que captura todas las rutas no definidas
     * Redirige a la ruta principal (dashboard o login según estado de autenticación)
     */
    { path: '**', redirectTo: '' },
]

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

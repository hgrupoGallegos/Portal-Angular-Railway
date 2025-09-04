/**
 * @fileoverview Configuración del ambiente de desarrollo para la aplicación Portal de Proveedores.
 * Este archivo contiene todas las variables de configuración utilizadas durante el desarrollo local.
 */

export const environment = {
    /**
     * @description Nombre del servidor/dominio utilizado para el Portal de Proveedores en desarrollo.
     */
    SERVER_NAME: 'portalprov.gallegosconstrucciones.com',

    /**
     * @description URL base de la API para conexión con los servicios principales en el entorno de desarrollo.
     */
    API_URL: 'http://grupogallegos.dyndns.biz:8087/sicocoportalprov',

    /**
     * @description URL extendida de la API para conexión con servicios adicionales en el entorno de desarrollo.
     */
    API_URL_EXT: 'http://grupogallegos.dyndns.biz:8087/sicocoportalprovapi/api',

    /**
     * @description URL de la API para la generación de complementos de pago en el entorno de desarrollo.
     */
    WEB_API_URL: 'https://webapi.gallegosconstrucciones.com/api',

    API_URL_TEST: 'http://localhost:57475',
}

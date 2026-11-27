'use strict';

/**
 * API Platform adapter: registers the login plugin through the `window.apiPlatformSwaggerUiPlugins` hook
 * read by API Platform's init-swagger-ui.js. Load it after swagger-ui-login-plugin.js.
 * See docs/api-platform.md.
 */
(function () {
    if (typeof window.SwaggerUiLoginPlugin !== 'function') {
        console.warn('[swagger-ui-login-plugin] swagger-ui-login-plugin.js must be loaded before api-platform.js.');

        return;
    }

    window.apiPlatformSwaggerUiPlugins = window.apiPlatformSwaggerUiPlugins || [];
    window.apiPlatformSwaggerUiPlugins.push(window.SwaggerUiLoginPlugin);
})();

# API Platform

How to use [swagger-ui-login-plugin](../README.md) with [API Platform](https://api-platform.com).

API Platform builds the Swagger UI configuration itself. Custom plugins are registered through the
`window.apiPlatformSwaggerUiPlugins` hook
([api-platform/core#8891](https://github.com/api-platform/core/pull/8891)), which
[`integrations/api-platform.js`](../integrations/api-platform.js) does for you: load it after
`swagger-ui-login-plugin.js`.

Three files are needed: `swagger-ui-login-plugin.js`, `swagger-ui-login-plugin.css` and
`integrations/api-platform.js`. The options of the plugin are described in the [README](../README.md).

## Symfony

Copy the three files to `public/swagger-ui-login-plugin/` and override the documentation template in
`templates/bundles/ApiPlatformBundle/SwaggerUi/index.html.twig`:

```twig
{% extends '@!ApiPlatform/SwaggerUi/index.html.twig' %}

{% block stylesheet %}
    {{ parent() }}
    <link rel="stylesheet" href="{{ asset('swagger-ui-login-plugin/swagger-ui-login-plugin.css') }}">
{% endblock %}

{% block javascript %}
    {{ parent() }}
    <script src="{{ asset('swagger-ui-login-plugin/swagger-ui-login-plugin.js') }}"></script>
    <script src="{{ asset('swagger-ui-login-plugin/api-platform.js') }}"></script>
{% endblock %}
```

Then declare the login operations, either on the operation:

```php
#[Post(uriTemplate: '/auth', openapi: new Model\Operation(
    extensionProperties: ['x-login' => ['securityScheme' => 'JWT', 'tokenPath' => 'token']],
))]
```

or globally, which is handy when the login route comes from a third-party bundle such as
LexikJWTAuthenticationBundle:

```yaml
api_platform:
    swagger:
        http_auth:
            JWT: { scheme: bearer, bearerFormat: JWT }
        persist_authorization: true
        swagger_ui_extra_configuration:
            loginPlugin:
                operations:
                    - { operationId: login_check_post, securityScheme: JWT, tokenPath: token }
```

## Laravel

Copy the three files to `public/vendor/swagger-ui-login-plugin/`, then create the two optional views included by
the documentation page ([api-platform/core#8891](https://github.com/api-platform/core/pull/8891)):

```blade
{{-- resources/views/vendor/api-platform/swagger-ui-stylesheet.blade.php --}}
<link rel="stylesheet" href="/vendor/swagger-ui-login-plugin/swagger-ui-login-plugin.css">
```

```blade
{{-- resources/views/vendor/api-platform/swagger-ui-javascript.blade.php --}}
<script src="/vendor/swagger-ui-login-plugin/swagger-ui-login-plugin.js"></script>
<script src="/vendor/swagger-ui-login-plugin/api-platform.js"></script>
```

The configuration goes to `config/api-platform.php` (the `extra_configuration` option requires
[api-platform/core#8890](https://github.com/api-platform/core/pull/8890)):

```php
'swagger_ui' => [
    'enabled' => true,
    'persist_authorization' => true,
    'extra_configuration' => [
        'loginPlugin' => [
            'operations' => [
                ['operationId' => 'api_login_post', 'securityScheme' => 'JWT', 'tokenPath' => 'token'],
            ],
        ],
    ],
],
```

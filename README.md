# swagger-ui-login-plugin

A [Swagger UI](https://github.com/swagger-api/swagger-ui) plugin to log in straight from the documentation.

Testing a secured API in Swagger UI usually means: execute the login operation, select the token, copy it, open the
"Authorize" dialog, paste, confirm. And again once the token expires. This plugin removes the copy/paste:

- a **"Login" button** next to the top "Authorize" button (hidden while logged in). It opens a dialog with a form
  generated from the request body schema of the login operation, sends the request exactly like "Execute" does, and
  applies the returned token;
- an **"Authorize" / "Logout" button** in the response body of a login operation executed with "Try it out".

Both authorize the configured security scheme the same way the "Authorize" dialog does, so the padlocks switch,
the following requests send the token and `persistAuthorization` is honoured. Login operations are also opted out of
the global security requirements (`security: []` unless they declare one), so they show no padlock and never receive
a possibly expired token.

Supported security schemes: `http` bearer and `apiKey` in a header. `oauth2` and `openIdConnect` keep the standard
Swagger UI flow.

The plugin is a single dependency-free script that only uses the public Swagger UI plugin API.

## Installation

Copy `swagger-ui-login-plugin.js` and `swagger-ui-login-plugin.css` into your project and load them with Swagger UI:

```html
<link rel="stylesheet" href="swagger-ui.css">
<link rel="stylesheet" href="swagger-ui-login-plugin.css">

<script src="swagger-ui-bundle.js"></script>
<script src="swagger-ui-login-plugin.js"></script>
<script>
    SwaggerUIBundle({
        url: '/openapi.json',
        dom_id: '#swagger-ui',
        persistAuthorization: true,
        plugins: [SwaggerUiLoginPlugin],
    });
</script>
```

Without any login operation declared, nothing changes in the UI.

## Declaring login operations

Either mark the operation in the OpenAPI document with the `x-login` extension:

```json
{
    "paths": {
        "/auth": {
            "post": {
                "x-login": {"securityScheme": "JWT", "tokenPath": "token"}
            }
        }
    }
}
```

or list the operations in the Swagger UI configuration, under the `loginPlugin` key:

```js
SwaggerUIBundle({
    // ...
    plugins: [SwaggerUiLoginPlugin],
    loginPlugin: {
        operations: [
            {operationId: 'login_check_post', securityScheme: 'JWT', tokenPath: 'token'},
            {path: '/customer_login_check', method: 'post', securityScheme: 'JWT', tokenPath: 'data.jwt'},
        ],
        dialog: true,         // "Login" button and dialog (default true)
        responseButton: true, // button in the response body (default true)
    },
});
```

`loginPlugin` can also be a plain list of mappings.

### Mapping options

| Option           | Description                                                                                  |
|------------------|----------------------------------------------------------------------------------------------|
| `securityScheme` | Required. Key of `components.securitySchemes` to authorize.                                  |
| `tokenPath`      | Dot path of the token in the JSON response body. Defaults to `token`.                        |
| `prefix`         | `apiKey` schemes only. Defaults to `Bearer ` for the `Authorization` header, empty otherwise. |
| `label`          | Label of the response button. Defaults to `Authorize`.                                       |
| `logoutLabel`    | Label of the response button once authorized. Defaults to `Logout`.                          |
| `operationId`    | Configuration only: matches the operation by its `operationId`.                              |
| `path`, `method` | Configuration only: matches the operation by path and, optionally, method.                   |

`x-login` accepts a single mapping or a list of mappings, when one login response carries several tokens.

## Demo

```console
node demo/server.js
```

Then open <http://localhost:8080/demo/> and log in with any username and the password `demo`.

## Integrations

- [API Platform](docs/api-platform.md) (Symfony and Laravel)

## License

MIT, see [LICENSE](LICENSE).

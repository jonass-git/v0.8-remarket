/* Custom Swagger UI theme — ReMarket brand */
const swaggerUi = require('swagger-ui-express');

const customCss = `
  .swagger-ui .topbar { background: #0f172a; border-bottom: 2px solid #198754; }
  .swagger-ui .topbar .download-url-wrapper .select-label select { border: 1px solid #198754; }
  .swagger-ui .info .title { color: #0f172a; }
  .swagger-ui .info a { color: #198754; }
  .swagger-ui .scheme-container { background: #f8fafc; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
  .swagger-ui .opblock.opblock-get .opblock-summary-method { background: #198754; }
  .swagger-ui .opblock.opblock-post .opblock-summary-method { background: #0d6efd; }
  .swagger-ui .opblock.opblock-put .opblock-summary-method { background: #fd7e14; }
  .swagger-ui .opblock.opblock-patch .opblock-summary-method { background: #6610f2; }
  .swagger-ui .opblock.opblock-delete .opblock-summary-method { background: #dc3545; }
  .swagger-ui .btn.execute { background: #198754; border-color: #198754; }
  .swagger-ui .btn.execute:hover { background: #146c43; }
  .swagger-ui .tag { color: #0f172a; border: 1px solid #198754; }
  .swagger-ui .opblock-tag { color: #0f172a; }
  .swagger-ui .opblock-tag:hover { background: rgba(25,135,84,0.05); }
  body { font-family: 'Inter', system-ui, -apple-system, sans-serif; }
`;

const customSiteTitle = 'ReMarket — API Docs';

function setup(swaggerSpec) {
  return swaggerUi.setup(swaggerSpec, { customCss, customSiteTitle });
}

module.exports = { setup };

import { resolve } from 'path';
import { writeFileSync, existsSync, mkdirSync } from 'fs';

export interface SwaggerConfig {
  entryFile: string;
  controllerPathGlobs: string[];
  spec: {
    outputDirectory: string;
    specVersion: 3;
  };
  routes: {
    routesDir: string;
    middleware: string;
  };
}

export function getTsoaConfig(): SwaggerConfig {
  return {
    entryFile: resolve(process.cwd(), 'src/index.ts'),
    controllerPathGlobs: [resolve(process.cwd(), 'src/routes/**/*.ts')],
    spec: {
      outputDirectory: resolve(process.cwd(), 'dist/swagger'),
      specVersion: 3,
    },
    routes: {
      routesDir: resolve(process.cwd(), 'dist/routes'),
      middleware: resolve(process.cwd(), 'src/middleware'),
    },
  };
}

export function generateSwaggerSpec() {
  const config = getTsoaConfig();
  
  const spec = {
    openapi: '3.0.3',
    info: {
      title: 'DOT Backend API',
      version: '1.0.0',
      description: 'API documentation for DOT Backend',
      contact: {
        name: 'DOT Team',
      },
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: 'Development server',
      },
    ],
    tags: [
      { name: 'Health', description: 'Health check endpoints' },
      { name: 'Users', description: 'User management endpoints' },
    ],
    paths: {
      '/api/health': {
        get: {
          tags: ['Health'],
          summary: 'Health check',
          description: 'Returns the health status of the API',
          responses: {
            '200': {
              description: 'Service is healthy',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'ok' },
                      timestamp: { type: 'string', format: 'date-time' },
                      version: { type: 'string', example: '1.0.0' },
                      details: { type: 'object' },
                    },
                  },
                },
              },
            },
            '503': {
              description: 'Service unavailable',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'error' },
                      timestamp: { type: 'string', format: 'date-time' },
                      version: { type: 'string', example: '1.0.0' },
                      details: { type: 'object' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/users': {
        post: {
          tags: ['Users'],
          summary: 'Create a new user',
          description: 'Creates a new user with the provided information',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'name', 'password'],
                  properties: {
                    email: { type: 'string', format: 'email', example: 'john@example.com' },
                    name: { type: 'string', minLength: 2, maxLength: 100, example: 'John Doe' },
                    password: { type: 'string', minLength: 8, maxLength: 128, example: 'securePassword123' },
                  },
                },
              },
            },
          },
          responses: {
            '201': {
              description: 'User created successfully',
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/UserOutputDto',
                  },
                },
              },
            },
            '400': {
              description: 'Validation error',
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/ErrorOutputDto',
                  },
                },
              },
            },
            '409': {
              description: 'Email already exists',
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/ErrorOutputDto',
                  },
                },
              },
            },
          },
        },
        get: {
          tags: ['Users'],
          summary: 'List users',
          description: 'Returns a paginated list of users with optional search',
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1, minimum: 1 }, description: 'Page number' },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, minimum: 1, maximum: 100 }, description: 'Items per page' },
            { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Search term for name or email' },
          ],
          responses: {
            '200': {
              description: 'List of users',
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/UserListOutputDto',
                  },
                },
              },
            },
          },
        },
      },
      '/api/users/{id}': {
        get: {
          tags: ['Users'],
          summary: 'Get user by ID',
          description: 'Returns a single user by their ID',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' }, description: 'User ID' },
          ],
          responses: {
            '200': {
              description: 'User found',
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/UserOutputDto',
                  },
                },
              },
            },
            '404': {
              description: 'User not found',
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/ErrorOutputDto',
                  },
                },
              },
            },
          },
        },
        patch: {
          tags: ['Users'],
          summary: 'Update user',
          description: 'Updates a user with the provided information',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' }, description: 'User ID' },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    email: { type: 'string', format: 'email', example: 'john@example.com' },
                    name: { type: 'string', minLength: 2, maxLength: 100, example: 'John Doe Updated' },
                  },
                },
              },
            },
          },
          responses: {
            '200': {
              description: 'User updated successfully',
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/UserOutputDto',
                  },
                },
              },
            },
            '400': {
              description: 'Validation error',
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/ErrorOutputDto',
                  },
                },
              },
            },
            '404': {
              description: 'User not found',
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/ErrorOutputDto',
                  },
                },
              },
            },
            '409': {
              description: 'Email already in use',
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/ErrorOutputDto',
                  },
                },
              },
            },
          },
        },
        delete: {
          tags: ['Users'],
          summary: 'Delete user',
          description: 'Deletes a user by their ID',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' }, description: 'User ID' },
          ],
          responses: {
            '200': {
              description: 'User deleted successfully',
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/DeleteUserOutputDto',
                  },
                },
              },
            },
            '404': {
              description: 'User not found',
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/ErrorOutputDto',
                  },
                },
              },
            },
          },
        },
      },
    },
    components: {
      schemas: {
        CreateUserInputDto: {
          type: 'object',
          required: ['email', 'name', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            name: { type: 'string', minLength: 2, maxLength: 100, example: 'John Doe' },
            password: { type: 'string', minLength: 8, maxLength: 128, example: 'securePassword123' },
          },
        },
        UpdateUserInputDto: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            name: { type: 'string', minLength: 2, maxLength: 100, example: 'John Doe Updated' },
          },
        },
        UserParamsDto: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string', format: 'uuid', example: '123e4567-e89b-12d3-a456-426614174000' },
          },
        },
        UserListQueryDto: {
          type: 'object',
          properties: {
            page: { type: 'integer', default: 1, minimum: 1, example: 1 },
            limit: { type: 'integer', default: 10, minimum: 1, maximum: 100, example: 10 },
            search: { type: 'string', example: 'john' },
          },
        },
        UserOutputDto: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid', example: '123e4567-e89b-12d3-a456-426614174000' },
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            name: { type: 'string', example: 'John Doe' },
            createdAt: { type: 'string', format: 'date-time', example: '2024-01-15T10:30:00.000Z' },
            updatedAt: { type: 'string', format: 'date-time', example: '2024-01-15T10:30:00.000Z' },
          },
        },
        UserListOutputDto: {
          type: 'object',
          properties: {
            data: { type: 'array', items: { $ref: '#/components/schemas/UserOutputDto' } },
            page: { type: 'integer', example: 1 },
            limit: { type: 'integer', example: 10 },
            total: { type: 'integer', example: 100 },
            totalPages: { type: 'integer', example: 10 },
          },
        },
        DeleteUserOutputDto: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'User deleted successfully' },
          },
        },
        HealthOutputDto: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'ok' },
            timestamp: { type: 'string', format: 'date-time' },
            version: { type: 'string', example: '1.0.0' },
            details: { type: 'object' },
          },
        },
        ErrorOutputDto: {
          type: 'object',
          properties: {
            statusCode: { type: 'integer', example: 400 },
            error: { type: 'string', example: 'Bad Request' },
            message: { type: 'string', example: 'Validation failed' },
            path: { type: 'string', example: '/api/users' },
            timestamp: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  };

  return spec;
}

export async function writeSwaggerSpec(): Promise<void> {
  const spec = generateSwaggerSpec();
  const outputDir = resolve(process.cwd(), 'dist/swagger');
  
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }
  
  writeFileSync(resolve(outputDir, 'swagger.json'), JSON.stringify(spec, null, 2));
  console.log('Swagger spec written to dist/swagger/swagger.json');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await writeSwaggerSpec();
}
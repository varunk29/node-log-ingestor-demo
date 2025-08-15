import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const ajv = new Ajv({ allErrors: true, removeAdditional: false, strict: true });
addFormats(ajv);

export const logSchema = {
  type: 'object',
  additionalProperties: false,
  required: [
    'level',
    'message',
    'resourceId',
    'timestamp',
    'traceId',
    'spanId',
    'commit',
    'metadata'
  ],
  properties: {
    level: { type: 'string', enum: ['error', 'warn', 'info', 'debug'] },
    message: { type: 'string', minLength: 1 },
    resourceId: { type: 'string', minLength: 1 },
    timestamp: { type: 'string', format: 'date-time' },
    traceId: { type: 'string', minLength: 1 },
    spanId: { type: 'string', minLength: 1 },
    commit: { type: 'string', minLength: 1 },
    metadata: { type: 'object' }
  }
};

const validate = ajv.compile(logSchema);

export function validateLog(data) {
  const valid = validate(data);
  return { valid, errors: valid ? null : validate.errors };
}



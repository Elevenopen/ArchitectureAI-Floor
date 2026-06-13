const Joi = require('joi');

const schemas = {
  blueprintUpload: Joi.object({
    project_id: Joi.number().integer().required()
  }),

  layoutGenerate: Joi.object({
    blueprint_id: Joi.number().integer().required(),
    name: Joi.string().optional(),
    constraints: Joi.object().optional()
  }),

  tileOptimize: Joi.object({
    layout_id: Joi.number().integer().required(),
    tile_spec_id: Joi.number().integer().required(),
    optimization_goals: Joi.object({
      beauty: Joi.number().min(0).max(1).optional(),
      economy: Joi.number().min(0).max(1).optional(),
      time: Joi.number().min(0).max(1).optional()
    }).optional()
  }),

  reportGenerate: Joi.object({
    tile_layout_id: Joi.number().integer().required(),
    format: Joi.string().valid('pdf', 'excel').default('pdf')
  })
};

const validate = (schema, data) => {
  const { error, value } = schema.validate(data, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    return { valid: false, errors };
  }

  return { valid: true, value };
};

module.exports = {
  schemas,
  validate
};

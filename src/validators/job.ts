import Joi from 'joi';

export const getAllJobsSchema = Joi.object({
  page: Joi.number().integer().min(1),
  pageSize: Joi.number().integer().min(1).optional().default(10),
});

export const createJobSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().required(),
  companyName: Joi.string().required(),
  salary: Joi.string().optional(),
  location: Joi.string().required(),
});

export const updateJobSchema = Joi.object({
  title: Joi.string(),
  description: Joi.string(),
  companyName: Joi.string(),
  salary: Joi.string().optional(),
  location: Joi.string(),
}).min(1);

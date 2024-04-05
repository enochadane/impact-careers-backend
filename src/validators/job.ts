import Joi from 'joi';

export const getAllJobsSchema = Joi.object({
  page: Joi.number().integer().min(1),
  pageSize: Joi.number().integer().min(1).optional().default(10),
});

export const createJobSchema = Joi.object({
  title: Joi.string().required(),
  companyName: Joi.string().required(),
  description: Joi.string().required(),
  industry: Joi.string().required(),
  country: Joi.string().required(),
  region: Joi.string().required(),
  city: Joi.string().required(),
  requirements: Joi.string().required(),
  employmentType: Joi.array()
    .items(
      Joi.string().valid(
        'FULL_TIME',
        'PART_TIME',
        'HOURLY_JOB',
        'FLEXIBLE_SCHEDULE',
      ),
    )
    .required(),
  locationType: Joi.array()
    .items(Joi.string().valid('ON_SITE', 'REMOTE', 'HYBRID', 'RELOCATION'))
    .required(),
  compensation: Joi.array()
    .items(Joi.string().valid('WEEKLY', 'MONTHLY'))
    .required(),
  skillIds: Joi.array().items(Joi.string()).optional(),
  responsibilities: Joi.array().items(Joi.string()).optional(),
});

export const updateJobSchema = Joi.object({
  title: Joi.string(),
  companyName: Joi.string(),
  description: Joi.string(),
  industry: Joi.string(),
  country: Joi.string(),
  region: Joi.string(),
  city: Joi.string(),
  requirements: Joi.string(),
  employmentType: Joi.array()
    .items(
      Joi.string().valid(
        'FULL_TIME',
        'PART_TIME',
        'HOURLY_JOB',
        'FLEXIBLE_SCHEDULE',
      ),
    )
    .optional(),
  locationType: Joi.array()
    .items(Joi.string().valid('ON_SITE', 'REMOTE', 'HYBRID', 'RELOCATION'))
    .optional(),
  compensation: Joi.array()
    .items(Joi.string().valid('WEEKLY', 'MONTHLY'))
    .optional(),
  skillIds: Joi.array().items(Joi.string()).optional(),
  responsibilities: Joi.array().items(Joi.string()).optional(),
}).min(1);

import Joi from 'joi';

const validLocationTypes = ['ON_SITE', 'REMOTE', 'HYBRID', 'RELOCATION'];
const validEmploymentTypes = [
  'FULL_TIME',
  'PART_TIME',
  'HOURLY_JOB',
  'FLEXIBLE_SCHEDULE',
];
const validCareerLevels = [
  'ENTRY_LEVEL',
  'EXPERIENCED',
  'MANAGER',
  'SENIOR_LEVEL_MANAGER',
];
const validEducationLevels = [
  'NONE',
  'ASSOCIATE_DEGREE',
  'BACHELOR_DEGREE',
  'MASTER_DEGREE',
  'DOCTORATE_DEGREE',
];
const validJobCategories = [
  'ACCOUNTING_FINANCE',
  'AUDITING',
  'BANKING',
  'OPERATIONS',
];

export const getAllJobsSchema = Joi.object({
  page: Joi.number().integer().min(1),
  pageSize: Joi.number().integer().min(1).optional().default(10),
  title: Joi.string().optional(),
  locationType: Joi.string().optional(),
  employmentType: Joi.string().optional(),
  careerLevel: Joi.string().optional(),
  educationLevel: Joi.string().optional(),
  salaryRange: Joi.string()
    .pattern(/^\d+,\d+$/)
    .optional(),
  jobCategory: Joi.string().optional(),
}).custom((value, helpers) => {
  // Convert comma-separated string values to arrays
  if (value.locationType) value.locationType = value.locationType.split(',');
  if (value.employmentType)
    value.employmentType = value.employmentType.split(',');
  if (value.careerLevel) value.careerLevel = value.careerLevel.split(',');
  if (value.educationLevel)
    value.educationLevel = value.educationLevel.split(',');
  if (value.jobCategory) value.jobCategory = value.jobCategory.split(',');

  // Custom validation for each filter
  if (value.locationType) {
    const invalidValues = value.locationType.filter(
      (type) => !validLocationTypes.includes(type),
    );
    if (invalidValues.length > 0) {
      return helpers.error('any.invalid', { invalids: invalidValues });
    }
  }
  if (value.employmentType) {
    const invalidValues = value.employmentType.filter(
      (type) => !validEmploymentTypes.includes(type),
    );
    if (invalidValues.length > 0) {
      return helpers.error('any.invalid', { invalids: invalidValues });
    }
  }
  if (value.careerLevel) {
    const invalidValues = value.careerLevel.filter(
      (level) => !validCareerLevels.includes(level),
    );
    if (invalidValues.length > 0) {
      return helpers.error('any.invalid', { invalids: invalidValues });
    }
  }
  if (value.educationLevel) {
    const invalidValues = value.educationLevel.filter(
      (level) => !validEducationLevels.includes(level),
    );
    if (invalidValues.length > 0) {
      return helpers.error('any.invalid', { invalids: invalidValues });
    }
  }
  if (value.jobCategory) {
    const invalidValues = value.jobCategory.filter(
      (category) => !validJobCategories.includes(category),
    );
    if (invalidValues.length > 0) {
      return helpers.error('any.invalid', { invalids: invalidValues });
    }
  }

  return value;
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

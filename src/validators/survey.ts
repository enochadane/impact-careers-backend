import Joi from 'joi';

export const generalInfoSchema = Joi.object({
  legallyAuthorized: Joi.boolean(),
  bio: Joi.string(),
  currentCountry: Joi.string(),
  currentRegion: Joi.string(),
  currentCity: Joi.string(),
});

export const skillSchema = Joi.object({
  name: Joi.string().required(),
});

export const uuidSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const skillSurveySchema = Joi.object({
  skillIds: Joi.array().items(Joi.string().uuid().required()).required(),
});

export const workHistorySchema = Joi.object({
  jobTitle: Joi.string().required(),
  companyName: Joi.string().required(),
  industry: Joi.string(),
  employmentType: Joi.string().required(),
  locationType: Joi.string(),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso(),
  description: Joi.string(),
});

export const updateWorkHistorySchema = Joi.object({
  id: Joi.string().uuid().required(),
  jobTitle: Joi.string().optional(),
  companyName: Joi.string().optional(),
  industry: Joi.string(),
  employmentType: Joi.string().optional(),
  locationType: Joi.string(),
  startDate: Joi.date().iso().optional(),
  endDate: Joi.date().iso(),
  description: Joi.string(),
});

export const certificationSchema = Joi.object({
  title: Joi.string().required(),
  issuingOrganization: Joi.string().required(),
  issueDate: Joi.date().iso().required(),
  expirationDate: Joi.date().iso().required(),
  credentialId: Joi.string().required(),
  credentialUrl: Joi.string().uri().required(),
});

export const updateCertificationSchema = Joi.object({
  id: Joi.string().uuid().required(),
  title: Joi.string().optional(),
  issuingOrganization: Joi.string().optional(),
  issueDate: Joi.date().iso().optional(),
  expirationDate: Joi.date().iso().optional(),
  credentialId: Joi.string().optional(),
  credentialUrl: Joi.string().uri().optional(),
});

export const educationSchema = Joi.object({
  school: Joi.string().required(),
  degree: Joi.string().required(),
  fieldOfStudy: Joi.string().required(),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().required(),
  description: Joi.string().required(),
});

export const updateEducationSchema = Joi.object({
  id: Joi.string().uuid().required(),
  school: Joi.string(),
  degree: Joi.string(),
  fieldOfStudy: Joi.string(),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso(),
  description: Joi.string(),
});

export const idealJobSchema = Joi.object({
  jobTitle: Joi.string().required(),
  preferredIndustry: Joi.string().required(),
  employmentType: Joi.string().required(),
  locationType: Joi.string().required(),
  preferredCompensation: Joi.string().required(),
  preferredCountry: Joi.string().required(),
  preferredRegion: Joi.string().required(),
  preferredCity: Joi.string().required(),
  skillIds: Joi.array().items(Joi.string().uuid().required()).required(),
  desiredResponsibilities: Joi.array().items(Joi.string()),
  additionalComments: Joi.string(),
});

export const updateIdealJobSchema = Joi.object({
  jobTitle: Joi.string(),
  preferredIndustry: Joi.string(),
  employmentType: Joi.string(),
  locationType: Joi.string(),
  preferredCompensation: Joi.string(),
  preferredCountry: Joi.string(),
  preferredRegion: Joi.string(),
  preferredCity: Joi.string(),
  skillIds: Joi.array().items(Joi.string().uuid().required()),
  desiredResponsibilities: Joi.array().items(Joi.string()),
  additionalComments: Joi.string(),
});
